import React, { useState } from 'react';
import { View, StyleSheet, SafeAreaView, StatusBar } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Colors } from '../theme/colors';
import CommunityHeader from '../components/community/CommunityHeader';
import CommunityTabs, { CommunityTab } from '../components/community/CommunityTabs';
import CommunityChat from '../components/community/CommunityChat';
import CommunityFeed from '../components/community/CommunityFeed';
import MembersList from '../components/community/MembersList';
import { useCommunityActivityCue } from '../hooks/useRetentionHooks';

interface RouteParams {
  communityId: string; name: string; description: string; icon: string;
  coverImage?: string; memberCount: number; onlineCount: number;
  type: 'public' | 'private'; isJoined?: boolean; isPending?: boolean;
}

const CommunityDetailScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const params = route.params as RouteParams;

  const [activeTab, setActiveTab] = useState<CommunityTab>('chat');
  const [isJoined, setIsJoined] = useState(params.isJoined || false);
  const [isPending, setIsPending] = useState(params.isPending || false);
  const hasActivity = useCommunityActivityCue(params.communityId);

  const handleJoin = () => {
    if (params.type === 'public') {
      setIsJoined(true);
      // 🔥 No alert — silently join
    } else {
      setIsPending(true);
      // 🔥 No alert — silently request
    }
  };

  const handleBack = () => navigation.goBack();
  const handleShare = () => {};

  const renderContent = () => {
    if (!isJoined) return null;
    switch (activeTab) {
      case 'chat': return <CommunityChat />;
      case 'feed': return <CommunityFeed />;
      case 'members': return <MembersList />;
      default: return null;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.background} />
      <CommunityHeader name={params.name} description={params.description} icon={params.icon} coverImage={params.coverImage} memberCount={params.memberCount} onlineCount={params.onlineCount} isJoined={isJoined} isPending={isPending} type={params.type} onJoin={handleJoin} onBack={handleBack} onShare={handleShare} hasActivity={hasActivity} />
      {isJoined && (
        <>
          <CommunityTabs activeTab={activeTab} onTabChange={setActiveTab} />
          <View style={styles.contentContainer}>{renderContent()}</View>
        </>
      )}
    </SafeAreaView>
  );
};

export default CommunityDetailScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  contentContainer: { flex: 1 },
});