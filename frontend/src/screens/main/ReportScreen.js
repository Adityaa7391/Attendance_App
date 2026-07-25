import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, ActivityIndicator, StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { getSubjects, getMonthlyReport, getStats } from '../../utils/api';
import { useIsFocused } from '@react-navigation/native';

const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
];
const MONTHS_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export default function ReportScreen() {
  const { theme, isDark } = useTheme();
  const { user }          = useAuth();
  const insets            = useSafeAreaInsets();
  const isFocused         = useIsFocused();
  const isEmployee        = user?.role === 'employee';

  const [subjects,       setSubjects]       = useState([]);
  const [selectedSub,    setSelectedSub]    = useState(null);
  const [monthly,        setMonthly]        = useState({});
  const [overallStats,   setOverallStats]   = useState(null);
  const [year,           setYear]           = useState(new Date().getFullYear());
  const [loading,        setLoading]        = useState(true);

  const selectedRef = React.useRef(null);
  const yearRef     = React.useRef(year);

  // ✅ Use useIsFocused (not useFocusEffect with []) so data reloads on every tab visit
  useEffect(() => {
    if (isFocused) loadData();
  }, [isFocused]);

  const loadData = async () => {
    setLoading(true);
    try {
      const res  = await getSubjects();
      const subs = res.data.subjects || [];
      const filtered = isEmployee ? subs.filter(s => s.isDefault) : subs;
      setSubjects(filtered);
      const def    = filtered.find(s => s.isDefault) || filtered[0] || null;
      const chosen = selectedRef.current || def;
      selectedRef.current = chosen;
      setSelectedSub(chosen);
      if (chosen) await loadReport(chosen, yearRef.current);
    } catch (e) { console.log('Report loadData:', e.message); }
    finally { setLoading(false); }
  };

  const loadReport = async (sub, y) => {
    if (!sub) return;
    try {
      const [reportRes, statsRes] = await Promise.all([
        getMonthlyReport({ subjectId: sub._id, year: y }),
        getStats({ subjectId: sub._id }),
      ]);
      setMonthly(reportRes.data.monthly || {});
      setOverallStats(statsRes.data.stats || null);
    } catch (e) { console.log('loadReport:', e.message); }
  };

  const handleSelectSub = async (sub) => {
    selectedRef.current = sub;
    setSelectedSub(sub);
    await loadReport(sub, yearRef.current);
  };

  const changeYear = async (delta) => {
    const ny = yearRef.current + delta;
    yearRef.current = ny;
    setYear(ny);
    if (selectedRef.current) await loadReport(selectedRef.current, ny);
  };

  // ✅ Always read live from user object — target updates instantly after profile save
  const target = selectedSub?.targetPercentage ?? user?.targetPercentage ?? 75;

  const getStatusColor = (pct) => {
    const p = Number(pct) || 0;
    if (p >= target)          return { color: isDark ? '#34D399' : '#059669', bg: isDark ? 'rgba(52,211,153,0.12)' : '#F0FDF4', border: isDark ? 'rgba(52,211,153,0.3)' : '#BBF7D0' };
    if (p >= target - 10)     return { color: isDark ? '#FCD34D' : '#D97706', bg: isDark ? 'rgba(252,211,77,0.12)'  : '#FFFBEB', border: isDark ? 'rgba(252,211,77,0.3)'  : '#FDE68A' };
    return                           { color: isDark ? '#F87171' : '#DC2626', bg: isDark ? 'rgba(248,113,113,0.12)' : '#FEF2F2', border: isDark ? 'rgba(248,113,113,0.3)' : '#FECACA' };
  };

  const heroBg    = isDark ? ['#1E1B4B','#312E81','#4C1D95'] : ['#4F46E5','#7C3AED','#A855F7'];
  const purpleBg  = isDark ? '#1E1B3A'               : '#EEF2FF';
  const purpleTxt = isDark ? '#A78BFA'               : '#4F46E5';
  const segEmpty  = isDark ? '#2A2A3A'               : '#E2E8F0';

  return (
    <View style={[s.root, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <ScrollView showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 80 }}>

        {/* ── Hero ── */}
        <LinearGradient colors={heroBg} style={[s.hero, { paddingTop: insets.top + 16 }]}>
          <View style={s.deco1} />
          <View style={s.deco2} />

          <View style={s.heroTop}>
            <View>
              <Text style={s.heroTitle}>Reports</Text>
              <Text style={s.heroSub}>Your attendance analytics</Text>
            </View>
            {/* Year picker in hero */}
            <View style={s.yearPill}>
              <TouchableOpacity onPress={() => changeYear(-1)} hitSlop={{ top:8,bottom:8,left:8,right:8 }}>
                <Ionicons name="chevron-back" size={18} color="#fff" />
              </TouchableOpacity>
              <Text style={s.yearTxt}>{year}</Text>
              <TouchableOpacity onPress={() => changeYear(1)} hitSlop={{ top:8,bottom:8,left:8,right:8 }}>
                <Ionicons name="chevron-forward" size={18} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Overall summary pills in hero */}
          {overallStats && (
            <View style={s.heroPills}>
              {[
                { label: 'Total',   val: overallStats.total,   color: '#A5B4FC' },
                { label: 'Present', val: overallStats.present, color: '#4ADE80' },
                { label: 'Absent',  val: overallStats.absent,  color: '#F87171' },
                { label: 'Attend',  val: `${Math.round(overallStats.percentage)}%`, color: '#FCD34D' },
              ].map(({ label, val, color }) => (
                <View key={label} style={s.heroPill}>
                  <Text style={[s.heroPillVal, { color }]}>{val}</Text>
                  <Text style={s.heroPillLbl}>{label}</Text>
                </View>
              ))}
            </View>
          )}
        </LinearGradient>

        {/* ── Subject chips — students only ── */}
        {!isEmployee && subjects.length > 1 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}
            contentContainerStyle={s.chipsRow} nestedScrollEnabled>
            {subjects.map(sub => {
              const active = selectedSub?._id === sub._id;
              return (
                <TouchableOpacity key={sub._id} onPress={() => handleSelectSub(sub)} activeOpacity={0.75}
                  style={[s.chip, {
                    backgroundColor: active ? theme.primary : theme.card,
                    borderColor:     active ? theme.primary : theme.border,
                  }]}>
                  <Text style={[s.chipTxt, { color: active ? '#fff' : theme.subtext }]}>{sub.name}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        )}

        {loading ? (
          <View style={s.loadingBox}>
            <ActivityIndicator size="large" color={theme.primary} />
          </View>
        ) : (
          <>
            {/* ── Overall stats card ── */}
            {overallStats && (
              <View style={[s.card, s.mx, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <View style={s.cardHead}>
                  <Text style={[s.cardTitle, { color: theme.text }]}>
                    {selectedSub?.name || 'Overall'}
                  </Text>
                  <View style={[s.pill, { backgroundColor: purpleBg }]}>
                    <Text style={[s.pillTxt, { color: purpleTxt }]}>Target: {target}%</Text>
                  </View>
                </View>

                <View style={s.statsGrid}>
                  {[
                    { label: 'Total Days', val: overallStats.total,   color: theme.text },
                    { label: 'Present',    val: overallStats.present, color: isDark ? '#34D399' : '#059669' },
                    { label: 'Absent',     val: overallStats.absent,  color: isDark ? '#F87171' : '#DC2626' },
                    { label: 'Attendance', val: `${Math.round(Number(overallStats.percentage) * 10) / 10}%`,
                      color: getStatusColor(overallStats.percentage).color },
                  ].map(({ label, val, color }) => (
                    <View key={label} style={[s.statBox, { backgroundColor: isDark ? '#12121E' : '#F8FAFC', borderColor: theme.border }]}>
                      <Text style={[s.statVal, { color }]}>{val}</Text>
                      <Text style={[s.statLbl, { color: theme.subtext }]}>{label}</Text>
                    </View>
                  ))}
                </View>

                {/* Progress bar */}
                <View style={{ marginTop: 14 }}>
                  <View style={s.progBg}>
                    <View style={[s.progFill, {
                      width: `${Math.min(Number(overallStats.percentage), 100)}%`,
                      backgroundColor: getStatusColor(overallStats.percentage).color,
                    }]} />
                  </View>
                  <View style={s.progLabels}>
                    <Text style={[s.progLbl, { color: theme.subtext }]}>0%</Text>
                    <Text style={[s.progLbl, { color: theme.subtext }]}>Target {target}%</Text>
                    <Text style={[s.progLbl, { color: theme.subtext }]}>100%</Text>
                  </View>
                </View>
              </View>
            )}

            {/* ── Monthly breakdown ── */}
            <Text style={[s.sectionTitle, { color: theme.subtext }]}>MONTHLY BREAKDOWN</Text>

            {MONTHS_SHORT.map((short, i) => {
              const m   = monthly[i + 1] || { total: 0, present: 0, absent: 0, percentage: 0 };
              const pct = Number(m.percentage) || 0;
              const { color, bg, border } = getStatusColor(pct);
              const barW = m.total > 0 ? `${Math.min(pct, 100)}%` : '0%';
              const isEmpty = !m.total;

              return (
                <View key={short} style={[s.monthCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                  {/* Left accent bar colored by status */}
                  <View style={[s.monthAccent, { backgroundColor: isEmpty ? segEmpty : color }]} />

                  <View style={{ flex: 1, padding: 14 }}>
                    <View style={s.monthTop}>
                      <View>
                        <Text style={[s.monthName, { color: theme.text }]}>{MONTHS[i]}</Text>
                        <Text style={[s.monthDays, { color: theme.subtext }]}>
                          {isEmpty ? 'No data' : `${m.total} day${m.total !== 1 ? 's' : ''} tracked`}
                        </Text>
                      </View>
                      {!isEmpty && (
                        <View style={[s.monthBadge, { backgroundColor: bg, borderColor: border }]}>
                          <Text style={[s.monthBadgeTxt, { color }]}>{pct.toFixed(1)}%</Text>
                        </View>
                      )}
                    </View>

                    {!isEmpty && (
                      <>
                        {/* Progress bar */}
                        <View style={[s.monthProgBg, { backgroundColor: segEmpty }]}>
                          <View style={[s.monthProgFill, { width: barW, backgroundColor: color }]} />
                        </View>

                        {/* Stats row */}
                        <View style={s.monthStats}>
                          <View style={s.monthStat}>
                            <View style={[s.monthStatDot, { backgroundColor: isDark ? '#34D399' : '#10B981' }]} />
                            <Text style={[s.monthStatTxt, { color: theme.subtext }]}>Present: {m.present}</Text>
                          </View>
                          <View style={s.monthStat}>
                            <View style={[s.monthStatDot, { backgroundColor: isDark ? '#F87171' : '#EF4444' }]} />
                            <Text style={[s.monthStatTxt, { color: theme.subtext }]}>Absent: {m.absent}</Text>
                          </View>
                          <View style={s.monthStat}>
                            <View style={[s.monthStatDot, { backgroundColor: segEmpty }]} />
                            <Text style={[s.monthStatTxt, { color: theme.subtext }]}>
                              Holiday: {Math.max(0, (m.total || 0) - (m.present || 0) - (m.absent || 0))}
                            </Text>
                          </View>
                        </View>
                      </>
                    )}
                  </View>
                </View>
              );
            })}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root:       { flex: 1 },
  loadingBox: { height: 300, justifyContent: 'center', alignItems: 'center' },

  hero:      { paddingHorizontal: 22, paddingBottom: 28, overflow: 'hidden', position: 'relative' },
  deco1:     { position: 'absolute', width: 180, height: 180, borderRadius: 90, backgroundColor: 'rgba(255,255,255,0.07)', top: -50, right: -50 },
  deco2:     { position: 'absolute', width: 100, height: 100, borderRadius: 50,  backgroundColor: 'rgba(255,255,255,0.05)', bottom: 0,  left: 30 },
  heroTop:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  heroTitle: { fontSize: 24, fontWeight: '800', color: '#fff', letterSpacing: -0.3 },
  heroSub:   { fontSize: 13, color: 'rgba(255,255,255,0.65)', marginTop: 4 },
  yearPill:  { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: 'rgba(255,255,255,0.18)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 14 },
  yearTxt:   { fontSize: 15, fontWeight: '800', color: '#fff', minWidth: 38, textAlign: 'center' },

  heroPills:   { flexDirection: 'row', gap: 8 },
  heroPill:    { flex: 1, backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 12, paddingVertical: 10, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)' },
  heroPillVal: { fontSize: 18, fontWeight: '800' },
  heroPillLbl: { fontSize: 9, color: 'rgba(255,255,255,0.6)', fontWeight: '600', marginTop: 2, letterSpacing: 0.5 },

  chipsRow:   { paddingHorizontal: 16, paddingVertical: 10 },
  chip:       { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1.5, marginRight: 8 },
  chipTxt:    { fontSize: 12, fontWeight: '700' },

  mx:       { marginHorizontal: 16, marginBottom: 12 },
  card:     { borderRadius: 20, padding: 18, borderWidth: 1, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 4 },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  cardTitle:{ fontSize: 15, fontWeight: '800' },
  pill:     { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  pillTxt:  { fontSize: 11, fontWeight: '700' },

  statsGrid: { flexDirection: 'row', gap: 8 },
  statBox:   { flex: 1, borderRadius: 12, borderWidth: 1, padding: 10, alignItems: 'center' },
  statVal:   { fontSize: 20, fontWeight: '800' },
  statLbl:   { fontSize: 10, fontWeight: '500', marginTop: 3, textAlign: 'center' },

  progBg:     { height: 8, borderRadius: 4, backgroundColor: '#E2E8F0', overflow: 'hidden' },
  progFill:   { height: 8, borderRadius: 4 },
  progLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  progLbl:    { fontSize: 10 },

  sectionTitle: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8, paddingHorizontal: 20, marginTop: 8, marginBottom: 10 },

  monthCard:   { flexDirection: 'row', marginHorizontal: 16, marginBottom: 10, borderRadius: 18, borderWidth: 1, overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8, elevation: 2 },
  monthAccent: { width: 5 },
  monthTop:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 },
  monthName:   { fontSize: 15, fontWeight: '700' },
  monthDays:   { fontSize: 12, marginTop: 2 },
  monthBadge:  { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, borderWidth: 1 },
  monthBadgeTxt: { fontSize: 13, fontWeight: '800' },
  monthProgBg: { height: 6, borderRadius: 3, marginBottom: 10, overflow: 'hidden' },
  monthProgFill: { height: 6, borderRadius: 3 },
  monthStats:  { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  monthStat:   { flexDirection: 'row', alignItems: 'center', gap: 5 },
  monthStatDot:{ width: 7, height: 7, borderRadius: 3.5 },
  monthStatTxt:{ fontSize: 11, fontWeight: '500' },
});