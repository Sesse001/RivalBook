import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../theme/colors';

interface Message {
  id: string; userId: string; userName: string; userAvatar: string; content: string; time: string;
}

const MOCK_MESSAGES: Message[] = [
  { id: '1', userId: 'u1', userName: 'Alex', userAvatar: 'https://i.pravatar.cc/150?img=11', content: 'Hey everyone! 👋', time: '10:00' },
  { id: '2', userId: 'u2', userName: 'Jordan', userAvatar: 'https://i.pravatar.cc/150?img=12', content: 'Welcome to the community!', time: '10:01' },
  { id: '3', userId: 'u3', userName: 'Sam', userAvatar: 'https://i.pravatar.cc/150?img=13', content: 'This is awesome 🔥', time: '10:02' },
  { id: '4', userId: 'u4', userName: 'Taylor', userAvatar: 'https://i.pravatar.cc/150?img=14', content: 'Glad to be here!', time: '10:03' },
  { id: '5', userId: 'u1', userName: 'Alex', userAvatar: 'https://i.pravatar.cc/150?img=11', content: 'Anyone working on anything cool?', time: '10:05' },
  { id: '6', userId: 'u2', userName: 'Jordan', userAvatar: 'https://i.pravatar.cc/150?img=12', content: 'Just launched a new project 🚀', time: '10:06' },
];

const CommunityChat: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>(MOCK_MESSAGES);
  const [inputText, setInputText] = useState('');
  const flatListRef = useRef<FlatList>(null);

  const handleSend = () => {
    if (!inputText.trim()) return;
    const now = new Date();
    const newMessage: Message = {
      id: Date.now().toString(), userId: 'me', userName: 'You', userAvatar: '',
      content: inputText.trim(), time: `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`,
    };
    setMessages(prev => [newMessage, ...prev]);
    setInputText('');
    setTimeout(() => flatListRef.current?.scrollToOffset({ offset: 0, animated: true }), 50);
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isMe = item.userId === 'me';
    return (
      <View style={[styles.messageContainer, isMe && styles.myMessageContainer]}>
        {!isMe && (
          <View style={styles.senderRow}>
            {item.userAvatar ? (
              <Image source={{ uri: item.userAvatar }} style={styles.senderAvatar} />
            ) : (
              <View style={[styles.senderAvatar, styles.senderPlaceholder]}>
                <Ionicons name="person" size={12} color={Colors.text.tertiary} />
              </View>
            )}
            <Text style={styles.messageSender}>{item.userName}</Text>
          </View>
        )}
        <View style={[styles.messageBubble, isMe ? styles.myBubble : styles.otherBubble]}>
          <Text style={[styles.messageText, isMe && styles.myMessageText]}>{item.content}</Text>
        </View>
        <Text style={styles.messageTime}>{item.time}</Text>
      </View>
    );
  };

  return (
    <View style={styles.flex}>
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.messagesList}
        showsVerticalScrollIndicator={false}
        inverted
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="chatbubbles-outline" size={48} color={Colors.text.tertiary} />
            <Text style={styles.emptyTitle}>No messages yet</Text>
            <Text style={styles.emptySub}>Be the first to say something!</Text>
          </View>
        }
      />
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Type a message..."
          placeholderTextColor={Colors.text.tertiary}
          value={inputText}
          onChangeText={setInputText}
          multiline
        />
        <TouchableOpacity
          style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]}
          onPress={handleSend}
          disabled={!inputText.trim()}
        >
          <Ionicons name="send" size={20} color={inputText.trim() ? '#FFFFFF' : Colors.text.tertiary} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default CommunityChat;

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  messagesList: { paddingHorizontal: 12, paddingVertical: 16 },
  messageContainer: { marginBottom: 16, maxWidth: '80%' },
  myMessageContainer: { alignSelf: 'flex-end' },
  senderRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4, gap: 6 },
  senderAvatar: { width: 20, height: 20, borderRadius: 10 },
  senderPlaceholder: { backgroundColor: Colors.card, justifyContent: 'center', alignItems: 'center' },
  messageSender: { color: Colors.text.tertiary, fontSize: 11, fontWeight: '500' },
  messageBubble: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 20 },
  myBubble: { backgroundColor: Colors.primary, borderBottomRightRadius: 4 },
  otherBubble: { backgroundColor: Colors.card, borderBottomLeftRadius: 4 },
  messageText: { color: Colors.text.primary, fontSize: 14, lineHeight: 20 },
  myMessageText: { color: '#FFFFFF' },
  messageTime: { color: Colors.text.tertiary, fontSize: 10, marginTop: 4, marginHorizontal: 4 },
  inputContainer: { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 12, paddingVertical: 8, borderTopWidth: 0.5, borderTopColor: Colors.border, backgroundColor: Colors.background },
  input: { flex: 1, backgroundColor: Colors.card, borderRadius: 24, paddingHorizontal: 16, paddingVertical: 10, paddingRight: 44, color: Colors.text.primary, fontSize: 15, maxHeight: 100 },
  sendButton: { position: 'absolute', right: 20, bottom: 18, width: 32, height: 32, borderRadius: 16, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center' },
  sendButtonDisabled: { backgroundColor: Colors.card },
  empty: { alignItems: 'center', paddingTop: 60 },
  emptyTitle: { color: Colors.text.primary, fontSize: 16, fontWeight: '600', marginTop: 12 },
  emptySub: { color: Colors.text.tertiary, fontSize: 13, marginTop: 4 },
});