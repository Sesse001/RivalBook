import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Switch, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Colors } from '../theme/colors';

export default function SettingsScreen() {
  const navigation = useNavigation<any>();
  const [notificationsEnabled, setNotificationsEnabled] = React.useState(true);

  return (
    <SafeAreaView style={st.container} edges={['top', 'bottom']}>
      <View style={st.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={Colors.text.primary} />
        </TouchableOpacity>
        <Text style={st.headerTitle}>Settings</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={st.content}>
        
        {/* ACCOUNT */}
        <Text style={st.sectionTitle}>ACCOUNT</Text>
        <View style={st.card}>
          <TouchableOpacity style={st.row} onPress={() => Alert.alert('Coming Soon', 'Edit Profile is on the Profile tab.')}>
            <Text style={st.label}>Edit Profile</Text>
            <Ionicons name="chevron-forward" size={18} color={Colors.text.tertiary} />
          </TouchableOpacity>
          <View style={st.divider} />
          <TouchableOpacity style={st.row} onPress={() => Alert.alert('Coming Soon', 'Change password will be available soon.')}>
            <Text style={st.label}>Change Password</Text>
            <Ionicons name="chevron-forward" size={18} color={Colors.text.tertiary} />
          </TouchableOpacity>
        </View>

        {/* PREFERENCES */}
        <Text style={st.sectionTitle}>PREFERENCES</Text>
        <View style={st.card}>
          <View style={st.row}>
            <Text style={st.label}>Push Notifications</Text>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: Colors.border, true: Colors.primary }}
              thumbColor={Colors.text.primary}
            />
          </View>
          <View style={st.divider} />
          <View style={st.row}>
            <Text style={st.label}>Dark Mode</Text>
            <Switch value={true} disabled trackColor={{ false: Colors.border, true: Colors.primary }} thumbColor={Colors.text.primary} />
          </View>
        </View>

        {/* PRIVACY & LEGAL */}
        <Text style={st.sectionTitle}>PRIVACY & LEGAL</Text>
        <View style={st.card}>
          <TouchableOpacity style={st.row} onPress={() => Alert.alert('Privacy', 'Privacy policy will be hosted online soon.')}>
            <Text style={st.label}>Privacy Policy</Text>
            <Ionicons name="chevron-forward" size={18} color={Colors.text.tertiary} />
          </TouchableOpacity>
          <View style={st.divider} />
          <TouchableOpacity style={st.row} onPress={() => Alert.alert('Terms', 'Terms of Service will be hosted online soon.')}>
            <Text style={st.label}>Terms of Service</Text>
            <Ionicons name="chevron-forward" size={18} color={Colors.text.tertiary} />
          </TouchableOpacity>
        </View>

        {/* ABOUT */}
        <Text style={st.sectionTitle}>ABOUT</Text>
        <View style={st.card}>
          <View style={st.row}>
            <Text style={st.label}>Version</Text>
            <Text style={st.versionText}>1.0.0</Text>
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 16, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  headerTitle: { color: Colors.text.primary, fontSize: 18, fontWeight: '700' },
  content: { padding: 16 },
  sectionTitle: { color: Colors.text.tertiary, fontSize: 12, fontWeight: '700', letterSpacing: 1, marginTop: 24, marginBottom: 8, marginLeft: 4 },
  card: { backgroundColor: Colors.card, borderRadius: 16, borderWidth: 0.5, borderColor: Colors.border, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 },
  label: { color: Colors.text.primary, fontSize: 16 },
  divider: { height: 0.5, backgroundColor: Colors.border, marginLeft: 16 },
  versionText: { color: Colors.text.tertiary, fontSize: 16 },
});