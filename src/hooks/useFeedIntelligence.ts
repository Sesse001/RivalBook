import { useMemo } from 'react';
import { useEngagementTracker } from './useEngagementTracker';

// ============================================================
// TYPES
// ============================================================

interface Post {
  id: string;
  username: string;
  userId?: string;
  community?: string;
  source: 'friend' | 'community' | 'trending' | 'boosted';
}

// ============================================================
// HOOK
// ============================================================

export const useFeedIntelligence = (posts: Post[]) => {
  const { getUserEngagementScore, getCommunityEngagementScore, hasEngagedWithPost } = useEngagementTracker();

  // 🔥 FIX: Move getPostScore outside so it's accessible
  const getPostScore = (post: Post): number => {
    let score = 0;
    
    // User engagement
    if (post.userId) {
      score += getUserEngagementScore(post.userId) * 2;
    }
    
    // Community engagement
    if (post.community) {
      score += getCommunityEngagementScore(post.community);
    }
    
    // Source priority
    if (post.source === 'friend') score += 5;
    if (post.source === 'community') score += 3;
    if (post.source === 'boosted') score += 4;
    
    // Previous engagement with similar content
    if (hasEngagedWithPost(post.id)) score += 3;
    
    return score;
  };

  const getReasoningLabel = (post: Post): string | null => {
    // Only show on ~30% of posts (subtle)
    if (Math.random() > 0.3) return null;

    const userScore = post.userId ? getUserEngagementScore(post.userId) : 0;
    const communityScore = post.community ? getCommunityEngagementScore(post.community) : 0;

    // Priority order for reasoning
    if (userScore >= 5) {
      return 'You often interact with ' + post.username;
    }
    if (communityScore >= 5) {
      return 'You\'re active in this community';
    }
    if (hasEngagedWithPost(post.id)) {
      return 'Because you engaged with similar posts';
    }
    if (post.source === 'friend') {
      return 'From people you interact with';
    }
    
    return null;
  };

  const smartPosts = useMemo(() => {
    return [...posts].sort((a, b) => {
      const scoreA = getPostScore(a);
      const scoreB = getPostScore(b);
      return scoreB - scoreA;
    });
  }, [posts, getUserEngagementScore, getCommunityEngagementScore, hasEngagedWithPost]);

  return {
    getReasoningLabel,
    smartPosts,
  };
};