// ─── LoginScreen.js ─────────────────────────────────────────────────────────
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, ActivityIndicator, StatusBar
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

export function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const isLight = theme.mode !== 'dark';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
  };

  const handleLogin = async () => {
    if (!email || !password) return Alert.alert('Error', 'Please fill all fields');
    setLoading(true);
    try { await login(email.trim(), password); }
    catch (e) { Alert.alert('Login Failed', e.response?.data?.message || 'Something went wrong'); }
    finally { setLoading(false); }
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        {/* Top brand hero */}
        <LinearGradient colors={C.heroBg} style={[loginStyles.hero, { paddingTop: insets.top + 32 }]}>
          <View style={loginStyles.heroDeco1} />
          <View style={loginStyles.heroDeco2} />
          <View style={loginStyles.logoWrap}>
            <View style={loginStyles.logoBox}>
              <Ionicons name="calendar-sharp" size={36} color="#fff" />
            </View>
            <Text style={loginStyles.brandName}>AttendX</Text>
            <Text style={loginStyles.brandTagline}>Track. Analyze. Excel.</Text>
          </View>
        </LinearGradient>

        {/* Form card */}
        <View style={[loginStyles.formCard, { backgroundColor: C.cardBg, borderColor: C.cardBorder, marginTop: -24 }]}>
          <Text style={[loginStyles.formTitle, { color: C.text }]}>Welcome back 👋</Text>
          <Text style={[loginStyles.formSub, { color: C.sub }]}>Sign in to continue</Text>

          <Text style={[loginStyles.label, { color: C.sub }]}>Email Address</Text>
          <View style={[loginStyles.inputBox, { backgroundColor: C.inputBg, borderColor: C.border }]}>
            <Ionicons name="mail-outline" size={18} color={C.sub} />
            <TextInput style={[loginStyles.input, { color: C.text }]} placeholder="Enter your email"
              placeholderTextColor={C.sub} value={email} onChangeText={setEmail}
              autoCapitalize="none" keyboardType="email-address" />
          </View>

          <Text style={[loginStyles.label, { color: C.sub }]}>Password</Text>
          <View style={[loginStyles.inputBox, { backgroundColor: C.inputBg, borderColor: C.border }]}>
            <Ionicons name="lock-closed-outline" size={18} color={C.sub} />
            <TextInput style={[loginStyles.input, { color: C.text }]} placeholder="Enter your password"
              placeholderTextColor={C.sub} value={password} onChangeText={setPassword} secureTextEntry={!showPass} />
            <TouchableOpacity onPress={() => setShowPass(!showPass)}>
              <Ionicons name={showPass ? 'eye-off-outline' : 'eye-outline'} size={18} color={C.sub} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')} style={{ alignSelf: 'flex-end', marginTop: 8 }}>
            <Text style={{ color: C.purple, fontSize: 13, fontWeight: '600' }}>Forgot Password?</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[loginStyles.btn, { backgroundColor: C.purple, marginTop: 24 }]} onPress={handleLogin} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={loginStyles.btnTxt}>Sign In</Text>}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('Register')} style={{ marginTop: 20 }}>
            <Text style={{ textAlign: 'center', color: C.sub, fontSize: 14 }}>
              Don't have an account?{'  '}
              <Text style={{ color: C.purple, fontWeight: '700' }}>Create Account</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const loginStyles = StyleSheet.create({
  hero: { paddingHorizontal: 22, paddingBottom: 60, position: 'relative', overflow: 'hidden' },
  heroDeco1: { position: 'absolute', width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(255,255,255,0.07)', top: -60, right: -60 },
  heroDeco2: { position: 'absolute', width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(255,255,255,0.05)', bottom: -20, left: 10 },
  logoWrap: { alignItems: 'center' },
  logoBox: { width: 80, height: 80, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginBottom: 14, borderWidth: 2, borderColor: 'rgba(255,255,255,0.3)' },
  brandName: { fontSize: 34, fontWeight: '800', color: '#fff', letterSpacing: -1 },
  brandTagline: { fontSize: 13, color: 'rgba(255,255,255,0.65)', marginTop: 4 },
  formCard: { marginHorizontal: 16, borderRadius: 24, borderWidth: 1, padding: 24, paddingBottom: 32, shadowColor: '#4F46E5', shadowOpacity: 0.1, shadowRadius: 20, shadowOffset: { width: 0, height: 8 }, elevation: 8 },
  formTitle: { fontSize: 22, fontWeight: '800' },
  formSub: { fontSize: 14, marginTop: 4, marginBottom: 8 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 6, marginTop: 14 },
  inputBox: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13, gap: 10 },
  input: { flex: 1, fontSize: 15 },
  btn: { borderRadius: 14, paddingVertical: 15, alignItems: 'center' },
  btnTxt: { color: '#fff', fontSize: 16, fontWeight: '700' },
});

export default LoginScreen;