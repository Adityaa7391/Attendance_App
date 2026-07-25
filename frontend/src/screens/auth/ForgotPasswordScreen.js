import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, ActivityIndicator, StatusBar
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { forgotPassword } from '../../utils/api';
import { useTheme } from '../../context/ThemeContext';

export default function ForgotPasswordScreen({ navigation }) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const isLight = theme.mode !== 'dark';
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const C = {
    heroBg: isLight ? ['#4F46E5','#7C3AED','#A855F7'] : ['#1E1B4B','#312E81','#4C1D95'],
    bg: isLight ? '#F2F4F8' : '#0F0F17',
    cardBg: isLight ? '#FFFFFF' : '#1E1E2E',
    cardBorder: isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.07)',
    text: isLight ? '#1E1B4B' : '#E8E8F0',
    sub: isLight ? '#6B7280' : '#8888AA',
    inputBg: isLight ? '#F9FAFB' : '#16161F',
    border: isLight ? '#E5E7EB' : 'rgba(255,255,255,0.1)',
    purple: '#6366F1',
    purplePill: isLight ? '#EDE9FE' : 'rgba(99,102,241,0.15)',
    purpleTxt: isLight ? '#6D28D9' : '#A78BFA',
  };

  const handleReset = async () => {
    if (!email || !newPassword) return Alert.alert('Error', 'Fill all fields');
    if (newPassword.length < 6) return Alert.alert('Error', 'Password must be at least 6 characters');
    setLoading(true);
    try {
      await forgotPassword({ email: email.trim(), newPassword });
      Alert.alert('Password Reset!', 'Your password has been reset successfully.', [
        { text: 'Sign In', onPress: () => navigation.navigate('Login') },
      ]);
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || 'Something went wrong');
    } finally { setLoading(false); }
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">

        <LinearGradient colors={C.heroBg} style={[s.hero, { paddingTop: insets.top + 16 }]}>
          <View style={s.heroDeco1} />
          <View style={s.heroDeco2} />
          <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
            <Ionicons name="arrow-back" size={22} color="#fff" />
          </TouchableOpacity>
          <View style={s.heroIcon}>
            <Ionicons name="key-outline" size={36} color="#fff" />
          </View>
          <Text style={s.heroTitle}>Reset Password</Text>
          <Text style={s.heroSub}>Enter your email and set a new password</Text>
        </LinearGradient>

        <View style={[s.formCard, { backgroundColor: C.cardBg, borderColor: C.cardBorder }]}>
          <Text style={[s.label, { color: C.sub }]}>Registered Email</Text>
          <View style={[s.inputBox, { backgroundColor: C.inputBg, borderColor: C.border }]}>
            <Ionicons name="mail-outline" size={18} color={C.sub} />
            <TextInput style={[s.input, { color: C.text }]} placeholder="Enter your email" placeholderTextColor={C.sub}
              value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
          </View>

          <Text style={[s.label, { color: C.sub }]}>New Password</Text>
          <View style={[s.inputBox, { backgroundColor: C.inputBg, borderColor: C.border }]}>
            <Ionicons name="lock-closed-outline" size={18} color={C.sub} />
            <TextInput style={[s.input, { color: C.text }]} placeholder="New password (min 6 chars)" placeholderTextColor={C.sub}
              value={newPassword} onChangeText={setNewPassword} secureTextEntry={!showPass} />
            <TouchableOpacity onPress={() => setShowPass(!showPass)}>
              <Ionicons name={showPass ? 'eye-off-outline' : 'eye-outline'} size={18} color={C.sub} />
            </TouchableOpacity>
          </View>

          <View style={[s.hintBox, { backgroundColor: C.purplePill }]}>
            <Ionicons name="shield-checkmark-outline" size={16} color={C.purpleTxt} />
            <Text style={[s.hintTxt, { color: C.purpleTxt }]}>Make sure to use a strong password you haven't used before</Text>
          </View>

          <TouchableOpacity style={[s.btn, { backgroundColor: C.purple, marginTop: 24 }]} onPress={handleReset} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={s.btnTxt}>Reset Password</Text>
                <Ionicons name="checkmark" size={18} color="#fff" />
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginTop: 16 }}>
            <Text style={{ textAlign: 'center', color: C.sub, fontSize: 14 }}>
              Remembered it?{'  '}
              <Text style={{ color: C.purple, fontWeight: '700' }}>Back to Login</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  hero: { paddingHorizontal: 22, paddingBottom: 40, position: 'relative', overflow: 'hidden' },
  heroDeco1: { position: 'absolute', width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(255,255,255,0.07)', top: -60, right: -60 },
  heroDeco2: { position: 'absolute', width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(255,255,255,0.05)', bottom: -10, left: 10 },
  backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  heroIcon: { width: 76, height: 76, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginBottom: 14, borderWidth: 2, borderColor: 'rgba(255,255,255,0.3)' },
  heroTitle: { fontSize: 26, fontWeight: '800', color: '#fff', letterSpacing: -0.3 },
  heroSub: { fontSize: 13, color: 'rgba(255,255,255,0.65)', marginTop: 6 },
  formCard: { margin: 16, marginTop: -24, borderRadius: 24, borderWidth: 1, padding: 24, paddingBottom: 32, shadowColor: '#4F46E5', shadowOpacity: 0.1, shadowRadius: 20, shadowOffset: { width: 0, height: 8 }, elevation: 8 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 6, marginTop: 14 },
  inputBox: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13, gap: 10 },
  input: { flex: 1, fontSize: 15 },
  hintBox: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 12, marginTop: 12 },
  hintTxt: { fontSize: 12, fontWeight: '600', flex: 1, lineHeight: 17 },
  btn: { borderRadius: 14, paddingVertical: 15, alignItems: 'center' },
  btnTxt: { color: '#fff', fontSize: 16, fontWeight: '700' },
});