import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, ActivityIndicator, StatusBar
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const isLight = theme.mode !== 'dark';
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const [form, setForm] = useState({
    name: '', email: '', password: '',
    role: '', targetPercentage: '75',
    organization: '', department: '',
  });
  const update = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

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

  const handleNext = () => {
    if (step === 1) {
      if (!form.name || !form.email || !form.password) return Alert.alert('Error', 'Fill all fields');
      if (form.password.length < 6) return Alert.alert('Error', 'Password must be at least 6 characters');
    }
    if (step === 2 && !form.role) return Alert.alert('Error', 'Please select your role');
    setStep(s => s + 1);
  };

  const handleRegister = async () => {
    setLoading(true);
    try { await register({ ...form, targetPercentage: Number(form.targetPercentage) || 75 }); }
    catch (e) { Alert.alert('Registration Failed', e.response?.data?.message || 'Something went wrong'); }
    finally { setLoading(false); }
  };

  const stepTitles = ['Basic Info', 'Who are you?', form.role === 'employee' ? 'Work Details' : 'Study Details'];
  const stepIcons = ['person-outline', 'help-circle-outline', 'settings-outline'];

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">

        {/* Hero with progress */}
        <LinearGradient colors={C.heroBg} style={[s.hero, { paddingTop: insets.top + 16 }]}>
          <View style={s.heroDeco1} />
          <View style={s.heroDeco2} />

          {/* Back button */}
          <TouchableOpacity onPress={() => step > 1 ? setStep(st => st - 1) : navigation.goBack()} style={s.backBtn}>
            <Ionicons name="arrow-back" size={22} color="#fff" />
          </TouchableOpacity>

          <Text style={s.heroTitle}>Create Account</Text>

          {/* Step indicators */}
          <View style={s.stepRow}>
            {[1, 2, 3].map(n => (
              <React.Fragment key={n}>
                <View style={[s.stepDot, n <= step && s.stepDotActive]}>
                  {n < step
                    ? <Ionicons name="checkmark" size={14} color="#fff" />
                    : <Text style={[s.stepDotTxt, n === step && { color: '#4F46E5' }]}>{n}</Text>}
                </View>
                {n < 3 && <View style={[s.stepLine, n < step && s.stepLineActive]} />}
              </React.Fragment>
            ))}
          </View>
          <Text style={s.stepLabel}>{stepTitles[step - 1]}</Text>
        </LinearGradient>

        {/* Form card */}
        <View style={[s.formCard, { backgroundColor: C.cardBg, borderColor: C.cardBorder }]}>

          {/* Step 1: Basic Info */}
          {step === 1 && (
            <View>
              <Text style={[s.label, { color: C.sub }]}>Full Name</Text>
              <View style={[s.inputBox, { backgroundColor: C.inputBg, borderColor: C.border }]}>
                <Ionicons name="person-outline" size={18} color={C.sub} />
                <TextInput style={[s.input, { color: C.text }]} placeholder="Your full name" placeholderTextColor={C.sub}
                  value={form.name} onChangeText={v => update('name', v)} />
              </View>

              <Text style={[s.label, { color: C.sub }]}>Email Address</Text>
              <View style={[s.inputBox, { backgroundColor: C.inputBg, borderColor: C.border }]}>
                <Ionicons name="mail-outline" size={18} color={C.sub} />
                <TextInput style={[s.input, { color: C.text }]} placeholder="Email address" placeholderTextColor={C.sub}
                  value={form.email} onChangeText={v => update('email', v)} keyboardType="email-address" autoCapitalize="none" />
              </View>

              <Text style={[s.label, { color: C.sub }]}>Password</Text>
              <View style={[s.inputBox, { backgroundColor: C.inputBg, borderColor: C.border }]}>
                <Ionicons name="lock-closed-outline" size={18} color={C.sub} />
                <TextInput style={[s.input, { color: C.text }]} placeholder="Minimum 6 characters" placeholderTextColor={C.sub}
                  value={form.password} onChangeText={v => update('password', v)} secureTextEntry={!showPass} />
                <TouchableOpacity onPress={() => setShowPass(!showPass)}>
                  <Ionicons name={showPass ? 'eye-off-outline' : 'eye-outline'} size={18} color={C.sub} />
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Step 2: Role selection */}
          {step === 2 && (
            <View style={{ gap: 14 }}>
              {[
                { key: 'student', icon: 'school-outline', title: 'Student', desc: 'Track college or school attendance by subjects', gradient: ['#4F46E5','#7C3AED'] },
                { key: 'employee', icon: 'briefcase-outline', title: 'Employee', desc: 'Track office attendance and work days', gradient: ['#10B981','#059669'] },
              ].map(({ key, icon, title, desc, gradient }) => {
                const isSelected = form.role === key;
                return (
                  <TouchableOpacity key={key} onPress={() => update('role', key)} activeOpacity={0.85}>
                    {isSelected ? (
                      <LinearGradient colors={gradient} style={s.roleCardActive}>
                        <View style={s.roleIconBoxActive}>
                          <Ionicons name={icon} size={28} color="#fff" />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={s.roleTitleActive}>{title}</Text>
                          <Text style={s.roleDescActive}>{desc}</Text>
                        </View>
                        <Ionicons name="checkmark-circle" size={24} color="rgba(255,255,255,0.8)" />
                      </LinearGradient>
                    ) : (
                      <View style={[s.roleCard, { backgroundColor: C.cardBg, borderColor: C.border }]}>
                        <View style={[s.roleIconBox, { backgroundColor: C.purplePill }]}>
                          <Ionicons name={icon} size={26} color={C.purpleTxt} />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={[s.roleTitle, { color: C.text }]}>{title}</Text>
                          <Text style={[s.roleDesc, { color: C.sub }]}>{desc}</Text>
                        </View>
                        <View style={[s.roleCircle, { borderColor: C.border }]} />
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {/* Step 3: Details */}
          {step === 3 && (
            <View>
              {form.role === 'student' ? (
                <>
                  <Text style={[s.label, { color: C.sub }]}>Attendance Target (%)</Text>
                  <View style={[s.inputBox, { backgroundColor: C.inputBg, borderColor: C.border }]}>
                    <Ionicons name="trophy-outline" size={18} color={C.sub} />
                    <TextInput style={[s.input, { color: C.text }]} placeholder="e.g. 75" placeholderTextColor={C.sub}
                      value={form.targetPercentage} onChangeText={v => update('targetPercentage', v)} keyboardType="numeric" />
                  </View>
                  <View style={[s.hintBox, { backgroundColor: C.purplePill }]}>
                    <Ionicons name="information-circle-outline" size={16} color={C.purpleTxt} />
                    <Text style={[s.hintTxt, { color: C.purpleTxt }]}>Most universities require a minimum of 75%</Text>
                  </View>
                </>
              ) : (
                <>
                  <Text style={[s.label, { color: C.sub }]}>Organization Name</Text>
                  <View style={[s.inputBox, { backgroundColor: C.inputBg, borderColor: C.border }]}>
                    <Ionicons name="business-outline" size={18} color={C.sub} />
                    <TextInput style={[s.input, { color: C.text }]} placeholder="Your company name" placeholderTextColor={C.sub}
                      value={form.organization} onChangeText={v => update('organization', v)} />
                  </View>

                  <Text style={[s.label, { color: C.sub }]}>Department</Text>
                  <View style={[s.inputBox, { backgroundColor: C.inputBg, borderColor: C.border }]}>
                    <Ionicons name="people-outline" size={18} color={C.sub} />
                    <TextInput style={[s.input, { color: C.text }]} placeholder="e.g. Engineering, HR" placeholderTextColor={C.sub}
                      value={form.department} onChangeText={v => update('department', v)} />
                  </View>

                  <Text style={[s.label, { color: C.sub }]}>Attendance Target (%)</Text>
                  <View style={[s.inputBox, { backgroundColor: C.inputBg, borderColor: C.border }]}>
                    <Ionicons name="trophy-outline" size={18} color={C.sub} />
                    <TextInput style={[s.input, { color: C.text }]} placeholder="e.g. 90" placeholderTextColor={C.sub}
                      value={form.targetPercentage} onChangeText={v => update('targetPercentage', v)} keyboardType="numeric" />
                  </View>
                </>
              )}
            </View>
          )}

          <TouchableOpacity style={[s.btn, { backgroundColor: '#6366F1', marginTop: 28 }]}
            onPress={step < 3 ? handleNext : handleRegister} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={s.btnTxt}>{step < 3 ? 'Continue' : 'Create Account'}</Text>
                <Ionicons name={step < 3 ? 'arrow-forward' : 'checkmark'} size={18} color="#fff" />
              </View>
            )}
          </TouchableOpacity>

          {step === 1 && (
            <TouchableOpacity onPress={() => navigation.navigate('Login')} style={{ marginTop: 16 }}>
              <Text style={{ textAlign: 'center', color: C.sub, fontSize: 14 }}>
                Already have an account?{'  '}
                <Text style={{ color: '#6366F1', fontWeight: '700' }}>Sign In</Text>
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  hero: { paddingHorizontal: 22, paddingBottom: 32, position: 'relative', overflow: 'hidden' },
  heroDeco1: { position: 'absolute', width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(255,255,255,0.07)', top: -60, right: -60 },
  heroDeco2: { position: 'absolute', width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(255,255,255,0.05)', bottom: -10, left: 10 },
  backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  heroTitle: { fontSize: 26, fontWeight: '800', color: '#fff', marginBottom: 16 },
  stepRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  stepDot: { width: 30, height: 30, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: 'rgba(255,255,255,0.3)' },
  stepDotActive: { backgroundColor: '#fff', borderColor: '#fff' },
  stepDotTxt: { fontSize: 12, fontWeight: '800', color: 'rgba(255,255,255,0.7)' },
  stepLine: { flex: 1, height: 2, backgroundColor: 'rgba(255,255,255,0.2)', marginHorizontal: 4 },
  stepLineActive: { backgroundColor: '#fff' },
  stepLabel: { fontSize: 15, color: 'rgba(255,255,255,0.8)', fontWeight: '600' },
  formCard: { margin: 16, marginTop: -20, borderRadius: 24, borderWidth: 1, padding: 24, paddingBottom: 32, shadowColor: '#4F46E5', shadowOpacity: 0.1, shadowRadius: 20, shadowOffset: { width: 0, height: 8 }, elevation: 8 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 6, marginTop: 14 },
  inputBox: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13, gap: 10 },
  input: { flex: 1, fontSize: 15 },
  hintBox: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 12, marginTop: 10 },
  hintTxt: { fontSize: 12, fontWeight: '600', flex: 1 },
  roleCard: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 18, borderWidth: 1.5, gap: 14 },
  roleCardActive: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 18, gap: 14 },
  roleIconBox: { width: 52, height: 52, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  roleIconBoxActive: { width: 52, height: 52, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  roleTitle: { fontSize: 16, fontWeight: '800' },
  roleTitleActive: { fontSize: 16, fontWeight: '800', color: '#fff' },
  roleDesc: { fontSize: 12, marginTop: 3, lineHeight: 17 },
  roleDescActive: { fontSize: 12, marginTop: 3, lineHeight: 17, color: 'rgba(255,255,255,0.75)' },
  roleCircle: { width: 22, height: 22, borderRadius: 11, borderWidth: 2 },
  btn: { borderRadius: 14, paddingVertical: 15, alignItems: 'center' },
  btnTxt: { color: '#fff', fontSize: 16, fontWeight: '700' },
});