import React, { memo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../theme/colors';

// ============================================================
// TYPES
// ============================================================

interface MessageBubbleProps {
  message: string;
  time: string;
  isSent: boolean;
}

// ============================================================
// COMPONENT (Memoized for performance)
// ============================================================

const MessageBubble = memo(({ message, time, isSent }: MessageBubbleProps) => {
  return (
    <View style={[styles.container, isSent ? styles.sentContainer : styles.receivedContainer]}>
      <View style={[styles.bubble, isSent ? styles.sentBubble : styles.receivedBubble]}>
        <Text style={[styles.messageText, isSent ? styles.sentText : styles.receivedText]}>
          {message}
        </Text>
      </View>
      <Text style={[styles.timeText, isSent ? styles.sentTime : styles.receivedTime]}>
        {time}
      </Text>
    </View>
  );
});

MessageBubble.displayName = 'MessageBubble';

export default MessageBubble;

// ============================================================
// STYLES
// ============================================================

const styles = StyleSheet.create({
  container: {
    marginVertical: 4,
    maxWidth: '75%',
  },
  sentContainer: {
    alignSelf: 'flex-end',
    marginRight: 16,
  },
  receivedContainer: {
    alignSelf: 'flex-start',
    marginLeft: 16,
  },
  bubble: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
  },
  sentBubble: {
    backgroundColor: Colors.primary,
    borderBottomRightRadius: 4,
  },
  receivedBubble: {
    backgroundColor: Colors.card,
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 20,
  },
  sentText: {
    color: '#FFFFFF',
  },
  receivedText: {
    color: Colors.text.primary,
  },
  timeText: {
    fontSize: 11,
    marginTop: 2,
  },
  sentTime: {
    color: Colors.text.tertiary,
    textAlign: 'right',
    marginRight: 4,
  },
  receivedTime: {
    color: Colors.text.tertiary,
    textAlign: 'left',
    marginLeft: 4,
  },
});