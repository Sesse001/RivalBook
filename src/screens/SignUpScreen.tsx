import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, TextInput, Alert, Platform, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../firebase/config';
import { Colors } from '../theme/colors';
import Toast, { ToastType } from '../components/Toast';

export default function SignUpScreen() {
  const navigation = useNavigation<any>();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<ToastType>('info');

  const showToast = (message: string, type: ToastType = 'info') => {
    setToastMessage(message);
    setToastType(type);
    setToastVisible(true);
  };

  const handleSignUp = async () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      showToast('Please fill in all fields', 'error');
      return;
    }
    if (password.length < 6) {
      showToast('Password must be at least 6 characters', 'error');
      return;
    }

    setLoading(true);
    try {
      // 1. Create Auth Account
      const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
      const user = userCredential.user;
      
      console.log('AUTH SUCCESS:', user.uid);

      // 2. Wait a tiny moment for Auth state to sync (fixes timing bugs)
      await new Promise(resolve => setTimeout(resolve, 500));

      // 3. Save to Firestore
      const userRef = doc(db, 'users', user.uid);
      await setDoc(userRef, {
        uid: user.uid,
        displayName: name.trim(),
        email: email.trim(),
        photoURL: '',
        bio: '',
        rightNow: '',
        location: '',
        interests: [],
        connections: [],
        sentVibes: [],
        pendingVibes: [],
        createdAt: serverTimestamp(),
      });

      console.log('FIRESTORE SUCCESS');
      showToast('Account created successfully!', 'success');

      // 4. Navigate to MainTabs
      setTimeout(() => {
        navigation.getParent()?.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
      }, 1000);

    } catch (error: any) {
      console.log('SIGNUP ERROR:', error.code, error.message);
      
      if (error.code === 'auth/email-already-in-use') {
        showToast('That email is already registered.', 'error');
      } else if (error.code === 'auth/weak-password') {
        showToast('Password is too weak.', 'error');
      } else if (error.code === 'permission-denied') {
        showToast('Database error: Missing permissions.', 'error');
      } else {
        showToast(error.message || 'Could not create profile.', 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Toast visible={toastVisible} message={toastMessage} type={toastType} onHide={() => setToastVisible(false)} />

      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" size={24} color={Colors.text.primary} />
      </TouchableOpacity>

      <View style={styles.content}>
        <Text style={styles.title}>Create account</Text>
        <Text style={styles.subtitle}>Join RivalBook today</Text>

        <TextInput 
          style={styles.input} 
          placeholder="Name" 
          placeholderTextColor={Colors.text.tertiary} 
          value={name} 
          onChangeText={setName} 
          autoCapitalize="words" 
        />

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
            placeholder="Password (min 6 characters)" 
            placeholderTextColor={Colors.text.tertiary} 
            secureTextEntry={!showPassword} 
            value={password} 
            onChangeText={setPassword} 
          />
          <TouchableOpacity style={styles.eyeBtn} onPress={() => setShowPassword(!showPassword)}>
            <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color={Colors.text.tertiary} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={[styles.button, loading && styles.buttonDisabled]} onPress={handleSignUp} disabled={loading}>
          {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.buttonText}>Sign Up</Text>}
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
  loginLink: { alignItems: 'center', paddingVertical: 20 },
  loginText: { color: Colors.text.tertiary, fontSize: 14 },
});