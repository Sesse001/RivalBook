import { useState, useEffect, useRef } from 'react';

// ============================================================
// TYPES
// ============================================================

interface Post {
  id: string;
  likes: number;
  comments: number;
  boosts: number;
}

interface MomentumResult {
  shouldShow: boolean;
  message: string | null;
}

// ============================================================
// MESSAGES (Calm, observational)
// ============================================================

const MOMENTUM_MESSAGES = [
  'People are starting to respond',
  'More replies than usual',
  'This is getting attention',
  'Quietly gaining traction',
];

// ============================================================
// HOOK
// ============================================================

export const useMomentumSignal = (post: Post, isVisible: boolean) => {
  const [shouldShow, setShouldShow] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const dwellTimerRef = useRef<NodeJS.Timeout | null>(null);
  const hasShownRef = useRef(false);

  // Calculate engagement score
  const getEngagementScore = (): number => {
    return post.likes + (post.comments * 2) + (post.boosts * 3);
  };

  // Check if post meets threshold
  const meetsThreshold = (): boolean => {
    const score = getEngagementScore();
    // Threshold: at least 15 engagement points
    return score >= 15;
  };

  // Random gate (30% chance)
  const passesRandomGate = (): boolean => {
    return Math.random() < 0.3;
  };

  // Frequency cap: track shown posts globally
  const passesFrequencyCap = (): boolean => {
    // Simple: only show if we haven't shown too many
    return !hasShownRef.current;
  };

  useEffect(() => {
    if (!isVisible) {
      // Reset when post leaves view
      if (dwellTimerRef.current) {
        clearTimeout(dwellTimerRef.current);
      }
      return;
    }

    if (hasShownRef.current) return;
    if (!meetsThreshold()) return;
    if (!passesRandomGate()) return;
    if (!passesFrequencyCap()) return;

    // Set dwell timer (600ms)
    dwellTimerRef.current = setTimeout(() => {
      const randomIndex = Math.floor(Math.random() * MOMENTUM_MESSAGES.length);
      setMessage(MOMENTUM_MESSAGES[randomIndex]);
      setShouldShow(true);
      hasShownRef.current = true;
    }, 600);

    return () => {
      if (dwellTimerRef.current) {
        clearTimeout(dwellTimerRef.current);
      }
    };
  }, [isVisible, post.id]);

  return {
    shouldShow,
    message,
  };
};
