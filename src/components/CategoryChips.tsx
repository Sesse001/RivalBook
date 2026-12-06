import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Colors } from '../theme/colors';

// ============================================================
// TYPES
// ============================================================

interface Category {
  id: string;
  label: string;
  emoji: string;
}

interface CategoryChipsProps {
  categories: Category[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}

// ============================================================
// COMPONENT
// ============================================================

const CategoryChips: React.FC<CategoryChipsProps> = ({
  categories,
  selectedId,
  onSelect,
}) => {
  const handlePress = (id: string) => {
    if (selectedId === id) {
      onSelect(null); // Deselect
    } else {
      onSelect(id);
    }
  };

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {categories.map((category) => (
        <TouchableOpacity
          key={category.id}
          style={[
            styles.chip,
            selectedId === category.id && styles.chipSelected,
          ]}
          onPress={() => handlePress(category.id)}
          activeOpacity={0.7}
        >
          <Text style={styles.emoji}>{category.emoji}</Text>
          <Text
            style={[
              styles.label,
              selectedId === category.id && styles.labelSelected,
            ]}
          >
            {category.label}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
};

export default CategoryChips;

// ============================================================
// STYLES
// ============================================================

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 12,
    paddingVertical: 8,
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
    gap: 6,
  },
  chipSelected: {
    backgroundColor: Colors.primary + '20',
    borderColor: Colors.primary,
  },
  emoji: {
    fontSize: 14,
  },
  label: {
    color: Colors.text.secondary,
    fontSize: 13,
    fontWeight: '500',
  },
  labelSelected: {
    color: Colors.primary,
  },
});