import { useMemo } from 'react';

// ============================================================
// TYPES
// ============================================================

interface Community {
  id: string;
  memberCount: number;
  onlineCount?: number;
}

// ============================================================
// MESSAGES (Calm, observational)
// ============================================================

const ACTIVITY_MESSAGES = [
  'people here right now',
  'active conversation',
  'people chatting',
  'things are moving here',
];

// ============================================================
// HOOK
// ============================================================

export const useCommunityActivity = (community: Community, showHint: boolean = true) => {
  const activityData = useMemo(() => {
    if (!showHint) return null;

    // Simulate online count based on member count
    const onlineCount = community.onlineCount || Math.floor(community.memberCount * 0.05);
    
    // Only show if at least 3 people online
    if (onlineCount < 3) return null;

    // Random gate (20% chance for Discover cards)
    if (Math.random() > 0.2) return null;

    const randomMessage = ACTIVITY_MESSAGES[Math.floor(Math.random() * ACTIVITY_MESSAGES.length)];
    
    return {
      count: onlineCount,
      message: `${onlineCount} ${randomMessage}`,
    };
  }, [community.id, showHint]);

  return activityData;
};