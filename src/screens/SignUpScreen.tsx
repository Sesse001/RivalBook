import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, TextInput, Alert, Platform, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Colors } from '../theme/colors';
import { signUpWithEmail } from '../services/authService';

const getPasswordStrength = (password: string): { level: number; label: string; color: string } => {
  let score = 0;
  if (password.length >= 6) score++;
  if (password.length >= 10) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  if (score <= 1) return { level: 1, label: 'Weak', color: '#FF2D55' };
  if (score <= 2) return { level: 2, label: 'Fair', color: '#FFD700' };
  if (score <= 3) return { level: 3, label: 'Good', color: '#1E88E5' };
  return { level: 4, label: 'Strong', color: '#4CAF50' };
};

export default function SignUpScreen() {
  const navigation = useNavigation<any>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const strength = getPasswordStrength(password);

  const handleSignUp = async () => {
    if (!email.trim() || !password.trim() || !username.trim()) {
      Alert.alert('Missing fields', 'Please fill in all fields.');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Passwords don\'t match', 'Please make sure both passwords match.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Password too short', 'Password must be at least 6 characters.');
      return;
    }
    if (username.trim().length < 3) {
      Alert.alert('Username too short', 'Username must be at least 3 characters.');
      return;
    }

    setLoading(true);
    try {
      const user = await signUpWithEmail(email.trim(), password);
      console.log('SIGNUP SUCCESS:', user.uid);

      // Try parent navigator first, fallback to direct navigation
      const parent = navigation.getParent();
      if (parent) {
        parent.reset({ index: 0, routes: [{ name: 'ProfileSetup', params: { username: username.trim() } }] });
      } else {
        navigation.reset({ index: 0, routes: [{ name: 'ProfileSetup', params: { username: username.trim() } }] });
      }
    } catch (error: any) {
      console.log('SIGNUP ERROR:', error.code, error.message);
      if (error.code === 'auth/email-already-in-use') {
        Alert.alert('Email already in use', 'This email is already registered. Try logging in instead.');
      } else if (error.code === 'auth/invalid-email') {
        Alert.alert('Invalid Email', 'Please enter a valid email address.');
      } else if (error.code === 'auth/weak-password') {
        Alert.alert('Weak Password', 'Please choose a stronger password.');
      } else {
        Alert.alert('Sign Up Failed', error.message || 'Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.navigate('Login')}>
        <Ionicons name="arrow-back" size={24} color={Colors.text.primary} />
      </TouchableOpacity>

      <View style={styles.content}>
        <Text style={styles.title}>Create Account</Text>
        <Text style={styles.subtitle}>Join the conversation</Text>

        <TextInput style={styles.input} placeholder="Username" placeholderTextColor={Colors.text.tertiary} autoCapitalize="none" value={username} onChangeText={setUsername} />
        <TextInput style={styles.input} placeholder="Email" placeholderTextColor={Colors.text.tertiary} keyboardType="email-address" autoCapitalize="none" value={email} onChangeText={setEmail} />

        <View style={styles.passwordContainer}>
          <TextInput style={styles.passwordInput} placeholder="Password" placeholderTextColor={Colors.text.tertiary} secureTextEntry={!showPassword} value={password} onChangeText={setPassword} />
          <TouchableOpacity style={styles.eyeBtn} onPress={() => setShowPassword(!showPassword)}>
            <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color={Colors.text.tertiary} />
          </TouchableOpacity>
        </View>

        <View style={styles.passwordContainer}>
          <TextInput style={styles.passwordInput} placeholder="Confirm Password" placeholderTextColor={Colors.text.tertiary} secureTextEntry={!showConfirmPassword} value={confirmPassword} onChangeText={setConfirmPassword} />
          <TouchableOpacity style={styles.eyeBtn} onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
            <Ionicons name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color={Colors.text.tertiary} />
          </TouchableOpacity>
        </View>

        {password.length > 0 && (
          <View style={styles.strengthRow}>
            <View style={styles.strengthPills}>
              {[1, 2, 3, 4].map(level => (
                <View key={level} style={[styles.strengthPill, { backgroundColor: level <= strength.level ? strength.color : Colors.border }]} />
              ))}
            </View>
            <Text style={[styles.strengthLabel, { color: strength.color }]}>{strength.label}</Text>
          </View>
        )}

        <TouchableOpacity style={[styles.button, loading && styles.buttonDisabled]} onPress={handleSignUp} disabled={loading}>
          {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.buttonText}>Sign Up</Text>}
        </TouchableOpacity>

        <View style={styles.dividerRow}>
          <View style={styles.divider} /><Text style={styles.dividerText}>or</Text><View style={styles.divider} />
        </View>

        <TouchableOpacity style={styles.googleBtn} onPress={() => Alert.alert('Coming Soon', 'Google Sign-In will be available soon!')}>
          <Ionicons name="logo-google" size={20} color="#FFF" />
          <Text style={styles.googleText}>Continue with Google</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.googleBtn, { marginTop: 10 }]} onPress={() => Alert.alert('Coming Soon', 'Apple Sign-In will be available soon!')}>
          <Ionicons name="logo-apple" size={20} color="#FFF" />
          <Text style={styles.googleText}>Continue with Apple</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.loginLink} onPress={() => navigation.navigate('Login')}>
        <Text style={styles.loginText}>Already have an account? <Text style={{ color: Colors.primary }}>Log in</Text></Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  backBtn: { padding: 16 },
  content: { flex: 1, paddingHorizontal: 24, justifyContent: 'center' },
  title: { color: Colors.text.primary, fontSize: 28, fontWeight: '700', marginBottom: 8 },
  subtitle: { color: Colors.text.secondary, fontSize: 15, marginBottom: 32 },
  input: { backgroundColor: Colors.card, borderRadius: 14, paddingHorizontal: 16, paddingVertical: Platform.OS === 'ios' ? 14 : 12, color: Colors.text.primary, fontSize: 15, marginBottom: 12, borderWidth: 0.5, borderColor: Colors.border },
  passwordContainer: { backgroundColor: Colors.card, borderRadius: 14, paddingHorizontal: 16, marginBottom: 12, borderWidth: 0.5, borderColor: Colors.border, flexDirection: 'row', alignItems: 'center' },
  passwordInput: { flex: 1, color: Colors.text.primary, fontSize: 15, paddingVertical: Platform.OS === 'ios' ? 14 : 12 },
  eyeBtn: { padding: 8 },
  button: { backgroundColor: Colors.primary, borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 8, ...Colors.glow.subtle },
  buttonDisabled: { opacity: 0.7 },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  dividerRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 24, gap: 12 },
  divider: { flex: 1, height: 0.5, backgroundColor: Colors.border },
  dividerText: { color: Colors.text.tertiary, fontSize: 13 },
  googleBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.card, borderRadius: 14, paddingVertical: 14, gap: 10, borderWidth: 0.5, borderColor: Colors.border },
  googleText: { color: Colors.text.primary, fontSize: 15, fontWeight: '500' },
  loginLink: { alignItems: 'center', paddingVertical: 20 },
  loginText: { color: Colors.text.tertiary, fontSize: 14 },
  strengthRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16, paddingHorizontal: 4 },
  strengthPills: { flexDirection: 'row', gap: 6, flex: 1 },
  strengthPill: { flex: 1, height: 4, borderRadius: 2 },
  strengthLabel: { fontSize: 12, fontWeight: '600', width: 50, textAlign: 'right' },
});