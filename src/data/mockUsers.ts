// ============================================================
// RIVALBOOK — BELIEVABLE FICTIONAL POPULATION
// 20 unique users with varied ages, ethnicities, interests, and photo quality
// No celebrities. No children. No model stock photos.
// ============================================================

export interface MockUser {
  id: string;
  name: string;
  age: number;
  avatar: string;
  bio: string;
  interests: string[];
  vibe: string;
  online: boolean;
  lastActive: string;
  photoQuality: 'high' | 'medium' | 'casual';
  wantsToChat?: boolean;
  hasStory?: boolean;
  storyViewed?: boolean;
  isTyping?: boolean;
  unreadCount?: number;
}

export const MOCK_USERS: MockUser[] = [
  {
    id: 'u1',
    name: 'Alex',
    age: 24,
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face',
    bio: 'Software dev by day, gamer by night 🎮',
    interests: ['gaming', 'tech', 'coffee'],
    vibe: 'Chill',
    online: true,
    lastActive: 'Active now',
    photoQuality: 'high',
    wantsToChat: false,
    hasStory: true,
    storyViewed: false,
    unreadCount: 2,
  },
  {
    id: 'u2',
    name: 'Jordan',
    age: 27,
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=400&h=400&fit=crop&crop=face',
    bio: 'Music producer. Late night thinker.',
    interests: ['music', 'philosophy', 'late-night talks'],
    vibe: 'Deep',
    online: true,
    lastActive: 'Active now',
    photoQuality: 'high',
    wantsToChat: false,
    hasStory: true,
    storyViewed: true,
  },
  {
    id: 'u3',
    name: 'Sam',
    age: 22,
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&h=400&fit=crop&crop=face',
    bio: 'Student. Always down for random conversations.',
    interests: ['sports', 'comedy', 'spontaneous chats'],
    vibe: 'Funny',
    online: true,
    lastActive: 'Typing...',
    photoQuality: 'casual',
    wantsToChat: true,
    hasStory: false,
    isTyping: true,
    unreadCount: 1,
  },
  {
    id: 'u4',
    name: 'Taylor',
    age: 29,
    avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400&h=400&fit=crop&crop=face',
    bio: 'Designer. Introvert who likes deep 1-on-1 talks.',
    interests: ['design', 'psychology', 'books'],
    vibe: 'Thoughtful',
    online: false,
    lastActive: 'Active 1h ago',
    photoQuality: 'high',
    hasStory: false,
  },
  {
    id: 'u5',
    name: 'Morgan',
    age: 31,
    avatar: 'https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?w=400&h=400&fit=crop&crop=face',
    bio: 'Chef. Here for good vibes and good conversation.',
    interests: ['cooking', 'travel', 'fitness'],
    vibe: 'Warm',
    online: true,
    lastActive: 'Active now',
    photoQuality: 'medium',
    hasStory: true,
    storyViewed: false,
  },
  {
    id: 'u6',
    name: 'Casey',
    age: 25,
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=400&fit=crop&crop=face',
    bio: 'Photographer. Looking for creative people to talk to.',
    interests: ['photography', 'art', 'travel'],
    vibe: 'Creative',
    online: false,
    lastActive: 'Active 3h ago',
    photoQuality: 'high',
    hasStory: true,
    storyViewed: false,
  },
  {
    id: 'u7',
    name: 'Riley',
    age: 23,
    avatar: 'https://images.unsplash.com/photo-1552058544-f2b08422138a?w=400&h=400&fit=crop&crop=face',
    bio: 'Just moved to a new city. Trying to meet interesting people.',
    interests: ['exploring', 'music', 'fitness'],
    vibe: 'Adventurous',
    online: true,
    lastActive: 'Active now',
    photoQuality: 'casual',
  },
  {
    id: 'u8',
    name: 'Quinn',
    age: 28,
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop&crop=face',
    bio: 'Writer. Love discussing ideas over coffee.',
    interests: ['writing', 'philosophy', 'coffee'],
    vibe: 'Intellectual',
    online: false,
    lastActive: 'Active 2h ago',
    photoQuality: 'high',
  },
  {
    id: 'u9',
    name: 'Avery',
    age: 26,
    avatar: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=400&h=400&fit=crop&crop=face',
    bio: 'Engineer. Let\'s debate something interesting.',
    interests: ['tech', 'debate', 'gaming'],
    vibe: 'Debate',
    online: true,
    lastActive: 'Active now',
    photoQuality: 'medium',
  },
  {
    id: 'u10',
    name: 'Parker',
    age: 30,
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=face',
    bio: 'Entrepreneur. Always curious about people\'s stories.',
    interests: ['business', 'stories', 'self-improvement'],
    vibe: 'Curious',
    online: false,
    lastActive: 'Active 1d ago',
    photoQuality: 'medium',
  },
  {
    id: 'u11',
    name: 'Jason',
    age: 22,
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop&crop=face',
    bio: 'Gamer. Late night chats are my thing.',
    interests: ['gaming', 'anime', 'late-night talks'],
    vibe: 'Gaming',
    online: true,
    lastActive: 'Active now',
    photoQuality: 'casual',
    hasStory: true,
    storyViewed: false,
  },
  {
    id: 'u12',
    name: 'Amina',
    age: 24,
    avatar: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=400&h=400&fit=crop&crop=face',
    bio: 'Music lover. Looking for concert buddies and good conversations.',
    interests: ['music', 'concerts', 'travel'],
    vibe: 'Music',
    online: true,
    lastActive: 'Active now',
    photoQuality: 'high',
  },
  {
    id: 'u13',
    name: 'Thabo',
    age: 27,
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&h=400&fit=crop&crop=face',
    bio: 'Sports fanatic. Always up for a debate about football.',
    interests: ['sports', 'fitness', 'debate'],
    vibe: 'Sports',
    online: false,
    lastActive: 'Active 5h ago',
    photoQuality: 'medium',
  },
  {
    id: 'u14',
    name: 'Mia',
    age: 25,
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=400&fit=crop&crop=face',
    bio: 'Philosophy student. Let\'s talk about life\'s big questions.',
    interests: ['philosophy', 'books', 'deep talks'],
    vibe: 'Philosophy',
    online: true,
    lastActive: 'Active now',
    photoQuality: 'high',
    wantsToChat: true,
  },
  {
    id: 'u15',
    name: 'Lena',
    age: 23,
    avatar: 'https://images.unsplash.com/photo-1554151228-14d9def656e4?w=400&h=400&fit=crop&crop=face',
    bio: 'Art student. Looking for creative inspiration and good vibes.',
    interests: ['art', 'creativity', 'late-night talks'],
    vibe: 'Creative',
    online: false,
    lastActive: 'Active 30m ago',
    photoQuality: 'casual',
    hasStory: true,
    storyViewed: false,
  },
  {
    id: 'u16',
    name: 'Damon',
    age: 32,
    avatar: 'https://images.unsplash.com/photo-1504257432389-52343af06ae3?w=400&h=400&fit=crop&crop=face',
    bio: 'Travel photographer. Seen 40 countries. Let\'s swap stories.',
    interests: ['travel', 'photography', 'stories'],
    vibe: 'Wanderlust',
    online: true,
    lastActive: 'Active now',
    photoQuality: 'high',
  },
  {
    id: 'u17',
    name: 'Priya',
    age: 26,
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=400&fit=crop&crop=face',
    bio: 'Medical student. Need breaks between studying.',
    interests: ['health', 'science', 'casual chats'],
    vibe: 'Curious',
    online: true,
    lastActive: 'Active now',
    photoQuality: 'medium',
  },
  {
    id: 'u18',
    name: 'Omar',
    age: 29,
    avatar: 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=400&h=400&fit=crop&crop=face',
    bio: 'Stand-up comedian. Testing material on strangers.',
    interests: ['comedy', 'writing', 'performing'],
    vibe: 'Funny',
    online: false,
    lastActive: 'Active 4h ago',
    photoQuality: 'casual',
  },
  {
    id: 'u19',
    name: 'Yuki',
    age: 21,
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&h=400&fit=crop&crop=face',
    bio: 'Anime artist. Looking for fellow weebs to chat with.',
    interests: ['anime', 'art', 'gaming'],
    vibe: 'Creative',
    online: true,
    lastActive: 'Active now',
    photoQuality: 'high',
  },
  {
    id: 'u20',
    name: 'Marcus',
    age: 35,
    avatar: 'https://images.unsplash.com/photo-1564564321837-a57b7070ac4f?w=400&h=400&fit=crop&crop=face',
    bio: 'Retired athlete. Coaching now. Love mentoring conversations.',
    interests: ['sports', 'mentoring', 'fitness'],
    vibe: 'Wise',
    online: false,
    lastActive: 'Active 6h ago',
    photoQuality: 'medium',
  },
];

// ============================================================
// HELPERS
// ============================================================

export const getRandomUser = (): MockUser => {
  return MOCK_USERS[Math.floor(Math.random() * MOCK_USERS.length)];
};

export const getUserById = (id: string): MockUser | undefined => {
  return MOCK_USERS.find(u => u.id === id);
};

export const getOnlineUsers = (): MockUser[] => {
  return MOCK_USERS.filter(u => u.online);
};

export const getUsersByInterest = (interest: string): MockUser[] => {
  return MOCK_USERS.filter(u => u.interests.includes(interest));
};

export const getUsersWithStories = (): MockUser[] => {
  return MOCK_USERS.filter(u => u.hasStory);
};