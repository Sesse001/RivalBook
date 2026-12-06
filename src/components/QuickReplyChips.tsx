import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Colors } from '../theme/colors';

// ============================================================
// QUICK REPLY CHIPS — Dynamic, Phase-Based
// ============================================================

interface Suggestion {
  emoji: string;
  text: string;
}

interface QuickReplyChipsProps {
  suggestions: Suggestion[];
  onSelect: (text: string) => void;
  /** 🔥 Phase label shown subtly above the chips (e.g., "Breaking the ice") */
  phaseLabel?: string;
}

const QuickReplyChips: React.FC<QuickReplyChipsProps> = ({ suggestions, onSelect, phaseLabel }) => {
  if (!suggestions || suggestions.length === 0) return null;

  return (
    <View style={styles.container}>
      {/* 🔥 Phase indicator — tiny, quiet */}
      {phaseLabel && (
        <Text style={styles.phaseLabel}>{phaseLabel}</Text>
      )}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}
        keyboardShouldPersistTaps="handled"
      >
        {suggestions.map((s, index) => (
          <TouchableOpacity
            key={`${s.text}-${index}`}
            style={styles.chip}
            onPress={() => onSelect(s.text)}
            activeOpacity={0.7}
          >
            <Text style={styles.chipEmoji}>{s.emoji}</Text>
            <Text style={styles.chipText}>{s.text}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

export default QuickReplyChips;

// ============================================================
// STYLES
// ============================================================

const styles = StyleSheet.create({
  container: {
    paddingVertical: 6,
    backgroundColor: Colors.background,
  },
  phaseLabel: {
    color: Colors.text.tertiary,
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 1,
    paddingHorizontal: 16,
    marginBottom: 4,
  },
  chipsRow: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 0.5,
    borderColor: Colors.border,
  },
  chipEmoji: {
    fontSize: 14,
    marginRight: 6,
  },
  chipText: {
    color: Colors.text.primary,
    fontSize: 13,
    fontWeight: '500',
  },
});