import { getAnalyticsInstance } from '../firebase/config';
import { logEvent, Analytics } from 'firebase/analytics';

let analyticsInstance: Analytics | null = null;

const init = async () => {
  analyticsInstance = await getAnalyticsInstance();
};

const track = async (eventName: string, params?: Record<string, any>) => {
  if (!analyticsInstance) await init();
  if (!analyticsInstance) return;

  console.log(`[TELEMETRY] ${eventName}`, params || '');

  logEvent(analyticsInstance, eventName, params);
};

export const analytics = {
  // App lifecycle
  appOpened: () => track('app_opened'),
  appBackgrounded: () => track('app_backgrounded'),
  appResumed: () => track('app_resumed'),

  // Auth
  authSuccess: () => track('auth_success'),
  authFailed: (reason?: string) => track('auth_failed', { reason }),

  // Home
  homeLoaded: (onlineCount?: number) => track('home_loaded', { online_count: onlineCount }),
  ctaTapped: () => track('cta_tapped'),

  // Chat
  chatStarted: (partnerId?: string) => track('chat_started', { partner_id: partnerId }),
  firstMessageSent: () => track('first_message_sent'),
  messageSent: () => track('message_sent'),
  replyReceived: () => track('reply_received'),

  // Silence
  silenceRescueShown: (level: number) => track('silence_rescue_shown', { level }),
  silenceRescueDismissed: () => track('silence_rescue_dismissed'),
  silenceRescueExit: () => track('silence_rescue_exit'),

  // Session
  sessionEnded: (duration?: number) => track('session_ended', { duration }),

  // Connectivity
  reconnectOccurred: () => track('reconnect_occurred'),
  messageRetry: () => track('message_retry'),
  networkLost: () => track('network_lost'),
  networkRestored: () => track('network_restored'),

  // Performance
  homeReadyMs: (ms: number) => track('home_ready_ms', { duration_ms: ms }),
  messageDeliveryMs: (ms: number) => track('message_delivery_ms', { duration_ms: ms }),

  // Vulnerability
  vulnerablePhaseEntered: () => track('vulnerable_phase_entered'),
};