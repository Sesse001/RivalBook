import { create } from 'zustand';

// ============================================================
// TYPES
// ============================================================

export type NotificationType = 
  | 'message'
  | 'friend_request'
  | 'community_post'
  | 'mention'
  | 'like'
  | 'reaction'
  | 'reply_chat'
  | 'trending'
  | 'someone_wants_to_talk'
  | 'match_active'
  | 'people_online'
  | 'story_reply'
  | 'system'; // 🔧 FIXED: Added 'system' type

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  subtitle?: string;
  avatar?: string;
  icon?: string;
  timestamp: Date;
  read: boolean;
  data?: {
    chatId?: string;
    userId?: string;
    communityId?: string;
    postId?: string;
  };
}

interface NotificationStore {
  notifications: Notification[];
  unreadCount: number;
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  getUnreadCount: () => number;
  hasRealActivity: () => boolean;
  getLastActiveTime: () => string | null;
}

// ============================================================
// MOCK DATA
// ============================================================

const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: '1',
    type: 'someone_wants_to_talk',
    title: 'Sam wants to chat',
    subtitle: "They're active now",
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&h=400&fit=crop&crop=face',
    timestamp: new Date(Date.now() - 2 * 60 * 1000),
    read: false,
    data: { chatId: 'u3' },
  },
  {
    id: '2',
    type: 'match_active',
    title: 'A match is active now',
    subtitle: 'Someone new is ready to talk',
    icon: '⚡',
    timestamp: new Date(Date.now() - 5 * 60 * 1000),
    read: false,
  },
  {
    id: '3',
    type: 'people_online',
    title: '8 people are online now',
    subtitle: 'Including Alex, Jordan, and Sam',
    icon: '🟢',
    timestamp: new Date(Date.now() - 15 * 60 * 1000),
    read: true,
  },
  {
    id: '4',
    type: 'reply_chat',
    title: 'Alex replied to you',
    subtitle: 'In your conversation about the project',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face',
    timestamp: new Date(Date.now() - 30 * 60 * 1000),
    read: false,
    data: { chatId: 'u1' },
  },
  {
    id: '5',
    type: 'story_reply',
    title: 'Jordan responded to your story',
    subtitle: 'Tap to continue the conversation',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=400&h=400&fit=crop&crop=face',
    timestamp: new Date(Date.now() - 60 * 60 * 1000),
    read: true,
    data: { chatId: 'u2' },
  },
  {
    id: '6',
    type: 'like',
    title: 'Morgan liked your post',
    avatar: 'https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?w=400&h=400&fit=crop&crop=face',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    read: false,
    data: { postId: 'f1' },
  },
];

// ============================================================
// STORE
// ============================================================

export const useNotificationStore = create<NotificationStore>((set, get) => ({
  notifications: MOCK_NOTIFICATIONS,
  unreadCount: MOCK_NOTIFICATIONS.filter(n => !n.read).length,

  addNotification: (notification) => {
    const newNotification: Notification = {
      ...notification,
      id: Date.now().toString(),
      timestamp: new Date(),
      read: false,
    };

    set((state) => ({
      notifications: [newNotification, ...state.notifications],
      unreadCount: state.unreadCount + 1,
    }));
  },

  markAsRead: (id) => {
    set((state) => {
      const notifications = state.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      );
      return {
        notifications,
        unreadCount: notifications.filter((n) => !n.read).length,
      };
    });
  },

  markAllAsRead: () => {
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
      unreadCount: 0,
    }));
  },

  getUnreadCount: () => get().unreadCount,

  hasRealActivity: () => {
    const notifications = get().notifications;
    const recentThreshold = new Date(Date.now() - 24 * 60 * 60 * 1000);
    return notifications.some(n => n.timestamp > recentThreshold);
  },

  getLastActiveTime: () => {
    const notifications = get().notifications;
    const recentNotifications = notifications.filter(
      n => n.timestamp > new Date(Date.now() - 72 * 60 * 60 * 1000)
    );
    
    if (recentNotifications.length === 0) return null;
    
    const latest = recentNotifications[0];
    const hoursAgo = Math.floor((Date.now() - latest.timestamp.getTime()) / (60 * 60 * 1000));
    
    if (hoursAgo < 1) return 'Just now';
    if (hoursAgo === 1) return '1 hour ago';
    if (hoursAgo < 24) return `${hoursAgo} hours ago`;
    const daysAgo = Math.floor(hoursAgo / 24);
    return `${daysAgo} day${daysAgo > 1 ? 's' : ''} ago`;
  },
}));