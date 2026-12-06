import { useMemo } from 'react';
import { useNotificationStore } from '../store/notificationStore';

// ============================================================
// TYPES
// ============================================================

interface ActivityState {
  hasNewActivity: boolean;
  mostRelevantScreen: 'chat' | 'feed' | 'communities' | 'notifications' | null;
  activeConversations: string[];
  activeCommunities: string[];
  sinceYouLeftSummary: string | null;
}

// ============================================================
// HOOKS
// ============================================================

// Check if there's any meaningful activity since user left
export const useSinceYouLeft = (): string | null => {
  const { notifications, hasRealActivity } = useNotificationStore();
  
  return useMemo(() => {
    if (!hasRealActivity()) return null;
    
    const unreadCount = notifications.filter(n => !n.read).length;
    if (unreadCount === 0) return null;
    
    // Personal, specific language
    const latestNotification = notifications.find(n => !n.read);
    if (!latestNotification) return null;
    
    switch (latestNotification.type) {
      case 'reply_chat':
        return `${latestNotification.title} · ${latestNotification.subtitle}`;
      case 'like':
        return `${latestNotification.title}`;
      case 'community_post':
        return `${latestNotification.title} · ${latestNotification.subtitle}`;
      default:
        return unreadCount === 1 ? '1 new update' : `${unreadCount} new updates`;
    }
  }, [notifications]);
};

// Determine most relevant screen to show on app open
export const useSmartReentry = (): 'chat' | 'feed' | 'communities' | null => {
  const { notifications } = useNotificationStore();
  
  return useMemo(() => {
    const unreadNotifications = notifications.filter(n => !n.read);
    if (unreadNotifications.length === 0) return null;
    
    // Priority: Chat > Communities > Feed
    const hasChatActivity = unreadNotifications.some(n => n.type === 'reply_chat' || n.type === 'message');
    if (hasChatActivity) return 'chat';
    
    const hasCommunityActivity = unreadNotifications.some(n => n.type === 'community_post');
    if (hasCommunityActivity) return 'communities';
    
    return 'feed';
  }, [notifications]);
};

// Check if a specific conversation should show "Continue" cue
export const useConversationCue = (chatId: string): boolean => {
  const { notifications } = useNotificationStore();
  
  return useMemo(() => {
    // Only show if there's actual unread activity in this conversation
    const hasUnreadInChat = notifications.some(
      n => !n.read && n.data?.chatId === chatId && (n.type === 'reply_chat' || n.type === 'message')
    );
    return hasUnreadInChat;
  }, [notifications, chatId]);
};

// Check if a community should show activity indicator
export const useCommunityActivityCue = (communityId: string): boolean => {
  const { notifications } = useNotificationStore();
  
  return useMemo(() => {
    // Only show if there's actual recent activity
    const hasRecentActivity = notifications.some(
      n => n.data?.communityId === communityId && 
           n.type === 'community_post' &&
           n.timestamp > new Date(Date.now() - 6 * 60 * 60 * 1000)
    );
    return hasRecentActivity;
  }, [notifications, communityId]);
};