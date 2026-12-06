import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors } from '../../theme/colors';

export type ProfileTab = 'posts' | 'media' | 'saved';

interface ProfileTabsProps {
  activeTab: ProfileTab;
  onTabChange: (tab: ProfileTab) => void;
  counts?: { posts: number; media: number; saved: number };
}

const ProfileTabs: React.FC<ProfileTabsProps> = ({ activeTab, onTabChange, counts }) => {
  const tabs: { key: ProfileTab; label: string }[] = [
    { key: 'posts', label: 'Moments' },
    { key: 'media', label: 'Media' },
    { key: 'saved', label: 'Saved' },
  ];

  return (
    <View style={styles.container}>
      {tabs.map((tab) => (
        <TouchableOpacity
          key={tab.key}
          style={[styles.tab, activeTab === tab.key && styles.tabActive]}
          onPress={() => onTabChange(tab.key)}
          activeOpacity={0.7}
        >
          <Text style={[styles.tabLabel, activeTab === tab.key && styles.tabLabelActive]}>
            {tab.label}
            {counts && counts[tab.key] > 0 && (
              <Text style={[styles.tabCount, activeTab === tab.key && styles.tabCountActive]}>
                {' '}{counts[tab.key]}
              </Text>
            )}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

export default ProfileTabs;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: Colors.background,
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.border,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
  },
  tabActive: {
    borderBottomWidth: 2,
    borderBottomColor: Colors.primary,
  },
  tabLabel: {
    color: Colors.text.tertiary,
    fontSize: 14,
    fontWeight: '500',
  },
  tabLabelActive: {
    color: Colors.primary,
    fontWeight: '600',
  },
  tabCount: {
    color: Colors.text.tertiary,
    fontSize: 13,
  },
  tabCountActive: {
    color: Colors.primary,
  },
});