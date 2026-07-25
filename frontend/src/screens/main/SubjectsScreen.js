import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Alert, Modal, TextInput, ActivityIndicator, StatusBar
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { getSubjects, createSubject, updateSubject, deleteSubject } from '../../utils/api';
import { useFocusEffect } from '@react-navigation/native';

const COLORS = ['#6C63FF', '#10B981', '#F59E0B', '#EF4444', '#3B82F6', '#EC4899', '#8B5CF6', '#14B8A6'];

export default function SubjectsScreen() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const isLight = theme.mode !== 'dark';
  const isEmployee = user?.role === 'employee';

  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editSub, setEditSub] = useState(null);
  const [form, setForm] = useState({ name: '', targetPercentage: '75', color: COLORS[0] });
  const [saving, setSaving] = useState(false);

  const C = {
    heroBg: isLight ? ['#4F46E5', '#7C3AED', '#A855F7'] : ['#1E1B4B', '#312E81', '#4C1D95'],
    bg: isLight ? '#F2F4F8' : '#0F0F17',
    cardBg: isLight ? '#FFFFFF' : '#1E1E2E',
    cardBorder: isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.07)',
    text: isLight ? '#1E1B4B' : '#E8E8F0',
    sub: isLight ? '#6B7280' : '#8888AA',
    purple: '#6366F1',
    purplePill: isLight ? '#EDE9FE' : 'rgba(99,102,241,0.15)',
    purpleTxt: isLight ? '#6D28D9' : '#A78BFA',
    inputBg: isLight ? '#F9FAFB' : '#16161F',
    border: isLight ? '#E5E7EB' : 'rgba(255,255,255,0.1)',
    danger: '#EF4444',
  };

  useFocusEffect(useCallback(() => { loadSubjects(); }, []));

  const loadSubjects = async () => {
    setLoading(true);
    try {
      const res = await getSubjects();
      setSubjects(res.data.subjects);
    } catch (e) { console.log(e.message); }
    finally { setLoading(false); }
  };

  const openAdd = () => {
    setEditSub(null);
    setForm({ name: '', targetPercentage: '75', color: COLORS[0] });
    setModalVisible(true);
  };

  const openEdit = (sub) => {
    setEditSub(sub);
    setForm({ name: sub.name, targetPercentage: String(sub.targetPercentage), color: sub.color });
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) return Alert.alert('Error', 'Subject name required');
    setSaving(true);
    try {
      if (editSub) {
        await updateSubject(editSub._id, { name: form.name, targetPercentage: Number(form.targetPercentage) || 75, color: form.color });
      } else {
        await createSubject({ name: form.name, targetPercentage: Number(form.targetPercentage) || 75, color: form.color });
      }
      setModalVisible(false);
      await loadSubjects();
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || 'Failed to save');
    } finally { setSaving(false); }
  };

  const handleDelete = (sub) => {
    if (sub.isDefault) return Alert.alert('Info', 'Cannot delete the Overall subject');
    Alert.alert('Delete Subject', `Delete "${sub.name}"?\n\nAll attendance records for this subject will be permanently deleted.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        try { await deleteSubject(sub._id); await loadSubjects(); }
        catch (e) { Alert.alert('Error', 'Failed to delete'); }
      }},
    ]);
  };

  // Employees should not see this screen content
  if (isEmployee) {
    return (
      <View style={{ flex: 1, backgroundColor: C.bg }}>
        <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
        <LinearGradient colors={C.heroBg} style={[styles.hero, { paddingTop: insets.top + 16 }]}>
          <View style={styles.heroDeco1} />
          <View style={styles.heroDeco2} />
          <Text style={styles.heroTitle}>Subjects</Text>
          <Text style={styles.heroSub}>Manage your subjects</Text>
        </LinearGradient>
        <View style={styles.emptyEmployee}>
          <View style={[styles.emptyIconBox, { backgroundColor: C.purplePill }]}>
            <Ionicons name="briefcase-outline" size={36} color={C.purpleTxt} />
          </View>
          <Text style={[styles.emptyTitle, { color: C.text }]}>Not Available for Employees</Text>
          <Text style={[styles.emptySubTxt, { color: C.sub }]}>Subject-wise tracking is only available for students. Your attendance is tracked as a single record.</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 80 }}>

        {/* Hero */}
        <LinearGradient colors={C.heroBg} style={[styles.hero, { paddingTop: insets.top + 16 }]}>
          <View style={styles.heroDeco1} />
          <View style={styles.heroDeco2} />
          <View style={styles.heroTopRow}>
            <View>
              <Text style={styles.heroTitle}>Subjects</Text>
              <Text style={styles.heroSub}>{subjects.length} subject{subjects.length !== 1 ? 's' : ''} tracked</Text>
            </View>
            <TouchableOpacity style={styles.heroAddBtn} onPress={openAdd} activeOpacity={0.85}>
              <Ionicons name="add" size={20} color="#fff" />
              <Text style={styles.heroAddTxt}>Add New</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {loading ? (
          <View style={styles.center}><ActivityIndicator size="large" color={C.purple} /></View>
        ) : (
          <View style={{ paddingTop: 16 }}>
            {subjects.map((sub, idx) => (
              <View key={sub._id} style={[styles.subCard, { backgroundColor: C.cardBg, borderColor: C.cardBorder }]}>
                <View style={[styles.subColorBar, { backgroundColor: sub.color }]} />
                <View style={[styles.subIconWrap, { backgroundColor: sub.color + '22' }]}>
                  <Ionicons name="book-outline" size={20} color={sub.color} />
                </View>
                <View style={styles.subInfo}>
                  <View style={styles.subRow}>
                    <Text style={[styles.subName, { color: C.text }]}>{sub.name}</Text>
                    {sub.isDefault && (
                      <View style={[styles.defaultBadge, { backgroundColor: C.purplePill }]}>
                        <Text style={[styles.defaultBadgeTxt, { color: C.purpleTxt }]}>Overall</Text>
                      </View>
                    )}
                  </View>
                  <Text style={[styles.subTarget, { color: C.sub }]}>Target: {sub.targetPercentage}%</Text>
                </View>
                <View style={styles.subActions}>
                  <TouchableOpacity onPress={() => openEdit(sub)} style={[styles.actionBtn, { backgroundColor: C.purplePill }]}>
                    <Ionicons name="pencil-outline" size={16} color={C.purpleTxt} />
                  </TouchableOpacity>
                  {!sub.isDefault && (
                    <TouchableOpacity onPress={() => handleDelete(sub)} style={[styles.actionBtn, { backgroundColor: isLight ? '#FEE2E2' : 'rgba(239,68,68,0.15)' }]}>
                      <Ionicons name="trash-outline" size={16} color={C.danger} />
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            ))}

            {subjects.length <= 1 && (
              <View style={styles.emptyHint}>
                <View style={[styles.emptyIconBox, { backgroundColor: C.purplePill }]}>
                  <Ionicons name="book-outline" size={32} color={C.purpleTxt} />
                </View>
                <Text style={[styles.emptyTitle, { color: C.text }]}>Add Your Subjects</Text>
                <Text style={[styles.emptySubTxt, { color: C.sub }]}>Track attendance per subject for better insights.</Text>
                <Text style={[styles.emptyExample, { color: C.sub }]}>e.g. Mathematics, Physics, Chemistry</Text>
                <TouchableOpacity style={[styles.emptyAddBtn, { backgroundColor: C.purple }]} onPress={openAdd}>
                  <Ionicons name="add" size={18} color="#fff" />
                  <Text style={styles.emptyAddTxt}>Add First Subject</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {/* Add/Edit Modal */}
      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modal, { backgroundColor: C.cardBg }]}>
            <View style={styles.modalHandle} />

            {/* Color preview header */}
            <LinearGradient colors={[form.color, form.color + 'AA']} style={styles.modalColorHeader}>
              <Ionicons name="book-outline" size={28} color="#fff" />
              <Text style={styles.modalColorHeaderTxt}>{form.name || (editSub ? 'Edit Subject' : 'New Subject')}</Text>
            </LinearGradient>

            <Text style={[styles.label, { color: C.sub }]}>Subject Name</Text>
            <View style={[styles.inputBox, { backgroundColor: C.inputBg, borderColor: C.border }]}>
              <Ionicons name="book-outline" size={18} color={C.sub} />
              <TextInput style={[styles.input, { color: C.text }]} placeholder="e.g. Mathematics" placeholderTextColor={C.sub}
                value={form.name} onChangeText={v => setForm(p => ({ ...p, name: v }))} />
            </View>

            <Text style={[styles.label, { color: C.sub }]}>Attendance Target (%)</Text>
            <View style={[styles.inputBox, { backgroundColor: C.inputBg, borderColor: C.border }]}>
              <Ionicons name="trophy-outline" size={18} color={C.sub} />
              <TextInput style={[styles.input, { color: C.text }]} placeholder="75" placeholderTextColor={C.sub}
                value={form.targetPercentage} onChangeText={v => setForm(p => ({ ...p, targetPercentage: v }))} keyboardType="numeric" />
            </View>

            <Text style={[styles.label, { color: C.sub }]}>Color</Text>
            <View style={styles.colorRow}>
              {COLORS.map(c => (
                <TouchableOpacity key={c} onPress={() => setForm(p => ({ ...p, color: c }))}
                  style={[styles.colorDot, { backgroundColor: c }, form.color === c && styles.colorSelected]}>
                  {form.color === c && <Ionicons name="checkmark" size={14} color="#fff" />}
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.cancelBtn, { borderColor: C.border }]} onPress={() => setModalVisible(false)}>
                <Text style={[styles.cancelBtnTxt, { color: C.text }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.saveBtn, { backgroundColor: form.color }]} onPress={handleSave} disabled={saving}>
                {saving ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.saveBtnTxt}>{editSub ? 'Save Changes' : 'Add Subject'}</Text>}
              </TouchableOpacity>
            </View>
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
  heroTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heroTitle: { fontSize: 24, fontWeight: '800', color: '#fff', letterSpacing: -0.3 },
  heroSub: { fontSize: 13, color: 'rgba(255,255,255,0.65)', marginTop: 4 },
  heroAddBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,255,255,0.2)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 14 },
  heroAddTxt: { color: '#fff', fontWeight: '700', fontSize: 13 },
  center: { height: 200, justifyContent: 'center', alignItems: 'center' },
  subCard: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, marginBottom: 10, borderRadius: 18, borderWidth: 1, overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8, elevation: 1 },
  subColorBar: { width: 5, alignSelf: 'stretch' },
  subIconWrap: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginLeft: 12 },
  subInfo: { flex: 1, paddingVertical: 14, paddingHorizontal: 12 },
  subRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  subName: { fontSize: 15, fontWeight: '700' },
  subTarget: { fontSize: 12, marginTop: 3 },
  defaultBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  defaultBadgeTxt: { fontSize: 10, fontWeight: '700' },
  subActions: { flexDirection: 'row', paddingRight: 14, gap: 8 },
  actionBtn: { width: 34, height: 34, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  emptyEmployee: { flex: 1, alignItems: 'center', paddingTop: 60, paddingHorizontal: 40 },
  emptyHint: { alignItems: 'center', paddingTop: 40, paddingHorizontal: 32 },
  emptyIconBox: { width: 72, height: 72, borderRadius: 22, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontWeight: '800', marginBottom: 8 },
  emptySubTxt: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
  emptyExample: { fontSize: 12, marginTop: 8 },
  emptyAddBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 14, marginTop: 20 },
  emptyAddTxt: { color: '#fff', fontWeight: '700', fontSize: 14 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.55)' },
  modal: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingBottom: 40 },
  modalHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: 'rgba(128,128,128,0.3)', alignSelf: 'center', marginBottom: 16 },
  modalColorHeader: { borderRadius: 16, padding: 20, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 4 },
  modalColorHeaderTxt: { fontSize: 18, fontWeight: '800', color: '#fff', flex: 1 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 6, marginTop: 14 },
  inputBox: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, gap: 10 },
  input: { flex: 1, fontSize: 15 },
  colorRow: { flexDirection: 'row', gap: 10, flexWrap: 'wrap', marginTop: 6 },
  colorDot: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  colorSelected: { borderWidth: 3, borderColor: 'rgba(255,255,255,0.6)' },
  modalActions: { flexDirection: 'row', gap: 12, marginTop: 24 },
  cancelBtn: { flex: 1, paddingVertical: 14, alignItems: 'center', borderRadius: 12, borderWidth: 1.5 },
  cancelBtnTxt: { fontWeight: '700' },
  saveBtn: { flex: 1, paddingVertical: 14, alignItems: 'center', borderRadius: 12 },
  saveBtnTxt: { color: '#fff', fontWeight: '700' },
});