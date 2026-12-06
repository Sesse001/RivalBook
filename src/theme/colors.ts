// ============================================================
// BASE COLORS — Shared across themes
// ============================================================

const BaseColors = {
  primary: '#E53958',       // 🔥 Slightly cooler pink — less neon, more wine
  secondary: '#1E88E5',
  gold: '#FFD700',
  online: '#1E88E5',
  typing: '#1E88E5',
  unread: '#E53958',
} as const;

// ============================================================
// DARK THEME — Calm confidence
// ============================================================

const DarkTheme = {
  background: '#0a0a0a',
  card: '#1a1a1a',
  border: '#2a2a2a',
  text: {
    primary: '#FFFFFF',
    secondary: '#AAAAAA',
    tertiary: '#666666',
    quaternary: '#4A4A4A',  // 🔥 Even lighter — for timestamps, metadata
  },
  glow: {
    primary: {
      shadowColor: '#E53958',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 12,
      elevation: 3,
    },
    subtle: {
      shadowColor: '#E53958',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.04,
      shadowRadius: 8,
      elevation: 1,
    },
  },
};

// ============================================================
// LIGHT THEME (Future)
// ============================================================

const LightTheme = {
  background: '#FFFFFF',
  card: '#F5F5F5',
  border: '#E0E0E0',
  text: {
    primary: '#0a0a0a',
    secondary: '#555555',
    tertiary: '#999999',
    quaternary: '#BBBBBB',
  },
  glow: {
    primary: {
      shadowColor: '#E53958',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.06,
      shadowRadius: 10,
      elevation: 2,
    },
    subtle: {
      shadowColor: '#E53958',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.03,
      shadowRadius: 6,
      elevation: 1,
    },
  },
};

// ============================================================
// EXPORT — Current theme
// ============================================================

export const Colors = {
  ...BaseColors,
  ...DarkTheme,
};