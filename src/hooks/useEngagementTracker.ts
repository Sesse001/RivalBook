import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ============================================================
// TYPES
// ============================================================

interface EngagementData {
  likedPosts: string[];
  reactedPosts: string[];
  replyChatPosts: string[];
  interactedUsers: Record<string, number>;
  activeCommunities: Record<string, number>;
}

// ============================================================
// HOOK
// ============================================================

const STORAGE_KEY = '@rivalbook_engagement';

const DEFAULT_DATA: EngagementData = {
  likedPosts: [],
  reactedPosts: [],
  replyChatPosts: [],
  interactedUsers: {},
  activeCommunities: {},
};

export const useEngagementTracker = () => {
  const [data, setData] = useState<EngagementData>(DEFAULT_DATA);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        setData(JSON.parse(stored));
      }
      setLoaded(true);
    } catch (error) {
      console.error('Failed to load engagement data:', error);
      setLoaded(true);
    }
  };

  const saveData = async (newData: EngagementData) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
      setData(newData);
    } catch (error) {
      console.error('Failed to save engagement data:', error);
    }
  };

  const trackLike = (postId: string, userId?: string, communityId?: string) => {
    const newData = { ...data };
    if (!newData.likedPosts.includes(postId)) {
      newData.likedPosts.push(postId);
    }
    if (userId) {
      newData.interactedUsers[userId] = (newData.interactedUsers[userId] || 0) + 1;
    }
    if (communityId) {
      newData.activeCommunities[communityId] = (newData.activeCommunities[communityId] || 0) + 1;
    }
    saveData(newData);
  };

  const trackReaction = (postId: string, userId?: string, communityId?: string) => {
    const newData = { ...data };
    if (!newData.reactedPosts.includes(postId)) {
      newData.reactedPosts.push(postId);
    }
    if (userId) {
      newData.interactedUsers[userId] = (newData.interactedUsers[userId] || 0) + 2;
    }
    if (communityId) {
      newData.activeCommunities[communityId] = (newData.activeCommunities[communityId] || 0) + 2;
    }
    saveData(newData);
  };

  const trackReplyChat = (postId: string, userId?: string, communityId?: string) => {
    const newData = { ...data };
    if (!newData.replyChatPosts.includes(postId)) {
      newData.replyChatPosts.push(postId);
    }
    if (userId) {
      newData.interactedUsers[userId] = (newData.interactedUsers[userId] || 0) + 3;
    }
    if (communityId) {
      newData.activeCommunities[communityId] = (newData.activeCommunities[communityId] || 0) + 3;
    }
    saveData(newData);
  };

  const getUserEngagementScore = (userId: string): number => {
    return data.interactedUsers[userId] || 0;
  };

  const getCommunityEngagementScore = (communityId: string): number => {
    return data.activeCommunities[communityId] || 0;
  };

  const hasEngagedWithPost = (postId: string): boolean => {
    return data.likedPosts.includes(postId) || 
           data.reactedPosts.includes(postId) || 
           data.replyChatPosts.includes(postId);
  };

  return {
    data,
    loaded,
    trackLike,
    trackReaction,
    trackReplyChat,
    getUserEngagementScore,
    getCommunityEngagementScore,
    hasEngagedWithPost,
  };
};