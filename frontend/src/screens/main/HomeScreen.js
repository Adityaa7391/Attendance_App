import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Alert, ActivityIndicator, StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { getSubjects, getStats, getAllAttendance, markAttendance } from '../../utils/api';
import { useIsFocused } from '@react-navigation/native';

const fmt = (v) => {
  const r = Math.round(v * 10) / 10;
  return Number.isInteger(r) ? String(r) : r.toFixed(1);
};

const calcCanSkip = (present, total, target) => {
  if (!total) return 0;
  const x = Math.floor(present / (target / 100) - total);
  return x > 0 ? x : 0;
};

const calcNeedDays = (present, total, target) => {
  if (!total) return 0;
  if ((present / total) * 100 >= target) return 0;
  const x = Math.ceil((target * total / 100 - present) / (1 - target / 100));
  return x > 0 ? x : 0;
};

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good Morning';
  if (h < 17) return 'Good Afternoon';
  if (h < 21) return 'Good Evening';
  return 'Good Night';
};

function MarkBtn({ icon, label, activeColor, isSelected, onPress, disabled, theme }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.75}
      style={[
        mb.btn,
        {
          borderColor: isSelected ? activeColor : theme.border,
          backgroundColor: isSelected ? activeColor : theme.inputBg,
        },
      ]}
    >
      <Ionicons name={icon} size={22} color={isSelected ? '#fff' : activeColor} />
      <Text style={[mb.label, { color: isSelected ? '#fff' : activeColor }]}>{label}</Text>
    </TouchableOpacity>
  );
}
const mb = StyleSheet.create({
  btn:   { flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: 12, borderWidth: 2, marginHorizontal: 4 },
  label: { fontSize: 11, fontWeight: '700', marginTop: 4 },
});

export default function HomeScreen() {
  const { user }          = useAuth();
  const { theme, isDark } = useTheme();
  const insets            = useSafeAreaInsets();
  const isFocused         = useIsFocused();
  const isEmployee        = user?.role === 'employee';

  const [subjects,        setSubjects]        = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [stats,           setStats]           = useState({ total: 0, present: 0, absent: 0, percentage: 0 });
  const [todayStatus,     setTodayStatus]     = useState(null);
  const [loading,         setLoading]         = useState(true);
  const [marking,         setMarking]         = useState(false);

  const selectedRef = useRef(null);

  const today = new Date().toISOString().split('T')[0];
  const todayDisplay = new Date().toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });
  const isSunday = new Date().getDay() === 0;
  const greeting = getGreeting();

  // ✅ FIX: user?.name aur user?._id dono ko dependency me add kiya
  // Jab bhi user object update hoga (profile edit ke baad), loadData re-run hoga
  useEffect(() => {
    if (isFocused) loadData();
  }, [isFocused, user?.name, user?.organization, user?.department]);

  const loadData = async () => {
    setLoading(true);
    try {
      const res      = await getSubjects();
      const subs     = res.data.subjects || [];
      const filtered = isEmployee ? subs.filter(s => s.isDefault) : subs;
      setSubjects(filtered);
      const def    = filtered.find(s => s.isDefault) || filtered[0] || null;
      const chosen = selectedRef.current || def;
      selectedRef.current = chosen;
      setSelectedSubject(chosen);
      if (chosen) await loadStats(chosen);
    } catch (e) {
      console.log('loadData:', e.message);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async (sub) => {
    if (!sub) return;
    try {
      const [sRes, aRes] = await Promise.all([
        getStats({ subjectId: sub._id }),
        getAllAttendance({ subjectId: sub._id }),
      ]);
      setStats(sRes.data.stats || { total: 0, present: 0, absent: 0, percentage: 0 });
      const rec = (aRes.data.records || []).find(r => r.date === today);
      setTodayStatus(rec ? rec.status : null);
    } catch (e) {
      console.log('loadStats:', e.message);
    }
  };

  const handleSelectSubject = (sub) => {
    selectedRef.current = sub;
    setSelectedSubject(sub);
    loadStats(sub);
  };

  const handleMark = async (status) => {
    if (!selectedRef.current) return;
    setMarking(true);
    try {
      await markAttendance({ subjectId: selectedRef.current._id, date: today, status });
      setTodayStatus(status);
      await loadStats(selectedRef.current);
    } catch (e) {
      Alert.alert('Error', e?.response?.data?.message || 'Failed');
    } finally {
      setMarking(false);
    }
  };

  const target    = selectedSubject?.targetPercentage ?? user?.targetPercentage ?? 75;
  const canSkip   = calcCanSkip(stats.present, stats.total, target);
  const needDays  = calcNeedDays(stats.present, stats.total, target);
  const isOnTrack = stats.percentage >= target;

  const getInsight = () => {
    if (!stats.total) return {
      icon: '📋',
      title: 'No data yet',
      msg: 'Start marking your attendance daily to see insights here.',
    };
    if (isOnTrack) {
      if (canSkip === 0) return {
        icon: '⚠️',
        title: 'At the limit!',
        msg: `Your attendance is exactly ${fmt(stats.percentage)}% — right at your ${target}% target. Missing even one day will drop you below.`,
      };
      return {
        icon: '🎉',
        title: `${canSkip} day${canSkip === 1 ? '' : 's'} buffer`,
        msg: `You're at ${fmt(stats.percentage)}% and can afford to miss up to ${canSkip} more ${canSkip === 1 ? 'day' : 'days'} while staying above your ${target}% target.`,
      };
    }
    return {
      icon: '📈',
      title: `Need ${needDays} more day${needDays === 1 ? '' : 's'}`,
      msg: `Your attendance is ${fmt(stats.percentage)}%. Attend the next ${needDays} consecutive ${needDays === 1 ? 'day' : 'days'} without a miss to reach your ${target}% target.`,
    };
  };
  const insight = getInsight();

  const SEGS  = 12;
  const safe  = stats.total || 1;
  const pSegs = Math.round((stats.present / safe) * SEGS);
  const aSegs = Math.round((stats.absent  / safe) * SEGS);

  const heroBg     = isDark ? '#1E1B4B' : '#4F46E5';
  const purpleBg   = isDark ? '#1E1B3A' : '#EEF2FF';
  const purpleTxt  = isDark ? '#A78BFA' : '#4F46E5';
  const segEmpty   = isDark ? '#2A2A3A' : '#E2E8F0';
  const insightBg  = isDark ? '#1A1A35' : '#EEF2FF';
  const insightBdr = isDark ? '#2D2D5A' : '#C7D2FE';
  const insightTxt = isDark ? '#A5B4FC' : '#3730A3';

  // ✅ Display name aur firstName directly user se read karo — ye auto-update hoga
  const displayName      = user?.name || 'there';
  const displayFirstName = displayName.split(' ')[0];

  return (
    <View style={[s.root, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 80 }}
      >
        {/* ── Hero ── */}
        <View style={[s.hero, { backgroundColor: heroBg, paddingTop: insets.top + 16 }]}>
          <View style={s.deco1} />
          <View style={s.deco2} />
          <View style={s.heroTop}>
            <View style={{ flex: 1, marginRight: 12 }}>
              <Text style={s.greetingSmall}>{greeting} 👋</Text>
              {/* ✅ displayFirstName use kiya — profile update hone par ye instantly change hoga */}
              <Text style={s.greetingName}>{displayFirstName}</Text>
              <Text style={s.heroDate}>{todayDisplay}</Text>
            </View>
            <View style={s.rolePill}>
              <View style={s.roleDot} />
              <Ionicons
                name={isEmployee ? 'briefcase-outline' : 'school-outline'}
                size={11} color="#fff" style={{ marginRight: 5 }}
              />
              <Text style={s.roleTxt}>{isEmployee ? 'Employee' : 'Student'}</Text>
            </View>
          </View>

          <View style={s.heroStats}>
            <View style={s.circle}>
              <Text style={s.circlePct}>{fmt(stats.percentage)}%</Text>
              <Text style={s.circleLbl}>ATTEND</Text>
            </View>
            <View style={s.heroNums}>
              {[
                { color: '#A5B4FC', val: stats.total,   lbl: 'Total' },
                { color: '#4ADE80', val: stats.present, lbl: 'Present' },
                { color: '#F87171', val: stats.absent,  lbl: 'Absent' },
              ].map(({ color, val, lbl }) => (
                <View key={lbl} style={s.numRow}>
                  <View style={[s.numDot, { backgroundColor: color }]} />
                  <Text style={s.numVal}>{val}</Text>
                  <Text style={s.numLbl}>{lbl}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {loading ? (
          <View style={s.loadingBox}>
            <ActivityIndicator size="large" color={theme.primary} />
          </View>
        ) : (
          <>
            {/* ── Mark attendance card ── */}
            <View style={s.floatZone}>
              <View style={[s.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <View style={s.cardHead}>
                  <Text style={[s.cardTitle, { color: theme.text }]}>Mark Attendance</Text>
                  <View style={[s.pill, { backgroundColor: purpleBg }]}>
                    <Text style={[s.pillTxt, { color: purpleTxt }]}>
                      {isEmployee
                        ? (user?.organization || 'Office')
                        : (selectedSubject?.name || '—')} · Today
                    </Text>
                  </View>
                </View>

                {!isSunday ? (
                  <>
                    <View style={s.markRow}>
                      <MarkBtn icon="checkmark-circle" label="Present" activeColor="#10B981"
                        isSelected={todayStatus === 'present'} onPress={() => handleMark('present')}
                        disabled={marking} theme={theme} />
                      <MarkBtn icon="close-circle" label="Absent" activeColor="#EF4444"
                        isSelected={todayStatus === 'absent'} onPress={() => handleMark('absent')}
                        disabled={marking} theme={theme} />
                      <MarkBtn icon="umbrella" label="Holiday" activeColor="#F59E0B"
                        isSelected={todayStatus === 'holiday'} onPress={() => handleMark('holiday')}
                        disabled={marking} theme={theme} />
                    </View>
                    {marking && (
                      <ActivityIndicator size="small" color={theme.primary} style={{ marginTop: 10 }} />
                    )}
                  </>
                ) : (
                  <View style={s.sundayRow}>
                    <Text style={{ fontSize: 24 }}>☀️</Text>
                    <Text style={[s.sundayTxt, { color: theme.subtext }]}>
                      Sunday — rest day!
                    </Text>
                  </View>
                )}
              </View>
            </View>

            {/* ── Subject chips — students only ── */}
            {!isEmployee && subjects.length > 1 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false}
                contentContainerStyle={s.chipsRow} nestedScrollEnabled>
                {subjects.map(sub => {
                  const active = selectedSubject?._id === sub._id;
                  return (
                    <TouchableOpacity key={sub._id} onPress={() => handleSelectSubject(sub)}
                      activeOpacity={0.75}
                      style={[s.chip, {
                        backgroundColor: active ? theme.primary : theme.card,
                        borderColor:     active ? theme.primary : theme.border,
                      }]}>
                      <Text style={[s.chipTxt, { color: active ? '#fff' : theme.subtext }]}>
                        {sub.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            )}

            {/* ── Overview card ── */}
            <View style={[s.card, s.mx, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <View style={s.cardHead}>
                <Text style={[s.cardTitle, { color: theme.text }]}>Overview</Text>
                <View style={[s.pill, { backgroundColor: purpleBg }]}>
                  <Text style={[s.pillTxt, { color: purpleTxt }]}>Target: {target}%</Text>
                </View>
              </View>

              <View style={s.boxRow}>
                <View style={[s.box, {
                  backgroundColor: isOnTrack
                    ? (isDark ? 'rgba(16,185,129,0.12)' : '#F0FDF4')
                    : (isDark ? 'rgba(245,158,11,0.12)' : '#FFFBEB'),
                  borderColor: isOnTrack ? '#10B981' : '#F59E0B',
                }]}>
                  <Text style={[s.boxBig, { color: isOnTrack ? '#059669' : '#D97706' }]}>
                    {fmt(stats.percentage)}%
                  </Text>
                  <Text style={[s.boxSub, { color: theme.subtext }]}>Current</Text>
                  <View style={[s.boxTag, {
                    backgroundColor: isOnTrack
                      ? (isDark ? 'rgba(16,185,129,0.2)' : '#D1FAE5')
                      : (isDark ? 'rgba(245,158,11,0.2)' : '#FEF3C7'),
                  }]}>
                    <Text style={{ fontSize: 10, fontWeight: '700', color: isOnTrack ? '#059669' : '#D97706' }}>
                      {isOnTrack ? '✓ On Track' : '↑ Below Target'}
                    </Text>
                  </View>
                </View>

                <View style={[s.box, {
                  backgroundColor: isOnTrack
                    ? (canSkip > 0
                      ? (isDark ? 'rgba(99,102,241,0.12)' : '#EEF2FF')
                      : (isDark ? 'rgba(245,158,11,0.12)' : '#FFFBEB'))
                    : (isDark ? 'rgba(239,68,68,0.12)' : '#FEF2F2'),
                  borderColor: isOnTrack ? (canSkip > 0 ? '#6366F1' : '#F59E0B') : '#EF4444',
                }]}>
                  <Text style={[s.boxBig, {
                    color: isOnTrack ? (canSkip > 0 ? '#4F46E5' : '#D97706') : '#DC2626',
                  }]}>
                    {isOnTrack ? canSkip : needDays}
                  </Text>
                  <Text style={[s.boxSub, { color: theme.subtext }]}>
                    {isOnTrack
                      ? (canSkip > 0 ? 'Days I can miss' : 'No buffer')
                      : 'Days to attend'}
                  </Text>
                  <View style={[s.boxTag, {
                    backgroundColor: isOnTrack
                      ? (canSkip > 0
                        ? (isDark ? 'rgba(99,102,241,0.2)' : '#E0E7FF')
                        : (isDark ? 'rgba(245,158,11,0.2)' : '#FEF3C7'))
                      : (isDark ? 'rgba(239,68,68,0.2)' : '#FEE2E2'),
                  }]}>
                    <Text style={{ fontSize: 10, fontWeight: '700',
                      color: isOnTrack ? (canSkip > 0 ? '#4F46E5' : '#D97706') : '#DC2626' }}>
                      {isOnTrack
                        ? (canSkip > 0 ? `& stay ≥${target}%` : `At limit!`)
                        : `to reach ${target}%`}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={{ marginTop: 16 }}>
                <View style={s.segRow}>
                  {Array.from({ length: SEGS }).map((_, i) => {
                    const t = i < pSegs ? 'p' : i < pSegs + aSegs ? 'a' : 'e';
                    return (
                      <View key={i} style={[s.seg, {
                        backgroundColor:
                          t === 'p' ? theme.primary :
                          t === 'a' ? theme.danger  :
                          segEmpty,
                      }]} />
                    );
                  })}
                </View>

                <View style={s.legend}>
                  {[
                    { color: theme.primary, label: `Present (${stats.present})` },
                    { color: theme.danger,  label: `Absent (${stats.absent})` },
                    { color: segEmpty,      label: `Remaining (${Math.max(0, stats.total - stats.present - stats.absent)})` },
                  ].map(({ color, label }) => (
                    <View key={label} style={s.legendItem}>
                      <View style={[s.legendDot, { backgroundColor: color }]} />
                      <Text style={[s.legendTxt, { color: theme.subtext }]}>{label}</Text>
                    </View>
                  ))}
                </View>
              </View>

              <View style={[s.insight, { backgroundColor: insightBg, borderColor: insightBdr }]}>
                <Text style={s.insightIcon}>{insight.icon}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[s.insightTitle, { color: insightTxt }]}>{insight.title}</Text>
                  <Text style={[s.insightMsg, { color: insightTxt }]}>{insight.msg}</Text>
                </View>
              </View>
            </View>

            {/* Employee org card */}
            {isEmployee && (
              <View style={[s.card, s.mx, {
                backgroundColor: theme.card, borderColor: theme.border, marginBottom: 12,
              }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <View style={[s.orgIcon, { backgroundColor: purpleBg }]}>
                    <Ionicons name="business-outline" size={22} color={purpleTxt} />
                  </View>
                  <View style={{ marginLeft: 14 }}>
                    {/* ✅ Ye bhi user se direct read hota hai — auto-update hoga */}
                    <Text style={{ fontSize: 15, fontWeight: '700', color: theme.text }}>
                      {user?.organization || 'Organization'}
                    </Text>
                    <Text style={{ fontSize: 13, marginTop: 2, color: theme.subtext }}>
                      {user?.department || 'Department'}
                    </Text>
                  </View>
                </View>
              </View>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root:       { flex: 1 },
  loadingBox: { height: 300, justifyContent: 'center', alignItems: 'center' },

  hero:          { paddingHorizontal: 22, paddingBottom: 48, overflow: 'hidden', position: 'relative' },
  deco1:         { position: 'absolute', width: 180, height: 180, borderRadius: 90,  backgroundColor: 'rgba(255,255,255,0.07)', top: -50, right: -50 },
  deco2:         { position: 'absolute', width: 100, height: 100, borderRadius: 50,  backgroundColor: 'rgba(255,255,255,0.05)', bottom: 0, left: 30 },
  heroTop:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 22 },
  greetingSmall: { fontSize: 13, color: 'rgba(255,255,255,0.7)', fontWeight: '500', letterSpacing: 0.2 },
  greetingName:  { fontSize: 24, fontWeight: '800', color: '#fff', letterSpacing: -0.3, marginTop: 2 },
  heroDate:      { fontSize: 12, color: 'rgba(255,255,255,0.55)', marginTop: 3 },
  rolePill:      { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.18)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20 },
  roleDot:       { width: 6, height: 6, borderRadius: 3, backgroundColor: '#4ADE80', marginRight: 6 },
  roleTxt:       { fontSize: 11, fontWeight: '700', color: '#fff' },

  heroStats:  { flexDirection: 'row', alignItems: 'center' },
  circle:     { width: 88, height: 88, borderRadius: 44, backgroundColor: 'rgba(255,255,255,0.18)', borderWidth: 3, borderColor: 'rgba(255,255,255,0.5)', justifyContent: 'center', alignItems: 'center', marginRight: 20 },
  circlePct:  { fontSize: 18, fontWeight: '800', color: '#fff', lineHeight: 22 },
  circleLbl:  { fontSize: 8, color: 'rgba(255,255,255,0.65)', fontWeight: '600', letterSpacing: 0.8 },
  heroNums:   { flex: 1 },
  numRow:     { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  numDot:     { width: 8, height: 8, borderRadius: 2, marginRight: 8 },
  numVal:     { fontSize: 17, fontWeight: '800', color: '#fff', marginRight: 6 },
  numLbl:     { fontSize: 12, color: 'rgba(255,255,255,0.55)' },

  floatZone: { marginHorizontal: 16, marginTop: -26, marginBottom: 8 },
  mx:        { marginHorizontal: 16, marginBottom: 12 },
  card:      { borderRadius: 20, padding: 18, borderWidth: 1, shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 4 },
  cardHead:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  cardTitle: { fontSize: 14, fontWeight: '800' },
  pill:      { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  pillTxt:   { fontSize: 11, fontWeight: '700' },

  markRow:   { flexDirection: 'row' },
  sundayRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4 },
  sundayTxt: { fontSize: 13, fontWeight: '500', flex: 1, marginLeft: 10 },

  chipsRow:  { paddingHorizontal: 16, paddingVertical: 10 },
  chip:      { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1.5, marginRight: 8 },
  chipTxt:   { fontSize: 12, fontWeight: '700' },

  boxRow: { flexDirection: 'row', marginHorizontal: -5 },
  box:    { flex: 1, marginHorizontal: 5, borderRadius: 14, borderWidth: 1.5, padding: 14, alignItems: 'center' },
  boxBig: { fontSize: 30, fontWeight: '800', lineHeight: 36 },
  boxSub: { fontSize: 11, fontWeight: '500', marginTop: 3 },
  boxTag: { marginTop: 6, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },

  segRow: { flexDirection: 'row', gap: 2 },
  seg:    { flex: 1, height: 10, borderRadius: 4 },

  legend:     { flexDirection: 'row', marginTop: 10, flexWrap: 'wrap', gap: 12 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot:  { width: 8, height: 8, borderRadius: 4 },
  legendTxt:  { fontSize: 11, fontWeight: '500' },

  insight:      { flexDirection: 'row', alignItems: 'flex-start', padding: 14, borderRadius: 14, borderWidth: 1.5, marginTop: 14, gap: 10 },
  insightIcon:  { fontSize: 20, marginTop: 1 },
  insightTitle: { fontSize: 13, fontWeight: '800', marginBottom: 3 },
  insightMsg:   { fontSize: 12, lineHeight: 18, fontWeight: '400' },

  orgIcon: { width: 46, height: 46, borderRadius: 13, justifyContent: 'center', alignItems: 'center' },
});