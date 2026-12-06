import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, SafeAreaView, StatusBar, TextInput, Platform, Image, KeyboardAvoidingView, TouchableWithoutFeedback, Keyboard } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Colors } from '../theme/colors';

const MOCK_GROUP_MESSAGES = [
  { id: '1', user: 'Alex', avatar: 'https://i.pravatar.cc/150?img=11', text: 'Anyone else up late thinking about life? 🌙', time: '10:02 PM', isMe: false },
  { id: '2', user: 'Jordan', avatar: 'https://i.pravatar.cc/150?img=12', text: 'Always. The night is when my brain finally wakes up.', time: '10:04 PM', isMe: false },
  { id: '3', user: 'You', avatar: '', text: 'Same here. Something about 2am that makes everything feel deeper.', time: '10:05 PM', isMe: true },
  { id: '4', user: 'Sam', avatar: 'https://i.pravatar.cc/150?img=13', text: "That's because the world is quiet and you can actually hear yourself think.", time: '10:07 PM', isMe: false },
];

export default function GroupChatScreen() {
  const navigation = useNavigation();
  const route = useRoute<any>();
  const { groupName, groupEmoji, groupImage } = route.params || {};
  const [messages, setMessages] = useState(MOCK_GROUP_MESSAGES);
  const [inputText, setInputText] = useState('');
  const flatListRef = useRef<FlatList>(null);

  const handleSend = () => {
    if (!inputText.trim()) return;
    const newMsg = { id: Date.now().toString(), user: 'You', avatar: '', text: inputText.trim(), time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), isMe: true };
    setMessages(prev => [newMsg, ...prev]);
    setInputText('');
    setTimeout(() => flatListRef.current?.scrollToOffset({ offset: 0, animated: true }), 50);
  };

  const renderMessage = ({ item }: { item: typeof MOCK_GROUP_MESSAGES[0] }) => (
    <View style={[styles.messageRow, item.isMe && styles.messageRowRight]}>
      {!item.isMe && (
        <View style={styles.senderRow}>
          {item.avatar ? <Image source={{ uri: item.avatar }} style={styles.senderAvatar} /> : <View style={[styles.senderAvatar, styles.senderPlaceholder]}><Ionicons name="person" size={14} color={Colors.text.tertiary} /></View>}
          <Text style={styles.senderName}>{item.user}</Text>
        </View>
      )}
      <View style={[styles.bubble, item.isMe ? styles.myBubble : styles.theirBubble]}><Text style={[styles.messageText, item.isMe && styles.myMessageText]}>{item.text}</Text></View>
      <Text style={styles.messageTime}>{item.time}</Text>
    </View>
  );

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <SafeAreaView style={styles.container}>
          <StatusBar barStyle="light-content" backgroundColor={Colors.background} />
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}><Ionicons name="arrow-back" size={24} color={Colors.text.primary} /></TouchableOpacity>
            {groupImage ? <Image source={{ uri: groupImage }} style={styles.groupImage} /> : <Text style={styles.groupEmoji}>{groupEmoji || '💬'}</Text>}
            <View style={styles.headerInfo}><Text style={styles.groupName}>{groupName || 'Group'}</Text><Text style={styles.groupStatus}>Public group · 4 online</Text></View>
            <TouchableOpacity style={styles.headerAction}><Ionicons name="information-circle-outline" size={22} color={Colors.text.primary} /></TouchableOpacity>
          </View>
          <FlatList
            ref={flatListRef}
            data={messages}
            renderItem={renderMessage}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.messagesContent}
            showsVerticalScrollIndicator={false}
            inverted
            keyboardShouldPersistTaps="handled"
          />
          {/* 🔥 EXACT copy of ConversationScreen input bar */}
          <View style={styles.inputContainer}>
            <TouchableOpacity style={styles.attachButton}>
              <Ionicons name="add-circle-outline" size={28} color={Colors.text.secondary} />
            </TouchableOpacity>
            <View style={styles.inputWrapper}>
              <TextInput style={styles.input} value={inputText} onChangeText={setInputText} placeholder="Message..." placeholderTextColor={Colors.text.tertiary} multiline />
            </View>
            {inputText.trim() ? (
              <TouchableOpacity style={styles.sendButton} onPress={handleSend}><Ionicons name="send" size={22} color={Colors.primary} /></TouchableOpacity>
            ) : (
              <TouchableOpacity style={styles.micButton}><Ionicons name="mic-outline" size={22} color={Colors.text.secondary} /></TouchableOpacity>
            )}
          </View>
        </SafeAreaView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 8, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  backButton: { padding: 8 },
  groupEmoji: { fontSize: 28, marginRight: 10 },
  groupImage: { width: 36, height: 36, borderRadius: 18, marginRight: 10 },
  headerInfo: { flex: 1 },
  groupName: { color: Colors.text.primary, fontSize: 16, fontWeight: '600' },
  groupStatus: { color: Colors.text.tertiary, fontSize: 11, marginTop: 2 },
  headerAction: { padding: 8 },
  messagesContent: { paddingHorizontal: 12, paddingVertical: 8, paddingBottom: 4 },
  messageRow: { marginBottom: 16, alignItems: 'flex-start' },
  messageRowRight: { alignItems: 'flex-end' },
  senderRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4, gap: 6 },
  senderAvatar: { width: 24, height: 24, borderRadius: 12 },
  senderPlaceholder: { backgroundColor: Colors.card, justifyContent: 'center', alignItems: 'center' },
  senderName: { color: Colors.text.quaternary, fontSize: 11, fontWeight: '500' },
  bubble: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 18, maxWidth: '80%' },
  myBubble: { backgroundColor: Colors.primary },
  theirBubble: { backgroundColor: Colors.card },
  messageText: { color: Colors.text.primary, fontSize: 14, lineHeight: 20 },
  myMessageText: { color: '#FFFFFF' },
  messageTime: { color: Colors.text.quaternary, fontSize: 10, marginTop: 4 },
  inputContainer: { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 12, paddingVertical: 8, borderTopWidth: 0.5, borderTopColor: Colors.border, backgroundColor: Colors.background },
  attachButton: { padding: 8, marginRight: 4 },
  inputWrapper: { flex: 1, backgroundColor: Colors.card, borderRadius: 24, paddingHorizontal: 16, paddingVertical: Platform.OS === 'ios' ? 10 : 6, maxHeight: 120 },
  input: { color: Colors.text.primary, fontSize: 15, padding: 0 },
  sendButton: { padding: 8, marginLeft: 4 },
  micButton: { padding: 8, marginLeft: 4 },
});