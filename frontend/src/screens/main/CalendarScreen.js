import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, ActivityIndicator, Modal, Alert, StatusBar
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Calendar } from 'react-native-calendars';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { getSubjects, getAttendance, markAttendance } from '../../utils/api';
import { useFocusEffect } from '@react-navigation/native';

export default function CalendarScreen() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const isLight = theme.mode !== 'dark';
  const isEmployee = user?.role === 'employee';

  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [markedDates, setMarkedDates] = useState({});
  const [loading, setLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth() + 1);
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [selectedDate, setSelectedDate] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [dateStatus, setDateStatus] = useState(null);
  const [marking, setMarking] = useState(false);

  const C = {
    heroBg: isLight ? ['#4F46E5', '#7C3AED', '#A855F7'] : ['#1E1B4B', '#312E81', '#4C1D95'],
    bg: isLight ? '#F2F4F8' : '#0F0F17',
    cardBg: isLight ? '#FFFFFF' : '#1E1E2E',
    cardBorder: isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.07)',
    text: isLight ? '#1E1B4B' : '#E8E8F0',
    sub: isLight ? '#6B7280' : '#8888AA',
    chipBg: isLight ? '#FFFFFF' : '#1A1A28',
    chipBorder: isLight ? '#E5E7EB' : 'rgba(255,255,255,0.1)',
    purple: '#6366F1',
    purplePill: isLight ? '#EDE9FE' : 'rgba(99,102,241,0.15)',
    purpleTxt: isLight ? '#6D28D9' : '#A78BFA',
    inputBg: isLight ? '#F9FAFB' : '#16161F',
    border: isLight ? '#E5E7EB' : 'rgba(255,255,255,0.1)',
    calBg: isLight ? '#FFFFFF' : '#1E1E2E',
    success: '#10B981',
    danger: '#EF4444',
    warning: '#F59E0B',
  };

  useFocusEffect(useCallback(() => { loadAll(); }, []));

  const loadAll = async () => {
    setLoading(true);
    try {
      const res = await getSubjects();
      const subs = res.data.subjects;
      const filtered = isEmployee ? subs.filter(s => s.isDefault) : subs;
      setSubjects(filtered);
      const def = filtered.find(s => s.isDefault) || filtered[0];
      if (!selectedSubject && def) {
        setSelectedSubject(def);
        await loadCalendar(def, currentMonth, currentYear);
      } else if (selectedSubject) {
        await loadCalendar(selectedSubject, currentMonth, currentYear);
      }
    } catch (e) { console.log(e.message); }
    finally { setLoading(false); }
  };

  const loadCalendar = async (sub, month, year) => {
    if (!sub) return;
    try {
      const res = await getAttendance({ subjectId: sub._id, month, year });
      const records = res.data.records;
      const marks = {};
      const daysInMonth = new Date(year, month, 0).getDate();
      for (let d = 1; d <= daysInMonth; d++) {
        const date = new Date(year, month - 1, d);
        if (date.getDay() === 0) {
          const key = `${year}-${String(month).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
          marks[key] = { customStyles: { container: { backgroundColor: '#374151', borderRadius: 20 }, text: { color: '#fff', fontWeight: 'bold' } } };
        }
      }
      records.forEach(r => {
        const colorMap = {
          present: { bg: '#10B981', text: '#fff' },
          absent: { bg: '#EF4444', text: '#fff' },
          holiday: { bg: '#F59E0B', text: '#fff' },
          sunday: { bg: '#374151', text: '#fff' },
        };
        const c = colorMap[r.status] || { bg: C.border, text: C.text };
        marks[r.date] = { customStyles: { container: { backgroundColor: c.bg, borderRadius: 20 }, text: { color: c.text, fontWeight: 'bold' } } };
      });
      setMarkedDates(marks);
    } catch (e) { console.log(e.message); }
  };

  const handleMonthChange = async (monthData) => {
    setCurrentMonth(monthData.month);
    setCurrentYear(monthData.year);
    if (selectedSubject) await loadCalendar(selectedSubject, monthData.month, monthData.year);
  };

  const handleSelectSubject = async (sub) => {
    setSelectedSubject(sub);
    await loadCalendar(sub, currentMonth, currentYear);
  };

  const handleDayPress = (day) => {
    const status = markedDates[day.dateString];
    setSelectedDate(day.dateString);
    const bg = status?.customStyles?.container?.backgroundColor;
    if (bg === '#10B981') setDateStatus('present');
    else if (bg === '#EF4444') setDateStatus('absent');
    else if (bg === '#F59E0B') setDateStatus('holiday');
    else if (bg === '#374151') setDateStatus('sunday');
    else setDateStatus(null);
    setModalVisible(true);
  };

  const handleMarkDate = async (status) => {
    if (!selectedDate || !selectedSubject) return;
    setMarking(true);
    try {
      await markAttendance({ subjectId: selectedSubject._id, date: selectedDate, status });
      setDateStatus(status);
      await loadCalendar(selectedSubject, currentMonth, currentYear);
      setModalVisible(false);
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || 'Failed');
    } finally { setMarking(false); }
  };

  const formatDateDisplay = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  };

  const statusConfig = [
    { key: 'present', icon: 'checkmark-circle', label: 'Present', color: '#10B981', colors: ['#10B981','#059669'], border: '#D1FAE5', light: '#F0FDF4' },
    { key: 'absent', icon: 'close-circle', label: 'Absent', color: '#EF4444', colors: ['#F87171','#DC2626'], border: '#FEE2E2', light: '#FFF5F5' },
    { key: 'holiday', icon: 'umbrella', label: 'Holiday', color: '#F59E0B', colors: ['#FCD34D','#F59E0B'], border: '#FEF3C7', light: '#FFFBEB' },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 80 }}>

        {/* Hero header */}
        <LinearGradient colors={C.heroBg} style={[styles.hero, { paddingTop: insets.top + 16 }]}>
          <View style={styles.heroDeco1} />
          <View style={styles.heroDeco2} />
          <Text style={styles.heroTitle}>Attendance Calendar</Text>
          <Text style={styles.heroSub}>Tap any date to mark or update</Text>
          {/* Legend in hero */}
          <View style={styles.heroLegend}>
            {[
              { color: '#10B981', label: 'Present' },
              { color: '#EF4444', label: 'Absent' },
              { color: '#F59E0B', label: 'Holiday' },
              { color: '#374151', label: 'Sunday' },
            ].map(item => (
              <View key={item.label} style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: item.color }]} />
                <Text style={styles.legendTxt}>{item.label}</Text>
              </View>
            ))}
          </View>
        </LinearGradient>

        {/* Subject chips — students only */}
        {!isEmployee && subjects.length > 1 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 12 }} nestedScrollEnabled>
            {subjects.map(sub => (
              <TouchableOpacity key={sub._id} onPress={() => handleSelectSubject(sub)} activeOpacity={0.75}>
                {selectedSubject?._id === sub._id ? (
                  <LinearGradient colors={['#4F46E5','#7C3AED']} start={{ x:0,y:0 }} end={{ x:1,y:0 }}
                    style={styles.chipActive}>
                    <Text style={styles.chipActiveTxt}>{sub.name}</Text>
                  </LinearGradient>
                ) : (
                  <View style={[styles.chip, { backgroundColor: C.chipBg, borderColor: C.chipBorder }]}>
                    <Text style={[styles.chipTxt, { color: C.sub }]}>{sub.name}</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {/* Calendar card */}
        {loading ? (
          <View style={styles.center}><ActivityIndicator size="large" color={C.purple} /></View>
        ) : (
          <View style={[styles.calCard, { backgroundColor: C.cardBg, borderColor: C.cardBorder }]}>
            <Calendar
              markingType="custom"
              markedDates={markedDates}
              onDayPress={handleDayPress}
              onMonthChange={handleMonthChange}
              theme={{
                calendarBackground: C.cardBg,
                textSectionTitleColor: C.sub,
                dayTextColor: C.text,
                todayTextColor: C.purple,
                selectedDayBackgroundColor: C.purple,
                monthTextColor: C.text,
                arrowColor: C.purple,
                textMonthFontWeight: '800',
                textMonthFontSize: 16,
                textDayFontSize: 14,
                textDayFontWeight: '500',
              }}
            />
          </View>
        )}
      </ScrollView>

      {/* Date Mark Modal */}
      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modal, { backgroundColor: C.cardBg }]}>
            <View style={styles.modalHandle} />
            <Text style={[styles.modalTitle, { color: C.text }]}>Mark Attendance</Text>
            <Text style={[styles.modalDate, { color: C.sub }]}>{formatDateDisplay(selectedDate)}</Text>

            {dateStatus === 'sunday' ? (
              <View style={styles.sundayBox}>
                <Text style={{ fontSize: 32 }}>🌅</Text>
                <Text style={[styles.sundayTxt, { color: C.sub }]}>Sunday — rest day</Text>
              </View>
            ) : (
              <View style={styles.modalBtns}>
                {statusConfig.map(({ key, icon, label, colors, border, light }) => {
                  const isSelected = dateStatus === key;
                  return (
                    <TouchableOpacity key={key} disabled={marking}
                      onPress={() => handleMarkDate(key)} activeOpacity={0.8}
                      style={[styles.modalBtn, {
                        borderColor: isSelected ? colors[0] : border,
                        backgroundColor: isSelected ? 'transparent' : light,
                        overflow: 'hidden',
                      }]}>
                      {isSelected ? (
                        <LinearGradient colors={colors} style={styles.modalBtnGrad}>
                          <Ionicons name={icon} size={22} color="#fff" />
                          <Text style={[styles.modalBtnTxt, { color: '#fff' }]}>{label}</Text>
                        </LinearGradient>
                      ) : (
                        <View style={styles.modalBtnInner}>
                          <Ionicons name={icon} size={22} color={colors[0]} />
                          <Text style={[styles.modalBtnTxt, { color: colors[0] }]}>{label}</Text>
                        </View>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            {marking && <ActivityIndicator size="small" color={C.purple} style={{ marginTop: 12 }} />}

            <TouchableOpacity style={[styles.closeBtn, { borderColor: C.border }]} onPress={() => setModalVisible(false)}>
              <Text style={[styles.closeBtnTxt, { color: C.sub }]}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { paddingHorizontal: 22, paddingBottom: 28, position: 'relative', overflow: 'hidden' },
  heroDeco1: { position: 'absolute', width: 180, height: 180, borderRadius: 90, backgroundColor: 'rgba(255,255,255,0.07)', top: -50, right: -50 },
  heroDeco2: { position: 'absolute', width: 100, height: 100, borderRadius: 50, backgroundColor: 'rgba(255,255,255,0.05)', bottom: 10, left: 30 },
  heroTitle: { fontSize: 24, fontWeight: '800', color: '#fff', letterSpacing: -0.3 },
  heroSub: { fontSize: 13, color: 'rgba(255,255,255,0.6)', marginTop: 4, marginBottom: 16 },
  heroLegend: { flexDirection: 'row', gap: 14, flexWrap: 'wrap' },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendTxt: { fontSize: 11, color: 'rgba(255,255,255,0.75)', fontWeight: '600' },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1.5, marginRight: 8 },
  chipTxt: { fontSize: 12, fontWeight: '700' },
  chipActive: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, marginRight: 8, shadowColor: '#4F46E5', shadowOpacity: 0.35, shadowRadius: 10, shadowOffset: { width: 0, height: 3 }, elevation: 6 },
  chipActiveTxt: { fontSize: 12, fontWeight: '700', color: '#fff' },
  center: { height: 300, justifyContent: 'center', alignItems: 'center' },
  calCard: { margin: 16, borderRadius: 20, borderWidth: 1, overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.55)' },
  modal: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingBottom: 40 },
  modalHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: 'rgba(128,128,128,0.3)', alignSelf: 'center', marginBottom: 16 },
  modalTitle: { fontSize: 20, fontWeight: '800', marginBottom: 4 },
  modalDate: { fontSize: 13, marginBottom: 20 },
  modalBtns: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  modalBtn: { flex: 1, borderRadius: 14, borderWidth: 2 },
  modalBtnGrad: { paddingVertical: 14, alignItems: 'center', gap: 6 },
  modalBtnInner: { paddingVertical: 14, alignItems: 'center', gap: 6 },
  modalBtnTxt: { fontSize: 11, fontWeight: '800', letterSpacing: 0.3 },
  sundayBox: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 16 },
  sundayTxt: { fontSize: 14, fontWeight: '600' },
  closeBtn: { paddingVertical: 14, alignItems: 'center', borderRadius: 12, borderWidth: 1.5, marginTop: 4 },
  closeBtnTxt: { fontSize: 15, fontWeight: '600' },
});