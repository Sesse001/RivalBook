import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Colors } from '../theme/colors';

const SECTIONS = [
  {
    icon: 'heart-outline',
    title: 'Welcome to RivalBook',
    body: 'RivalBook is built for connection without pressure. We want this space to feel safe, calm, and human for everyone here — especially for those who find social spaces overwhelming. These guidelines exist to protect that feeling.',
  },
  {
    icon: 'hand-left-outline',
    title: 'Be Kind',
    body: 'No bullying, harassment, cruelty, or intentionally hurting others. Disagreement is fine — meanness is not. If you wouldn\'t say it to someone sitting quietly in a room with you, don\'t say it here.',
  },
  {
    icon: 'shield-outline',
    title: 'Respect Boundaries',
    body: 'No pressure, no manipulation, no repeated unwanted contact. If someone doesn\'t want to talk, respect that quietly. RivalBook is not a place for chasing or demanding attention.',
  },
  {
    icon: 'lock-closed-outline',
    title: 'Keep People Safe',
    body: 'No threats, no hate speech, no harassment, no exploitation of any kind. We have zero tolerance for content that puts anyone at risk. This includes private messages — safety applies everywhere.',
  },
  {
    icon: 'person-outline',
    title: 'Be Real',
    body: 'No impersonation, no scams, no fake accounts. You don\'t have to share your real name, but you do have to be a real person. Accounts created to deceive or harm others will be removed.',
  },
  {
    icon: 'flag-outline',
    title: 'Help Protect the Space',
    body: 'If something feels off, report it. If someone makes you uncomfortable, block them — quietly, with no confrontation. Every report is reviewed by a real person. You are never bothering us by keeping RivalBook safe.',
  },
];

export default function CommunityGuidelinesScreen() {
  const navigation = useNavigation();

  return (
    <SafeAreaView style={st.safe} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={st.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={st.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.text.primary} />
        </TouchableOpacity>
        <Text style={st.headerTitle}>Community Guidelines</Text>
        <View style={st.backBtn} />
      </View>

      <ScrollView
        style={st.container}
        contentContainerStyle={st.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Intro */}
        <Text style={st.intro}>
          RivalBook works because we all agree on a few simple things. These guidelines
          are here to keep this space gentle, safe, and real.
        </Text>
        <Text style={st.readTime}>⏱️ About 60 seconds to read</Text>

        {/* Section Cards */}
        {SECTIONS.map((section, index) => (
          <View key={index} style={st.card}>
            <View style={st.cardIcon}>
              <Ionicons name={section.icon as any} size={24} color={Colors.primary} />
            </View>
            <Text style={st.cardTitle}>{section.title}</Text>
            <Text style={st.cardBody}>{section.body}</Text>
          </View>
        ))}

        {/* Footer */}
        <View style={st.footer}>
          <Ionicons name="moon-outline" size={24} color={Colors.text.tertiary} />
          <Text style={st.footerText}>
            Thank you for helping make RivalBook{'\n'}a place where shy voices feel safe.
          </Text>
          <Text style={st.updated}>Last updated: May 2026</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ── STYLES ────────────────────────────────────────────

const st = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.border,
  },
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { color: Colors.text.primary, fontSize: 18, fontWeight: '700' },
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  intro: {
    color: Colors.text.secondary,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: 8,
  },
  readTime: {
    color: Colors.text.tertiary,
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 28,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    borderWidth: 0.5,
    borderColor: Colors.border,
  },
  cardIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primary + '12',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  cardTitle: {
    color: Colors.text.primary,
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 8,
  },
  cardBody: {
    color: Colors.text.secondary,
    fontSize: 14,
    lineHeight: 21,
  },
  footer: {
    alignItems: 'center',
    marginTop: 20,
    paddingVertical: 20,
  },
  footerText: {
    color: Colors.text.tertiary,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 12,
  },
  updated: {
    color: Colors.text.quaternary,
    fontSize: 11,
    marginTop: 16,
  },
});