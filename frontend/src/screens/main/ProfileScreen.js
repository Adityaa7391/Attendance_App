import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Alert, Modal, TextInput,
  Switch, ActivityIndicator, StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { updateProfile, updatePassword } from '../../utils/api';

export default function ProfileScreen() {
  const { user, logout, updateUser } = useAuth();
  const { isDark, toggleTheme }      = useTheme();
  const insets     = useSafeAreaInsets();
  const isEmployee = user?.role === 'employee';

  const [editModal, setEditModal] = useState(false);
  const [passModal, setPassModal] = useState(false);
  const [saving,    setSaving]    = useState(false);
  const [showOld,   setShowOld]   = useState(false);
  const [showNew,   setShowNew]   = useState(false);

  const [profileForm, setProfileForm] = useState({
    name:         user?.name         || '',
    organization: user?.organization || '',
    department:   user?.department   || '',
  });
  const [passForm, setPassForm] = useState({ currentPassword: '', newPassword: '' });

  const C = {
    heroBg:      isDark ? ['#1E1B4B','#312E81','#4C1D95'] : ['#4F46E5','#7C3AED','#A855F7'],
    bg:          isDark ? '#0F0F17'  : '#F2F4F8',
    cardBg:      isDark ? '#1A1A28'  : '#FFFFFF',
    cardBorder:  isDark ? 'rgba(255,255,255,0.08)' : '#D1D5DB',
    text:        isDark ? '#E8E8F0'  : '#111827',
    sub:         isDark ? '#8888AA'  : '#6B7280',
    border:      isDark ? 'rgba(255,255,255,0.1)'  : '#D1D5DB',
    inputBg:     isDark ? '#12121E'  : '#F9FAFB',
    purple:      '#6366F1',
    purplePill:  isDark ? 'rgba(99,102,241,0.18)'  : '#EDE9FE',
    purpleTxt:   isDark ? '#A78BFA'  : '#5B21B6',
    danger:      '#EF4444',
    dangerPill:  isDark ? 'rgba(239,68,68,0.18)'   : '#FEE2E2',
    sectionTxt:  isDark ? '#6666AA'  : '#6B7280',
    themeCardBg: isDark ? ['#1E1B4B','#1A1A35'] : ['#FAFAFA','#F3F4F6'],
    themeIconBg: isDark ? 'rgba(99,102,241,0.25)' : '#FEF3C7',
    themeIcon:   isDark ? '#A78BFA' : '#F59E0B',
    themeModeLabel:  isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode',
    themeModeSub:    isDark ? 'Currently in dark mode' : 'Currently in light mode',
    themeIconName:   isDark ? 'moon' : 'sunny',
    themeTitleColor: isDark ? '#E8E8F0' : '#111827',
    themeSubColor:   isDark ? '#8888AA' : '#6B7280',
    // Disabled field styling
    disabledBg:  isDark ? '#1A1A28' : '#F3F4F6',
    disabledTxt: isDark ? '#555577' : '#9CA3AF',
  };

  const openEditModal = () => {
    setProfileForm({
      name:         user?.name         || '',
      organization: user?.organization || '',
      department:   user?.department   || '',
    });
    setEditModal(true);
  };

  const handleUpdateProfile = async () => {
    if (!profileForm.name.trim()) return Alert.alert('Error', 'Name is required');
    setSaving(true);
    try {
      const res = await updateProfile({
        name:             profileForm.name.trim(),
        // ✅ targetPercentage NOT sent from here — it's read-only in this modal
        // Target is set at registration and cannot be changed (by design)
        targetPercentage: user?.targetPercentage,
        organization:     profileForm.organization,
        department:       profileForm.department,
        darkMode:         isDark,
      });
      updateUser(res.data.user);
      setEditModal(false);
      Alert.alert('Updated!', 'Profile saved successfully.');
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || 'Failed to update');
    } finally { setSaving(false); }
  };

  const handleUpdatePassword = async () => {
    if (!passForm.currentPassword || !passForm.newPassword)
      return Alert.alert('Error', 'Please fill all fields');
    if (passForm.newPassword.length < 6)
      return Alert.alert('Error', 'Password must be at least 6 characters');
    setSaving(true);
    try {
      await updatePassword(passForm);
      setPassModal(false);
      setPassForm({ currentPassword: '', newPassword: '' });
      Alert.alert('Done!', 'Password changed successfully.');
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || 'Failed');
    } finally { setSaving(false); }
  };

  const handleLogout = () =>
    Alert.alert('Logout', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: logout },
    ]);

  const MenuItem = ({ icon, label, value, onPress, rightEl, danger, iconBg }) => (
    <TouchableOpacity style={s.menuItem} onPress={onPress} activeOpacity={0.7}>
      <View style={[s.menuIcon, { backgroundColor: iconBg || C.purplePill }]}>
        <Ionicons name={icon} size={18} color={danger ? C.danger : C.purple} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[s.menuLabel, { color: danger ? C.danger : C.text }]}>{label}</Text>
        {value ? <Text style={[s.menuValue, { color: C.sub }]}>{value}</Text> : null}
      </View>
      {rightEl !== undefined
        ? rightEl
        : <Ionicons name="chevron-forward" size={16} color={C.sub} />}
    </TouchableOpacity>
  );

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 80 }}
      >
        {/* ── Hero ── */}
        <LinearGradient colors={C.heroBg} style={[s.hero, { paddingTop: insets.top + 16 }]}>
          <View style={s.heroDeco1} />
          <View style={s.heroDeco2} />
          <View style={s.avatarWrap}>
            <View style={s.avatar}>
              <Text style={s.avatarTxt}>{user?.name?.[0]?.toUpperCase() || 'U'}</Text>
            </View>
            <Text style={s.heroName}>{user?.name}</Text>
            <Text style={s.heroEmail}>{user?.email}</Text>
            <View style={s.heroRolePill}>
              <Ionicons
                name={isEmployee ? 'briefcase-outline' : 'school-outline'}
                size={12} color="#fff"
              />
              <Text style={s.heroRoleTxt}>{isEmployee ? 'Employee' : 'Student'}</Text>
            </View>
          </View>
        </LinearGradient>

        {/* ── Stats strip ── */}
        <View style={s.statsStrip}>
          <View style={[s.statsCard, { backgroundColor: C.cardBg, borderColor: C.cardBorder }]}>
            <View style={s.statItem}>
              <Text style={[s.statNum, { color: C.purple }]}>{user?.targetPercentage || 75}%</Text>
              <Text style={[s.statLbl, { color: C.sub }]}>Target</Text>
            </View>
            <View style={[s.statDivider, { backgroundColor: C.border }]} />
            <View style={s.statItem}>
              <Ionicons
                name={isEmployee ? 'briefcase-outline' : 'school-outline'}
                size={20} color={C.purple}
              />
              <Text style={[s.statLbl, { color: C.sub, marginTop: 4 }]}>
                {isEmployee ? 'Employee' : 'Student'}
              </Text>
            </View>
            {isEmployee && user?.organization && (
              <>
                <View style={[s.statDivider, { backgroundColor: C.border }]} />
                <View style={s.statItem}>
                  <Text style={[s.statNum, { color: C.purple, fontSize: 13 }]} numberOfLines={1}>
                    {user.organization}
                  </Text>
                  <Text style={[s.statLbl, { color: C.sub }]}>{user.department || 'Dept'}</Text>
                </View>
              </>
            )}
          </View>
        </View>

        {/* ── Dark mode toggle ── */}
        <View style={[s.themeCard, { borderColor: C.cardBorder }]}>
          <LinearGradient colors={C.themeCardBg} style={s.themeGrad}>
            <View style={s.themeLeft}>
              <View style={[s.themeIconWrap, { backgroundColor: C.themeIconBg }]}>
                <Ionicons name={C.themeIconName} size={22} color={C.themeIcon} />
              </View>
              <View>
                <Text style={[s.themeTitle, { color: C.themeTitleColor }]}>
                  {C.themeModeLabel}
                </Text>
                <Text style={[s.themeSub, { color: C.themeSubColor }]}>
                  {C.themeModeSub}
                </Text>
              </View>
            </View>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: '#D1D5DB', true: '#6366F1' }}
              thumbColor={isDark ? '#A78BFA' : '#fff'}
              ios_backgroundColor="#D1D5DB"
            />
          </LinearGradient>
        </View>

        {/* ── Account ── */}
        <Text style={[s.section, { color: C.sectionTxt }]}>ACCOUNT</Text>
        <View style={[s.menuCard, { backgroundColor: C.cardBg, borderColor: C.cardBorder }]}>
          <MenuItem
            icon="person-outline" label="Edit Profile"
            value="Update name & details"
            onPress={openEditModal}
          />
          <View style={[s.divider, { backgroundColor: C.border }]} />
          <MenuItem
            icon="lock-closed-outline" label="Change Password"
            value="Update your password"
            onPress={() => setPassModal(true)}
          />
        </View>

        {/* ── Employee info ── */}
        {isEmployee && (
          <>
            <Text style={[s.section, { color: C.sectionTxt }]}>WORK INFO</Text>
            <View style={[s.menuCard, { backgroundColor: C.cardBg, borderColor: C.cardBorder }]}>
              <MenuItem icon="business-outline" label="Organization"
                value={user?.organization || 'Not set'} onPress={openEditModal} />
              <View style={[s.divider, { backgroundColor: C.border }]} />
              <MenuItem icon="people-outline" label="Department"
                value={user?.department || 'Not set'} onPress={openEditModal} />
            </View>
          </>
        )}

        {/* ── Logout ── */}
        <Text style={[s.section, { color: C.sectionTxt }]}>ACCOUNT ACTIONS</Text>
        <View style={[s.menuCard, { backgroundColor: C.cardBg, borderColor: C.cardBorder }]}>
          <MenuItem
            icon="log-out-outline" label="Logout" danger
            iconBg={C.dangerPill} onPress={handleLogout} rightEl={null}
          />
        </View>

        <Text style={[s.version, { color: C.sub }]}>AttendX v1.0.0</Text>
      </ScrollView>

      {/* ── Edit Profile Modal ── */}
      <Modal visible={editModal} transparent animationType="slide" onRequestClose={() => setEditModal(false)}>
        <View style={s.overlay}>
          <View style={[s.modal, { backgroundColor: C.cardBg }]}>
            <View style={s.handle} />
            <Text style={[s.modalTitle, { color: C.text }]}>Edit Profile</Text>

            {/* Name — editable */}
            <Text style={[s.label, { color: C.sub }]}>Full Name</Text>
            <View style={[s.inputBox, { backgroundColor: C.inputBg, borderColor: C.border }]}>
              <Ionicons name="person-outline" size={18} color={C.sub} />
              <TextInput
                style={[s.input, { color: C.text }]}
                value={profileForm.name}
                onChangeText={v => setProfileForm(p => ({ ...p, name: v }))}
                placeholderTextColor={C.sub} placeholder="Your name"
              />
            </View>

            {/* Attendance target — READ ONLY, disabled */}
            <Text style={[s.label, { color: C.sub }]}>Attendance Target</Text>
            <View style={[s.inputBox, {
              backgroundColor: C.disabledBg,
              borderColor: C.border,
              opacity: 0.7,
            }]}>
              <Ionicons name="trophy-outline" size={18} color={C.disabledTxt} />
              <Text style={[s.input, { color: C.disabledTxt }]}>
                {user?.targetPercentage || 75}%
              </Text>
              <View style={[s.lockedBadge, { backgroundColor: C.purplePill }]}>
                <Ionicons name="lock-closed" size={11} color={C.purpleTxt} />
                <Text style={[s.lockedTxt, { color: C.purpleTxt }]}>Fixed</Text>
              </View>
            </View>
            <Text style={[s.hint, { color: C.sub }]}>
              🔒 Target was set at registration and cannot be changed here.
            </Text>

            {/* Employee fields */}
            {isEmployee && (
              <>
                <Text style={[s.label, { color: C.sub }]}>Organization</Text>
                <View style={[s.inputBox, { backgroundColor: C.inputBg, borderColor: C.border }]}>
                  <Ionicons name="business-outline" size={18} color={C.sub} />
                  <TextInput
                    style={[s.input, { color: C.text }]}
                    value={profileForm.organization}
                    onChangeText={v => setProfileForm(p => ({ ...p, organization: v }))}
                    placeholderTextColor={C.sub} placeholder="Company name"
                  />
                </View>
                <Text style={[s.label, { color: C.sub }]}>Department</Text>
                <View style={[s.inputBox, { backgroundColor: C.inputBg, borderColor: C.border }]}>
                  <Ionicons name="people-outline" size={18} color={C.sub} />
                  <TextInput
                    style={[s.input, { color: C.text }]}
                    value={profileForm.department}
                    onChangeText={v => setProfileForm(p => ({ ...p, department: v }))}
                    placeholderTextColor={C.sub} placeholder="Department"
                  />
                </View>
              </>
            )}

            <View style={s.actions}>
              <TouchableOpacity
                style={[s.cancelBtn, { borderColor: C.border }]}
                onPress={() => setEditModal(false)}
              >
                <Text style={[s.cancelTxt, { color: C.text }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[s.saveBtn, { backgroundColor: C.purple }]}
                onPress={handleUpdateProfile} disabled={saving}
              >
                {saving
                  ? <ActivityIndicator size="small" color="#fff" />
                  : <Text style={s.saveTxt}>Save Changes</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ── Change Password Modal ── */}
      <Modal visible={passModal} transparent animationType="slide" onRequestClose={() => setPassModal(false)}>
        <View style={s.overlay}>
          <View style={[s.modal, { backgroundColor: C.cardBg }]}>
            <View style={s.handle} />
            <Text style={[s.modalTitle, { color: C.text }]}>Change Password</Text>

            <Text style={[s.label, { color: C.sub }]}>Current Password</Text>
            <View style={[s.inputBox, { backgroundColor: C.inputBg, borderColor: C.border }]}>
              <Ionicons name="lock-closed-outline" size={18} color={C.sub} />
              <TextInput
                style={[s.input, { color: C.text }]}
                value={passForm.currentPassword}
                onChangeText={v => setPassForm(p => ({ ...p, currentPassword: v }))}
                secureTextEntry={!showOld}
                placeholderTextColor={C.sub} placeholder="Current password"
              />
              <TouchableOpacity onPress={() => setShowOld(!showOld)}>
                <Ionicons name={showOld ? 'eye-off-outline' : 'eye-outline'} size={18} color={C.sub} />
              </TouchableOpacity>
            </View>

            <Text style={[s.label, { color: C.sub }]}>New Password</Text>
            <View style={[s.inputBox, { backgroundColor: C.inputBg, borderColor: C.border }]}>
              <Ionicons name="lock-open-outline" size={18} color={C.sub} />
              <TextInput
                style={[s.input, { color: C.text }]}
                value={passForm.newPassword}
                onChangeText={v => setPassForm(p => ({ ...p, newPassword: v }))}
                secureTextEntry={!showNew}
                placeholderTextColor={C.sub} placeholder="New password (min 6)"
              />
              <TouchableOpacity onPress={() => setShowNew(!showNew)}>
                <Ionicons name={showNew ? 'eye-off-outline' : 'eye-outline'} size={18} color={C.sub} />
              </TouchableOpacity>
            </View>

            <View style={s.actions}>
              <TouchableOpacity
                style={[s.cancelBtn, { borderColor: C.border }]}
                onPress={() => setPassModal(false)}
              >
                <Text style={[s.cancelTxt, { color: C.text }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[s.saveBtn, { backgroundColor: C.purple }]}
                onPress={handleUpdatePassword} disabled={saving}
              >
                {saving
                  ? <ActivityIndicator size="small" color="#fff" />
                  : <Text style={s.saveTxt}>Update</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  hero:         { paddingHorizontal: 22, paddingBottom: 40, position: 'relative', overflow: 'hidden' },
  heroDeco1:    { position: 'absolute', width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(255,255,255,0.07)', top: -60, right: -60 },
  heroDeco2:    { position: 'absolute', width: 120, height: 120, borderRadius: 60,  backgroundColor: 'rgba(255,255,255,0.05)', bottom: -20, left: 20 },
  avatarWrap:   { alignItems: 'center' },
  avatar:       { width: 84, height: 84, borderRadius: 42, backgroundColor: 'rgba(255,255,255,0.25)', justifyContent: 'center', alignItems: 'center', marginBottom: 12, borderWidth: 3, borderColor: 'rgba(255,255,255,0.4)' },
  avatarTxt:    { fontSize: 34, fontWeight: '800', color: '#fff' },
  heroName:     { fontSize: 22, fontWeight: '800', color: '#fff', letterSpacing: -0.3 },
  heroEmail:    { fontSize: 13, color: 'rgba(255,255,255,0.65)', marginTop: 4 },
  heroRolePill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,255,255,0.15)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, marginTop: 10 },
  heroRoleTxt:  { fontSize: 11, fontWeight: '700', color: '#fff' },

  statsStrip:  { paddingHorizontal: 16, marginTop: -20, marginBottom: 10, zIndex: 10 },
  statsCard:   { flexDirection: 'row', borderRadius: 18, padding: 16, borderWidth: 1.5, shadowColor: '#4F46E5', shadowOpacity: 0.1, shadowRadius: 16, shadowOffset: { width: 0, height: 4 }, elevation: 6 },
  statItem:    { flex: 1, alignItems: 'center' },
  statNum:     { fontSize: 16, fontWeight: '800' },
  statLbl:     { fontSize: 11, marginTop: 3, textAlign: 'center' },
  statDivider: { width: 1, marginHorizontal: 8 },

  themeCard:     { marginHorizontal: 16, marginTop: 4, marginBottom: 4, borderRadius: 18, borderWidth: 1.5, overflow: 'hidden' },
  themeGrad:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 },
  themeLeft:     { flexDirection: 'row', alignItems: 'center', gap: 14, flex: 1 },
  themeIconWrap: { width: 44, height: 44, borderRadius: 13, justifyContent: 'center', alignItems: 'center' },
  themeTitle:    { fontSize: 15, fontWeight: '700' },
  themeSub:      { fontSize: 12, marginTop: 2 },

  section:   { fontSize: 11, fontWeight: '700', letterSpacing: 0.8, paddingHorizontal: 20, marginTop: 16, marginBottom: 8 },
  menuCard:  { marginHorizontal: 16, borderRadius: 18, borderWidth: 1.5, overflow: 'hidden' },
  menuItem:  { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  menuIcon:  { width: 38, height: 38, borderRadius: 11, justifyContent: 'center', alignItems: 'center' },
  menuLabel: { fontSize: 15, fontWeight: '600' },
  menuValue: { fontSize: 12, marginTop: 2 },
  divider:   { height: 1, marginLeft: 64 },
  version:   { textAlign: 'center', fontSize: 12, paddingVertical: 24 },

  overlay:    { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.55)' },
  modal:      { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingBottom: 44 },
  handle:     { width: 40, height: 4, borderRadius: 2, backgroundColor: 'rgba(128,128,128,0.35)', alignSelf: 'center', marginBottom: 18 },
  modalTitle: { fontSize: 20, fontWeight: '800', marginBottom: 4 },
  label:      { fontSize: 13, fontWeight: '600', marginBottom: 6, marginTop: 14 },
  inputBox:   { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13, gap: 10 },
  input:      { flex: 1, fontSize: 15 },
  hint:       { fontSize: 12, marginTop: 6, lineHeight: 17 },

  lockedBadge: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 7, paddingVertical: 3, borderRadius: 8 },
  lockedTxt:   { fontSize: 10, fontWeight: '700' },

  actions:   { flexDirection: 'row', gap: 12, marginTop: 24 },
  cancelBtn: { flex: 1, paddingVertical: 14, alignItems: 'center', borderRadius: 12, borderWidth: 1.5 },
  cancelTxt: { fontWeight: '700' },
  saveBtn:   { flex: 1, paddingVertical: 14, alignItems: 'center', borderRadius: 12 },
  saveTxt:   { color: '#fff', fontWeight: '700' },
});