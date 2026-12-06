import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Colors } from '../../theme/colors';

interface Member {
  id: string; name: string; avatar: string; role: 'admin' | 'moderator' | 'member'; online?: boolean;
}

const MOCK_MEMBERS: Member[] = [
  { id: 'm1', name: 'Alex', avatar: 'https://i.pravatar.cc/150?img=2', role: 'admin', online: true },
  { id: 'm2', name: 'Jordan', avatar: 'https://i.pravatar.cc/150?img=3', role: 'moderator', online: true },
  { id: 'm3', name: 'Sam', avatar: 'https://i.pravatar.cc/150?img=4', role: 'member', online: true },
  { id: 'm4', name: 'Taylor', avatar: 'https://i.pravatar.cc/150?img=5', role: 'member', online: false },
  { id: 'm5', name: 'Morgan', avatar: 'https://i.pravatar.cc/150?img=6', role: 'member', online: true },
  { id: 'm6', name: 'Casey', avatar: 'https://i.pravatar.cc/150?img=7', role: 'member', online: false },
  { id: 'm7', name: 'Riley', avatar: 'https://i.pravatar.cc/150?img=9', role: 'moderator', online: true },
  { id: 'm8', name: 'Quinn', avatar: 'https://i.pravatar.cc/150?img=10', role: 'member', online: false },
  { id: 'm9', name: 'Avery', avatar: 'https://i.pravatar.cc/150?img=13', role: 'member', online: true },
  { id: 'm10', name: 'Parker', avatar: 'https://i.pravatar.cc/150?img=14', role: 'member', online: true },
];

const MembersList: React.FC = () => {
  const navigation = useNavigation<any>();
  const [members] = useState<Member[]>(MOCK_MEMBERS);

  const getRoleColor = (role: Member['role']): string => {
    switch (role) { case 'admin': return Colors.primary; case 'moderator': return '#4CAF50'; default: return Colors.text.tertiary; }
  };

  const handleMemberPress = (member: Member) => {
    navigation.navigate('UserProfile', { userId: member.id });
  };

  const renderMember = ({ item }: { item: Member }) => (
    <TouchableOpacity style={styles.memberItem} onPress={() => handleMemberPress(item)} activeOpacity={0.7}>
      <View style={styles.avatarContainer}>
        <Image source={{ uri: item.avatar }} style={styles.avatar} />
        {item.online && <View style={styles.onlineDot} />}
      </View>
      <View style={styles.memberInfo}>
        <Text style={styles.memberName}>{item.name}</Text>
        <Text style={[styles.memberRole, { color: getRoleColor(item.role) }]}>{item.role.charAt(0).toUpperCase() + item.role.slice(1)}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={Colors.text.tertiary} />
    </TouchableOpacity>
  );

  const admins = members.filter(m => m.role === 'admin' || m.role === 'moderator');
  const regularMembers = members.filter(m => m.role === 'member');

  return (
    <FlatList
      data={[]} renderItem={() => null}
      ListHeaderComponent={
        <>
          <View style={styles.section}><Text style={styles.sectionTitle}>Admins & Moderators</Text>{admins.map(m => <React.Fragment key={m.id}>{renderMember({ item: m })}</React.Fragment>)}</View>
          <View style={styles.section}><Text style={styles.sectionTitle}>Members ({regularMembers.length})</Text>{regularMembers.map(m => <React.Fragment key={m.id}>{renderMember({ item: m })}</React.Fragment>)}</View>
        </>
      }
    />
  );
};

export default MembersList;

const styles = StyleSheet.create({
  section: { paddingHorizontal: 16, paddingTop: 16 },
  sectionTitle: { color: Colors.text.secondary, fontSize: 14, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 12 },
  memberItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  avatarContainer: { position: 'relative', marginRight: 12 },
  avatar: { width: 44, height: 44, borderRadius: 22 },
  onlineDot: { position: 'absolute', bottom: 0, right: 0, width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.online, borderWidth: 2, borderColor: Colors.background },
  memberInfo: { flex: 1 },
  memberName: { color: Colors.text.primary, fontSize: 15, fontWeight: '500' },
  memberRole: { fontSize: 12, marginTop: 2 },
});