import React from 'react';
import { Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';

// --- ACTIVE SCREENS (MVP) ---
import FeedScreen from '../screens/FeedScreen';
import DiscoverScreen from '../screens/DiscoverScreen';
import ProfileScreen from '../screens/ProfileScreen';
import ConversationScreen from '../screens/ConversationScreen';
import SignUpScreen from '../screens/SignUpScreen';
import LoginScreen from '../screens/LoginScreen';
import ProfileSetupScreen from '../screens/ProfileSetupScreen';
import CommentsScreen from '../screens/CommentsScreen';
import ChatListScreen from '../screens/ChatListScreen';
import SettingsScreen from '../screens/SettingsScreen';
import FriendRequestsScreen from '../screens/FriendRequestsScreen';

// --- HIDDEN SCREENS (For Future Updates) ---
// import HomeScreen from '../screens/HomeScreen';
// import FriendsScreen from '../screens/FriendsScreen';
// import CommunityDetailScreen from '../screens/CommunityDetailScreen';
// import NotificationsScreen from '../screens/NotificationsScreen';
// import LiveMatchScreen from '../screens/LiveMatchScreen';
// import StoryViewerScreen from '../screens/StoryViewerScreen';
// import QRCodeScreen from '../screens/QRCodeScreen';
// import GroupsListScreen from '../screens/GroupsListScreen';
// import GroupChatScreen from '../screens/GroupChatScreen';
// import CreateGroupScreen from '../screens/CreateGroupScreen';
// import FriendsListScreen from '../screens/FriendsListScreen';
// import SuggestionsListScreen from '../screens/SuggestionsListScreen';
// import CallScreen from '../screens/CallScreen';
// import CommunityGuidelinesScreen from '../screens/CommunityGuidelinesScreen';

export type RootStackParamList = {
  SignUp: undefined;
  Login: undefined;
  ProfileSetup: { username?: string } | undefined;
  MainTabs: { screen?: string };
  Conversation: { chatId: string; name: string; avatar: string; online: boolean; prefillMessage?: string };
  UserProfile: { userId: string };
  Comments: { postId: string; postUser: string; postContent: string };
  Settings: undefined;
  FriendRequests: undefined;
  // Notifications: undefined;
  // LiveMatch: undefined;
  // StoryViewer: { stories: Array<{ id: string; name: string; avatar: string; imageUrl: string; duration?: number }>; initialIndex: number };
  // QRCode: { screen?: 'myCode' | 'scan' };
  // GroupsList: undefined;
  // GroupChat: { groupId: string; groupName: string; groupEmoji: string; groupImage?: string };
  // CreateGroup: undefined;
  // Call: { callType: 'voice' | 'video'; partnerName: string; partnerAvatar: string };
};

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator<RootStackParamList>();

function TabNavigator() {
  return (
    <Tab.Navigator
      initialRouteName="Feed"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName = 'compass';
          if (route.name === 'Feed') iconName = focused ? 'compass' : 'compass-outline';
          else if (route.name === 'Chats') iconName = focused ? 'chatbubble' : 'chatbubble-outline';
          else if (route.name === 'Discover') iconName = focused ? 'sparkles' : 'sparkles-outline';
          else if (route.name === 'Profile') iconName = focused ? 'person' : 'person-outline';
          return <Ionicons name={iconName as any} size={size} color={color} />;
        },
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.text.tertiary,
        tabBarStyle: { backgroundColor: Colors.background, borderTopColor: Colors.border, borderTopWidth: 0.5, height: 60, paddingBottom: 6, paddingTop: 6 },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '500' },
      })}
    >
      <Tab.Screen name="Feed" component={FeedScreen} options={{ tabBarLabel: 'Vibe' }} />
      <Tab.Screen name="Chats" component={ChatListScreen} options={{ tabBarLabel: 'Chats' }} />
      <Tab.Screen name="Discover" component={DiscoverScreen} options={{ tabBarLabel: 'Discover' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarLabel: 'Profile' }} />
    </Tab.Navigator>
  );
}

export default function AppNavigator({ user }: { user: any }) {
  return (
    <Stack.Navigator
      initialRouteName={user ? "MainTabs" : "SignUp"}
      screenOptions={{
        headerShown: false,
        animation: Platform.OS === 'ios' ? 'default' : 'fade',
        animationDuration: 200,
        gestureEnabled: true,
        presentation: 'card',
        contentStyle: { backgroundColor: Colors.background },
      }}
    >
      <Stack.Screen name="SignUp" component={SignUpScreen} options={{ animation: Platform.OS === 'ios' ? 'default' : 'slide_from_bottom', animationDuration: 200, contentStyle: { backgroundColor: Colors.background } }} />
      <Stack.Screen name="Login" component={LoginScreen} options={{ animation: Platform.OS === 'ios' ? 'default' : 'slide_from_bottom', animationDuration: 200, contentStyle: { backgroundColor: Colors.background } }} />
      <Stack.Screen name="ProfileSetup" component={ProfileSetupScreen} options={{ animation: Platform.OS === 'ios' ? 'default' : 'slide_from_right', animationDuration: 200, contentStyle: { backgroundColor: Colors.background } }} />
      <Stack.Screen name="MainTabs" component={TabNavigator} />
      <Stack.Screen name="Conversation" component={ConversationScreen} options={{ animationDuration: 200, contentStyle: { backgroundColor: Colors.background } }} />
      <Stack.Screen name="UserProfile" component={ProfileScreen} options={{ animation: Platform.OS === 'ios' ? 'default' : 'slide_from_right', animationDuration: 200, contentStyle: { backgroundColor: Colors.background } }} />
      <Stack.Screen name="Comments" component={CommentsScreen} options={{ animation: 'slide_from_bottom' }} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
      <Stack.Screen name="FriendRequests" component={FriendRequestsScreen} />

      {/* HIDDEN SCREENS - Uncomment when ready to build these features */}
      {/* <Stack.Screen name="Notifications" component={NotificationsScreen} /> */}
      {/* <Stack.Screen name="LiveMatch" component={LiveMatchScreen} /> */}
      {/* <Stack.Screen name="StoryViewer" component={StoryViewerScreen} options={{ animation: 'fade', contentStyle: { backgroundColor: '#000000' } }} /> */}
      {/* <Stack.Screen name="QRCode" component={QRCodeScreen} /> */}
      {/* <Stack.Screen name="GroupsList" component={GroupsListScreen} /> */}
      {/* <Stack.Screen name="GroupChat" component={GroupChatScreen} /> */}
      {/* <Stack.Screen name="CreateGroup" component={CreateGroupScreen} /> */}
      {/* <Stack.Screen name="FriendsList" component={FriendsListScreen} /> */}
      {/* <Stack.Screen name="SuggestionsList" component={SuggestionsListScreen} /> */}
      {/* <Stack.Screen name="Call" component={CallScreen} options={{ animation: 'fade', contentStyle: { backgroundColor: '#0a0a0a' } }} /> */}
    </Stack.Navigator>
  );
}