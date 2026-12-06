import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ============================================================
// TYPES
// ============================================================

export type MoodType = 'talkative' | 'active' | 'listening' | 'quiet' | null;

interface ChecklistItem {
  id: string;
  label: string;
  completed: boolean;
}

interface UserState {
  mood: MoodType;
  setMood: (mood: MoodType) => void;
  checklist: ChecklistItem[];
  completeChecklistItem: (id: string) => void;
  isChecklistComplete: boolean;
  hasSeenChecklist: boolean;
  dismissChecklist: () => void;
  loadUserState: () => Promise<void>;
}

// ============================================================
// INITIAL CHECKLIST
// ============================================================

const INITIAL_CHECKLIST: ChecklistItem[] = [
  { id: 'add_friend', label: 'Add a friend', completed: false },
  { id: 'send_message', label: 'Send a message', completed: false },
  { id: 'view_story', label: 'View a story', completed: false },
];

// ============================================================
// STORE
// ============================================================

export const useUserStore = create<UserState>((set, get) => ({
  mood: null,
  setMood: (mood) => set({ mood }),
  
  checklist: INITIAL_CHECKLIST,
  hasSeenChecklist: false,
  
  completeChecklistItem: (id) => {
    set((state) => {
      const updatedChecklist = state.checklist.map(item =>
        item.id === id ? { ...item, completed: true } : item
      );
      return { checklist: updatedChecklist };
    });
  },
  
  isChecklistComplete: false,
  
  dismissChecklist: () => {
    set({ hasSeenChecklist: true });
    AsyncStorage.setItem('@rivalbook_checklist_dismissed', 'true');
  },
  
  loadUserState: async () => {
    try {
      const dismissed = await AsyncStorage.getItem('@rivalbook_checklist_dismissed');
      if (dismissed === 'true') {
        set({ hasSeenChecklist: true });
      }
      
      // Load saved mood
      const savedMood = await AsyncStorage.getItem('@rivalbook_mood');
      if (savedMood) {
        set({ mood: savedMood as MoodType });
      }
    } catch (error) {
      console.error('Failed to load user state:', error);
    }
  },
}));

// Auto-save mood changes
useUserStore.subscribe((state) => {
  if (state.mood !== undefined) {
    AsyncStorage.setItem('@rivalbook_mood', state.mood || '');
  }
});