import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, TextInput, Alert, Platform, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Colors } from '../theme/colors';
import { loginWithEmail, resetPassword } from '../services/authService';

export default function LoginScreen() {
  const navigation = useNavigation<any>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Missing fields', 'Please enter your email and password.');
      return;
    }

    setLoading(true);
    try {
      const user = await loginWithEmail(email.trim(), password);
      console.log('LOGIN SUCCESS:', user.uid);

      const parent = navigation.getParent();
      if (parent) {
        parent.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
      } else {
        navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
      }
    } catch (error: any) {
      console.log('LOGIN ERROR:', error.code, error.message);
      if (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password') {
        Alert.alert('Login Failed', 'Incorrect email or password.');
      } else if (error.code === 'auth/invalid-email') {
        Alert.alert('Invalid Email', 'Please enter a valid email address.');
      } else if (error.code === 'auth/user-not-found') {
        Alert.alert('No Account Found', 'No account exists with this email. Please sign up first.');
      } else {
        Alert.alert('Login Failed', error.message || 'Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      Alert.alert('Enter Email', 'Please type your email address in the email field above, then tap "Forgot password?" again.');
      return;
    }

    setLoading(true);
    const res = await resetPassword(email.trim());
    setLoading(false);

    if (res.ok) {
      Alert.alert('Reset Link Sent 📧', `Check your inbox at ${email.trim()} for a link to reset your password.`);
    } else {
      Alert.alert('Error', res.error || 'Could not send reset email. Please check the email address.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.navigate('SignUp')}>
        <Ionicons name="arrow-back" size={24} color={Colors.text.primary} />
      </TouchableOpacity>

      <View style={styles.content}>
        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.subtitle}>Continue where you left off</Text>

        <TextInput 
          style={styles.input} 
          placeholder="Email" 
          placeholderTextColor={Colors.text.tertiary} 
          keyboardType="email-address" 
          autoCapitalize="none" 
          value={email} 
          onChangeText={setEmail} 
        />

        <View style={styles.passwordContainer}>
          <TextInput 
            style={styles.passwordInput} 
            placeholder="Password" 
            placeholderTextColor={Colors.text.tertiary} 
            secureTextEntry={!showPassword} 
            value={password} 
            onChangeText={setPassword} 
          />
          <TouchableOpacity style={styles.eyeBtn} onPress={() => setShowPassword(!showPassword)}>
            <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color={Colors.text.tertiary} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={[styles.button, loading && styles.buttonDisabled]} onPress={handleLogin} disabled={loading}>
          {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.buttonText}>Log In</Text>}
        </TouchableOpacity>

        <TouchableOpacity style={styles.forgotBtn} onPress={handleForgotPassword} disabled={loading}>
          <Text style={styles.forgotText}>Forgot password?</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.signupLink} onPress={() => navigation.navigate('SignUp')}>
        <Text style={styles.signupText}>Don't have an account? <Text style={{ color: Colors.primary }}>Sign up</Text></Text>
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
  forgotBtn: { alignItems: 'center', marginTop: 16 },
  forgotText: { color: Colors.text.tertiary, fontSize: 13 },
  signupLink: { alignItems: 'center', paddingVertical: 20 },
  signupText: { color: Colors.text.tertiary, fontSize: 14 },
});