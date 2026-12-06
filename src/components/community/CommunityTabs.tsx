import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors } from '../../theme/colors';

export type CommunityTab = 'chat' | 'feed' | 'members';

interface CommunityTabsProps {
  activeTab: CommunityTab;
  onTabChange: (tab: CommunityTab) => void;
}

const CommunityTabs: React.FC<CommunityTabsProps> = ({ activeTab, onTabChange }) => {
  const tabs: { key: CommunityTab; label: string }[] = [
    { key: 'chat', label: 'Chat' },
    { key: 'feed', label: 'Feed' },
    { key: 'members', label: 'Members' },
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
          <Text style={[styles.tabLabel, activeTab === tab.key && styles.tabLabelActive]}>{tab.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

export default CommunityTabs;

const styles = StyleSheet.create({
  container: { flexDirection: 'row', backgroundColor: Colors.background, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 14 },
  tabActive: { borderBottomWidth: 2, borderBottomColor: Colors.primary },
  tabLabel: { color: Colors.text.tertiary, fontSize: 15, fontWeight: '500' },
  tabLabelActive: { color: Colors.primary, fontWeight: '600' },
});