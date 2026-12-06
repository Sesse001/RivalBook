import { useState, useCallback } from 'react';

// ============================================================
// TYPES
// ============================================================

export type MatchMode = 'video' | 'voice' | 'text';

interface MatchState {
  isSearching: boolean;
  isConnected: boolean;
  matchedUser: MockUser | null;
  mode: MatchMode | null;
}

interface MockUser {
  id: string;
  name: string;
  avatar: string;
}

// ============================================================
// MOCK USERS
// ============================================================

const MOCK_USERS: MockUser[] = [
  { id: 'm1', name: 'Alex', avatar: 'https://i.pravatar.cc/150?img=2' },
  { id: 'm2', name: 'Jordan', avatar: 'https://i.pravatar.cc/150?img=3' },
  { id: 'm3', name: 'Sam', avatar: 'https://i.pravatar.cc/150?img=4' },
  { id: 'm4', name: 'Taylor', avatar: 'https://i.pravatar.cc/150?img=5' },
  { id: 'm5', name: 'Morgan', avatar: 'https://i.pravatar.cc/150?img=6' },
  { id: 'm6', name: 'Casey', avatar: 'https://i.pravatar.cc/150?img=7' },
  { id: 'm7', name: 'Riley', avatar: 'https://i.pravatar.cc/150?img=9' },
  { id: 'm8', name: 'Quinn', avatar: 'https://i.pravatar.cc/150?img=10' },
];

// ============================================================
// HOOK
// ============================================================

export const useLiveMatch = () => {
  const [state, setState] = useState<MatchState>({
    isSearching: false,
    isConnected: false,
    matchedUser: null,
    mode: null,
  });

  const startMatching = useCallback((mode: MatchMode) => {
    setState({
      isSearching: true,
      isConnected: false,
      matchedUser: null,
      mode,
    });

    // Simulate finding a match (1-2 seconds)
    setTimeout(() => {
      const randomUser = MOCK_USERS[Math.floor(Math.random() * MOCK_USERS.length)];
      setState({
        isSearching: false,
        isConnected: true,
        matchedUser: randomUser,
        mode,
      });
    }, 1500);
  }, []);

  const cancelMatching = useCallback(() => {
    setState({
      isSearching: false,
      isConnected: false,
      matchedUser: null,
      mode: null,
    });
  }, []);

  const endSession = useCallback(() => {
    setState({
      isSearching: false,
      isConnected: false,
      matchedUser: null,
      mode: null,
    });
  }, []);

  return {
    ...state,
    startMatching,
    cancelMatching,
    endSession,
  };
};