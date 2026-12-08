import React, { useState, useRef, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Alert, Image, Modal, TextInput, Pressable, ScrollView, Platform, Dimensions, ActivityIndicator, Share } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRoute, useNavigation, useFocusEffect } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { Colors } from '../theme/colors';
import { logout } from '../services/authService';
import { auth, db } from '../firebase/config';
import { doc, setDoc, getDoc, collection, query, where, getDocs, serverTimestamp } from 'firebase/firestore';
import { updateUserProfile, sendVibeRequest, cancelVibeRequest, acceptVibeRequest } from '../services/userService';
import { deleteAccount } from '../services/accountService';
import ProfileHeader from '../components/profile/ProfileHeader';
import ProfileTabs from '../components/profile/ProfileTabs';
import Toast, { ToastType } from '../components/Toast';

const { width, height } = Dimensions.get('window');
const sh = height;

const REPORT_REASONS = [
  'Harassment or bullying', 'Spam', 'Inappropriate content', 'Fake account / impersonation', 'Other',
];

export default function ProfileScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const [activeTab, setActiveTab] = useState<'posts' | 'media' | 'saved'>('posts');
  const fadeAnim = useRef(new Animated.Value(0)).current;
  
  // Connection States
  const [connectionStatus, setConnectionStatus] = useState<'none' | 'sent' | 'received' | 'connected'>('none');
  const [checkingConnection, setCheckingConnection] = useState(true);
  
  const [fullscreenImage, setFullscreenImage] = useState<string | null>(null);
  const [showEditProfile, setShowEditProfile] = useState(false);
  
  const [editName, setEditName] = useState('');
  const [editBio, setEditBio] = useState('');
  const [editRightNow, setEditRightNow] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [editInterests, setEditInterests] = useState('');
  const [editAvatar, setEditAvatar] = useState<string | null>(null);
  
  const [profileData, setProfileData] = useState<any>(null);
  const [userPosts, setUserPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [showMenu, setShowMenu] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportText, setReportText] = useState('');
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [isBlocking, setIsBlocking] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<ToastType>('info');

  const showToast = (message: string, type: ToastType = 'info') => {
    setToastMessage(message);
    setToastType(type);
    setToastVisible(true);
  };

  const userId = route.params?.userId || auth.currentUser?.uid;
  const isOwnProfile = userId === auth.currentUser?.uid;

  // Use Focus Effect to refresh the profile every time we open it
  useFocusEffect(
    useCallback(() => {
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();
      loadProfile();
    }, [userId])
  );

  const loadProfile = async () => {
    setLoading(true);
    setCheckingConnection(true);
    try {
      // 1. Load Target Profile
      const userDoc = await getDoc(doc(db, 'users', userId));
      
      if (userDoc.exists()) {
        const data = userDoc.data();
        setProfileData({
          name: data.displayName || 'User',
          username: `@${data.displayName?.toLowerCase().replace(/\s/g, '') || 'user'}`,
          avatar: data.photoURL || 'https://i.pravatar.cc/300?img=1',
          bio: data.bio || 'No bio yet.',
          rightNow: data.rightNow || '',
          location: data.location || '',
          interests: data.interests || [],
          stats: { friends: data.connections?.length || 0, boosts: 0, conversations: 0, communities: 0 },
        });
      } else {
        // 🚨 SELF-HEALING: Document doesn't exist. Create a blank one.
        console.log('SELF-HEALING: Creating missing profile for', userId);
        
        const newProfile = {
          uid: userId,
          displayName: 'User',
          email: auth.currentUser?.email || '',
          photoURL: '',
          bio: 'No bio yet.',
          rightNow: '',
          location: '',
          interests: [],
          connections: [],
          sentVibes: [],
          pendingVibes: [],
          createdAt: serverTimestamp(),
        };
        
        await setDoc(doc(db, 'users', userId), newProfile);
        
        setProfileData({
          name: 'User',
          username: '@user',
          avatar: 'https://i.pravatar.cc/300?img=1',
          bio: 'No bio yet.',
          rightNow: '',
          location: '',
          interests: [],
          stats: { friends: 0, boosts: 0, conversations: 0, communities: 0 },
        });
      }

      // 2. Load Connection Status (if not own profile)
      if (!isOwnProfile && auth.currentUser) {
        const myDoc = await getDoc(doc(db, 'users', auth.currentUser.uid));
        if (myDoc.exists()) {
          const myData = myDoc.data();
          if (myData.connections?.includes(userId)) setConnectionStatus('connected');
          else if (myData.sentVibes?.includes(userId)) setConnectionStatus('sent');
          else if (myData.pendingVibes?.includes(userId)) setConnectionStatus('received');
          else setConnectionStatus('none');
        }
      }

      // 3. Load User Posts
      const postsQuery = query(collection(db, 'posts'), where('userId', '==', userId));
      const postsSnap = await getDocs(postsQuery);
      const postsData = postsSnap.docs.map(d => {
        const p = d.data();
        return {
          id: d.id, content: p.content, image: p.imageUrl,
          likes: p.likes || 0, comments: p.commentCount || 0,
          time: p.createdAt ? 'Just now' : 'Recently',
        };
      }).sort((a, b) => b.time.localeCompare(a.time));
      
      setUserPosts(postsData);
    } catch (e) {
      console.log('ERROR LOADING PROFILE:', e);
    } finally {
      setLoading(false);
      setCheckingConnection(false);
    }
  };

  const handleConnectionAction = async () => {
    if (isOwnProfile) return;
    
    if (connectionStatus === 'none') {
      setConnectionStatus('sent');
      showToast('Vibe request sent!', 'success');
      await sendVibeRequest(userId);
    } else if (connectionStatus === 'sent') {
      setConnectionStatus('none');
      showToast('Vibe request cancelled', 'info');
      await cancelVibeRequest(userId);
    } else if (connectionStatus === 'received') {
      setConnectionStatus('connected');
      showToast('You are now connected!', 'success');
      await acceptVibeRequest(userId);
    } else if (connectionStatus === 'connected') {
      navigation.navigate('Conversation', { chatId: userId, name: profileData.name, avatar: profileData.avatar, online: true });
    }
  };

  const handleShareProfile = async () => {
    try {
      await Share.share({
        message: `Check out ${profileData.name}'s profile on RivalBook! https://rivalbook.app/u/${userId}`,
      });
    } catch (error) {
      console.log('Error sharing:', error);
    }
  };

  const openEditProfile = () => {
    setTimeout(() => {
      setEditName(profileData.name);
      setEditBio(profileData.bio);
      setEditRightNow(profileData.rightNow);
      setEditLocation(profileData.location);
      setEditAvatar(profileData.avatar);
      setEditInterests((profileData.interests || []).join(', '));
      setShowEditProfile(true);
    }, 300);
  };

  const handlePickAvatar = async () => {
    const p = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!p.granted) { showToast('Permission needed to access photos', 'error'); return; }
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'] as any, quality: 0.8 });
    if (!r.canceled && r.assets[0]) setEditAvatar(r.assets[0].uri);
  };

  const handleSaveProfile = async () => {
    setIsSaving(true);
    const newInterests = editInterests.split(',').map(s => s.trim()).filter(Boolean);

    setProfileData((prev: any) => ({
      ...prev, name: editName.trim() || prev.name, bio: editBio.trim() || prev.bio,
      rightNow: editRightNow.trim(), location: editLocation.trim() || prev.location,
      avatar: editAvatar || prev.avatar, interests: newInterests,
    }));

    try {
      if (auth.currentUser) {
        await updateUserProfile(auth.currentUser.uid, {
          displayName: editName.trim() || profileData.name,
          bio: editBio.trim() || profileData.bio,
          photoURL: editAvatar || profileData.avatar,
          interests: newInterests,
          rightNow: editRightNow.trim(),
          location: editLocation.trim() || profileData.location,
        });
        showToast('Profile updated successfully!', 'success');
      }
    } catch (error) {
      showToast('Could not update profile.', 'error');
    }

    setIsSaving(false);
    setShowEditProfile(false);
  };

  const handleMenuPress = () => setShowMenu(true);

  const handleReportPress = () => {
    setShowMenu(false);
    setTimeout(() => { setReportReason(''); setReportText(''); setShowReportModal(true); }, 300);
  };

  const handleSubmitReport = async () => {
    if (!reportReason) { Alert.alert('Select a reason', 'Please choose why you\'re reporting this account.'); return; }
    try {
      await setDoc(doc(collection(db, 'reports')), {
        reportedUserId: userId,
        reportedBy: auth.currentUser?.uid || 'anonymous',
        reason: reportReason,
        details: reportText.trim() || '',
        createdAt: serverTimestamp(),
        status: 'pending',
      });
      setShowReportModal(false);
      showToast('Report submitted. Thank you.', 'success');
    } catch (error) {
      showToast('Could not submit report.', 'error');
    }
  };

  const handleBlockPress = () => {
    setShowMenu(false);
    setTimeout(() => setShowBlockModal(true), 300);
  };

  const handleConfirmBlock = async () => {
    setIsBlocking(true);
    try {
      if (!auth.currentUser) return;
      const blockRef = doc(db, 'users', auth.currentUser.uid, 'blockedUsers', userId);
      await setDoc(blockRef, { blockedUserId: userId, blockedAt: serverTimestamp() });
      setShowBlockModal(false);
      showToast(`${profileData.name} has been blocked.`, 'info');
      setTimeout(() => navigation.goBack(), 1000);
    } catch (error) {
      showToast('Could not block user.', 'error');
    } finally {
      setIsBlocking(false);
    }
  };

  const executeDeleteAccount = async () => {
    setDeleting(true);
    const res = await deleteAccount();
    setDeleting(false);
    
    if (res.ok) {
      setShowDeleteModal(false);
      navigation.getParent()?.reset({ index: 0, routes: [{ name: 'SignUp' }] });
    } else if (res.requiresReauth) {
      setShowDeleteModal(false);
      Alert.alert('Session Expired', res.error, [
        { text: 'Sign Out', onPress: async () => { await logout(); navigation.getParent()?.reset({ index: 0, routes: [{ name: 'SignUp' }] }); } }
      ]);
    } else {
      showToast(res.error || 'Could not delete account.', 'error');
    }
  };

  const getConnectionButton = () => {
    if (isOwnProfile) {
      return { label: 'Find People', icon: 'search', action: () => navigation.navigate('MainTabs', { screen: 'Discover' }), style: st.primaryAction, textStyle: st.primaryActionText };
    }
    if (checkingConnection) {
      return { label: 'Checking...', icon: 'time-outline', action: () => {}, style: st.secondaryAction, textStyle: st.secondaryActionText };
    }
    if (connectionStatus === 'connected') {
      return { label: 'Message', icon: 'chatbubble', action: handleConnectionAction, style: st.primaryAction, textStyle: st.primaryActionText };
    }
    if (connectionStatus === 'sent') {
      return { label: 'Vibe Sent', icon: 'flash', action: handleConnectionAction, style: st.secondaryAction, textStyle: st.secondaryActionText };
    }
    if (connectionStatus === 'received') {
      return { label: 'Accept Vibe', icon: 'checkmark', action: handleConnectionAction, style: st.primaryAction, textStyle: st.primaryActionText };
    }
    return { label: 'Send Vibe', icon: 'flash-outline', action: handleConnectionAction, style: st.primaryAction, textStyle: st.primaryActionText };
  };

  const connBtn = getConnectionButton();

  if (loading) {
    return (
      <SafeAreaView style={[st.safe, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </SafeAreaView>
    );
  }

  if (!profileData) return null;

  return (
    <SafeAreaView style={st.safe} edges={['top', 'bottom']}>
      <Toast visible={toastVisible} message={toastMessage} type={toastType} onHide={() => setToastVisible(false)} />

      <Animated.ScrollView style={[st.container, { opacity: fadeAnim }]} showsVerticalScrollIndicator={false}>
        
        <ProfileHeader 
          avatar={profileData.avatar} 
          username={profileData.username} 
          bio={profileData.bio} 
          rightNow={profileData.rightNow} 
          stats={{ posts: userPosts.length, friends: profileData.stats.friends, boosts: profileData.stats.boosts }} 
          onEditProfile={isOwnProfile ? openEditProfile : undefined} 
          onShareProfile={handleShareProfile}
        />

        <View style={st.actions}>
          <TouchableOpacity 
            style={connBtn.style} 
            onPress={connBtn.action} 
            activeOpacity={0.8}
            disabled={checkingConnection}
          >
            <Ionicons name={connBtn.icon as any} size={18} color={connectionStatus === 'sent' ? Colors.text.secondary : '#FFFFFF'} />
            <Text style={connBtn.textStyle} numberOfLines={1}>{connBtn.label}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={st.iconAction} activeOpacity={0.7} onPress={handleMenuPress}>
            <Ionicons name="ellipsis-horizontal" size={20} color={Colors.text.secondary} />
          </TouchableOpacity>
        </View>

        {profileData.interests && profileData.interests.length > 0 && (
          <View style={st.interestsRow}>
            {profileData.interests.map((interest: string, i: number) => (
              <View key={i} style={st.interestTag}><Text style={st.interestText}>{interest}</Text></View>
            ))}
          </View>
        )}

        <View style={st.statsRow}>
          <View style={st.stat}><Text style={st.statNumber}>{profileData.stats.conversations || 0}</Text><Text style={st.statLabel}>Conversations</Text></View>
          <View style={st.statDivider} />
          <View style={st.stat}><Text style={st.statNumber}>{profileData.stats.friends}</Text><Text style={st.statLabel}>Connections</Text></View>
          <View style={st.statDivider} />
          <View style={st.stat}><Text style={st.statNumber}>{profileData.stats.communities || 0}</Text><Text style={st.statLabel}>Communities</Text></View>
        </View>

        <ProfileTabs activeTab={activeTab} onTabChange={setActiveTab} counts={{ posts: userPosts.length, media: 0, saved: 0 }} />
        
        {activeTab === 'posts' && (
          <View style={st.postsContainer}>
            {userPosts.length > 0 ? userPosts.map(post => (
              <View key={post.id} style={st.postCard}>
                <Text style={st.postContent}>{post.content}</Text>
                {post.image && <TouchableOpacity onPress={() => setFullscreenImage(post.image)}><Image source={{ uri: post.image }} style={st.postImage} /></TouchableOpacity>}
                <View style={st.postFooter}>
                  <Text style={st.postTime}>{post.time}</Text>
                  <View style={st.postActions}>
                    <TouchableOpacity style={st.postAction}><Ionicons name="heart-outline" size={14} color={Colors.text.quaternary} /><Text style={st.postActionText}>{post.likes}</Text></TouchableOpacity>
                    <TouchableOpacity style={st.postAction}><Ionicons name="chatbubble-outline" size={14} color={Colors.text.quaternary} /><Text style={st.postActionText}>{post.comments}</Text></TouchableOpacity>
                  </View>
                </View>
              </View>
            )) : (
              <View style={st.emptyTab}>
                <Ionicons name="moon-outline" size={48} color={Colors.text.tertiary} />
                <Text style={st.emptyText}>This is your space</Text>
                <Text style={st.emptySub}>Share a moment whenever you feel like it 🌙</Text>
              </View>
            )}
          </View>
        )}

        {activeTab === 'media' && (
          <View style={st.emptyTab}><Ionicons name="images-outline" size={48} color={Colors.text.tertiary} /><Text style={st.emptyText}>Your memories will appear here</Text></View>
        )}
        
        {activeTab === 'saved' && (
          <View style={st.emptyTab}><Ionicons name="bookmark-outline" size={48} color={Colors.text.tertiary} /><Text style={st.emptyText}>Save things that feel like you ✨</Text></View>
        )}

        <View style={st.bottomPadding} />
      </Animated.ScrollView>

      <Modal visible={!!fullscreenImage} transparent animationType="fade"><View style={st.fsOverlay}><TouchableOpacity style={st.fsClose} onPress={() => setFullscreenImage(null)}><Ionicons name="close" size={30} color="#FFF" /></TouchableOpacity>{fullscreenImage && <ScrollView style={st.fsScroll} contentContainerStyle={st.fsScrollContent} maximumZoomScale={5} minimumZoomScale={1} bouncesZoom><Image source={{ uri: fullscreenImage }} style={st.fsImage} resizeMode="contain" /></ScrollView>}</View></Modal>

      <Modal visible={showEditProfile} transparent animationType="slide"><Pressable style={st.modalOver} onPress={() => setShowEditProfile(false)}><View style={st.modal}><View style={st.modalHead}><TouchableOpacity onPress={() => setShowEditProfile(false)}><Ionicons name="close" size={24} color={Colors.text.primary} /></TouchableOpacity><Text style={st.modalTitle}>Edit Profile</Text><TouchableOpacity onPress={handleSaveProfile} style={st.saveBtn} disabled={isSaving}><Text style={st.saveBtnT}>{isSaving ? 'Saving...' : 'Save 🌙'}</Text></TouchableOpacity></View><ScrollView contentContainerStyle={st.modalBody}><TouchableOpacity style={st.avatarPicker} onPress={handlePickAvatar}><Image source={{ uri: editAvatar || profileData.avatar }} style={st.editAvatar} /><View style={st.avatarOverlay}><Ionicons name="camera" size={24} color="#FFF" /></View></TouchableOpacity><Text style={st.inputLabel}>Name</Text><TextInput style={st.modalInput} value={editName} onChangeText={setEditName} placeholder="Your name" placeholderTextColor={Colors.text.tertiary} /><Text style={st.inputLabel}>Bio</Text><TextInput style={[st.modalInput, st.textArea]} value={editBio} onChangeText={setEditBio} placeholder="Tell people about yourself" placeholderTextColor={Colors.text.tertiary} multiline maxLength={150} /><Text style={st.inputLabel}>Right Now</Text><TextInput style={st.modalInput} value={editRightNow} onChangeText={setEditRightNow} placeholder="What are you up to right now?" placeholderTextColor={Colors.text.tertiary} /><Text style={st.inputLabel}>Comfort Tags</Text><TextInput style={st.modalInput} value={editInterests} onChangeText={setEditInterests} placeholder="Late-night thinker, Music lover" placeholderTextColor={Colors.text.tertiary} /><Text style={st.inputLabel}>Location</Text><TextInput style={st.modalInput} value={editLocation} onChangeText={setEditLocation} placeholder="Where are you based?" placeholderTextColor={Colors.text.tertiary} /></ScrollView></View></Pressable></Modal>

      <Modal visible={showMenu} transparent animationType="fade">
        <Pressable style={st.modalOver} onPress={() => setShowMenu(false)}>
          <View style={st.menuSheet}>
            <View style={st.menuHandle} />
            <Text style={st.menuTitle}>{isOwnProfile ? 'Settings' : 'Options'}</Text>

            {isOwnProfile ? (
              <>
                <TouchableOpacity style={st.menuOptionDanger} onPress={async () => {
                  setShowMenu(false);
                  try { await logout(); navigation.getParent()?.reset({ index: 0, routes: [{ name: 'SignUp' }] }); } 
                  catch (e) { showToast('Could not log out.', 'error'); }
                }}>
                  <View style={[st.menuIcon, { backgroundColor: '#FF2D55' + '15' }]}><Ionicons name="log-out-outline" size={22} color="#FF2D55" /></View>
                  <View style={{ flex: 1 }}><Text style={st.menuOptionTitleDanger}>Log Out</Text><Text style={st.menuOptionSubDanger}>Sign out of your account</Text></View>
                  <Ionicons name="chevron-forward" size={18} color="#FF2D55" />
                </TouchableOpacity>

                <TouchableOpacity style={st.menuOptionDanger} onPress={() => { setShowMenu(false); setTimeout(() => setShowDeleteModal(true), 300); }}>
                  <View style={[st.menuIcon, { backgroundColor: '#FF2D55' + '15' }]}><Ionicons name="trash-outline" size={22} color="#FF2D55" /></View>
                  <View style={{ flex: 1 }}><Text style={st.menuOptionTitleDanger}>Delete Account</Text><Text style={st.menuOptionSubDanger}>Permanently delete your account and data</Text></View>
                  <Ionicons name="chevron-forward" size={18} color="#FF2D55" />
                </TouchableOpacity>
              </>
            ) : (
              <>
                <TouchableOpacity style={st.menuOption} onPress={handleReportPress}>
                  <View style={[st.menuIcon, { backgroundColor: '#FF9500' + '15' }]}><Ionicons name="flag-outline" size={22} color="#FF9500" /></View>
                  <View style={{ flex: 1 }}><Text style={st.menuOptionTitle}>Report</Text><Text style={st.menuOptionSub}>Let us know if something feels off</Text></View>
                  <Ionicons name="chevron-forward" size={18} color={Colors.text.tertiary} />
                </TouchableOpacity>
                <TouchableOpacity style={st.menuOptionDanger} onPress={handleBlockPress}>
                  <View style={[st.menuIcon, { backgroundColor: '#FF2D55' + '15' }]}><Ionicons name="ban-outline" size={22} color="#FF2D55" /></View>
                  <View style={{ flex: 1 }}><Text style={st.menuOptionTitleDanger}>Block</Text><Text style={st.menuOptionSubDanger}>Remove them from your space quietly</Text></View>
                  <Ionicons name="chevron-forward" size={18} color="#FF2D55" />
                </TouchableOpacity>
              </>
            )}

            <TouchableOpacity style={st.menuCancel} onPress={() => setShowMenu(false)}>
              <Text style={st.menuCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>

      <Modal visible={showReportModal} transparent animationType="slide">
        <Pressable style={st.modalOver} onPress={() => setShowReportModal(false)}>
          <View style={st.modal}>
            <View style={st.modalHead}>
              <TouchableOpacity onPress={() => setShowReportModal(false)}><Ionicons name="close" size={24} color={Colors.text.primary} /></TouchableOpacity>
              <Text style={st.modalTitle}>Report @{profileData.username}</Text>
              <TouchableOpacity onPress={handleSubmitReport}><Text style={{ color: Colors.primary, fontWeight: '600', fontSize: 15 }}>Send</Text></TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={st.modalBody}>
              <Text style={st.reportPrompt}>What's happening? Your report is anonymous.</Text>
              {REPORT_REASONS.map(reason => (
                <TouchableOpacity key={reason} style={[st.reportOption, reportReason === reason && st.reportOptionOn]} onPress={() => setReportReason(reason)}>
                  <Ionicons name={reportReason === reason ? 'radio-button-on' : 'radio-button-off'} size={20} color={reportReason === reason ? Colors.primary : Colors.text.tertiary} />
                  <Text style={[st.reportOptionText, reportReason === reason && st.reportOptionTextOn]}>{reason}</Text>
                </TouchableOpacity>
              ))}
              <Text style={st.reportExtraLabel}>Want to tell us more?</Text>
              <TextInput style={[st.modalInput, st.textArea]} value={reportText} onChangeText={setReportText} placeholder="Optional — any details that help us understand..." placeholderTextColor={Colors.text.tertiary} multiline maxLength={300} />
            </ScrollView>
          </View>
        </Pressable>
      </Modal>

      <Modal visible={showBlockModal} transparent animationType="fade">
        <Pressable style={st.modalOver} onPress={() => setShowBlockModal(false)}>
          <View style={st.blockSheet}>
            <View style={st.menuHandle} />
            <Text style={st.blockTitle}>Block @{profileData.username}?</Text>
            <Text style={st.blockBody}>We'll make sure they can't find you here anymore.{'\n'}No confrontation. No awkwardness.</Text>
            <TouchableOpacity style={st.blockConfirmBtn} onPress={handleConfirmBlock} disabled={isBlocking}>
              <Text style={st.blockConfirmText}>{isBlocking ? 'Blocking...' : 'Block'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={st.blockCancelBtn} onPress={() => setShowBlockModal(false)}>
              <Text style={st.blockCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>

      <Modal visible={showDeleteModal} transparent animationType="fade">
        <Pressable style={st.modalOver} onPress={() => setShowDeleteModal(false)}>
          <View style={st.blockSheet}>
            <View style={st.menuHandle} />
            <Text style={st.blockTitle}>Delete Account?</Text>
            <Text style={st.blockBody}>
              This will permanently delete your profile, posts, comments, and messages. This action cannot be undone.
            </Text>
            <TouchableOpacity style={st.blockConfirmBtn} disabled={deleting} onPress={executeDeleteAccount}>
              <Text style={st.blockConfirmText}>{deleting ? 'Deleting...' : 'Delete My Account'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={st.blockCancelBtn} onPress={() => setShowDeleteModal(false)}>
              <Text style={st.blockCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1, backgroundColor: Colors.background },
  interestsRow: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, gap: 6, marginTop: sh * 0.01, marginBottom: sh * 0.003 },
  interestTag: { backgroundColor: Colors.primary + '12', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14, borderWidth: 0.5, borderColor: Colors.primary + '30' },
  interestText: { color: Colors.primary, fontSize: 12, fontWeight: '500' },
  actions: { flexDirection: 'row', paddingHorizontal: 16, paddingTop: sh * 0.01, paddingBottom: 0, gap: 10, alignItems: 'center' },
  primaryAction: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.primary, paddingVertical: 13, borderRadius: 24, gap: 8, ...Colors.glow.subtle },
  primaryActionText: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
  secondaryAction: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.card, paddingVertical: 13, borderRadius: 24, gap: 6, borderWidth: 0.5, borderColor: Colors.border },
  secondaryActionText: { color: Colors.text.secondary, fontSize: 15, fontWeight: '500' },
  iconAction: { width: 46, height: 46, borderRadius: 23, backgroundColor: Colors.card, justifyContent: 'center', alignItems: 'center', borderWidth: 0.5, borderColor: Colors.border },
  statsRow: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 16, justifyContent: 'space-around', alignItems: 'center' },
  stat: { alignItems: 'center', flex: 1 },
  statNumber: { color: Colors.text.primary, fontSize: 20, fontWeight: '700' },
  statLabel: { color: Colors.text.quaternary, fontSize: 11, marginTop: 6 },
  statDivider: { width: 0.5, height: 30, backgroundColor: Colors.border },
  postsContainer: { paddingHorizontal: 16, paddingTop: 4, gap: 10 },
  postCard: { backgroundColor: Colors.card, borderRadius: 16, padding: 18, marginBottom: 2, borderWidth: 0.5, borderColor: Colors.border },
  postContent: { color: Colors.text.primary, fontSize: 14, lineHeight: 21, marginBottom: 14 },
  postImage: { width: '100%', height: 200, borderRadius: 12, marginBottom: 10 },
  postFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  postTime: { color: Colors.text.quaternary, fontSize: 11 },
  postActions: { flexDirection: 'row', gap: 18 },
  postAction: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  postActionText: { color: Colors.text.quaternary, fontSize: 11 },
  emptyTab: { alignItems: 'center', paddingTop: 60 },
  emptyText: { color: Colors.text.primary, fontSize: 16, fontWeight: '600', marginTop: 12 },
  emptySub: { color: Colors.text.tertiary, fontSize: 13, marginTop: 4 },
  bottomPadding: { height: 50 },
  fsOverlay: { flex: 1, backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' },
  fsClose: { position: 'absolute', top: 50, left: 20, zIndex: 10, padding: 8 },
  fsScroll: { flex: 1, width: '100%' },
  fsScrollContent: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  fsImage: { width: width, height: height * 0.85 },
  modalOver: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modal: { backgroundColor: Colors.background, borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '90%' },
  modalHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  modalTitle: { color: Colors.text.primary, fontSize: 17, fontWeight: '700' },
  saveBtn: { backgroundColor: Colors.primary, paddingHorizontal: 20, paddingVertical: 8, borderRadius: 16, ...Colors.glow.subtle },
  saveBtnT: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  modalBody: { padding: 20, paddingBottom: 40 },
  avatarPicker: { alignItems: 'center', marginBottom: 20 },
  editAvatar: { width: 100, height: 100, borderRadius: 50, borderWidth: 3, borderColor: Colors.primary },
  avatarOverlay: { position: 'absolute', bottom: 0, right: '30%', width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: Colors.background },
  inputLabel: { color: Colors.text.secondary, fontSize: 13, fontWeight: '600', marginBottom: 6, marginTop: 16 },
  modalInput: { backgroundColor: Colors.card, borderRadius: 14, paddingHorizontal: 16, paddingVertical: Platform.OS === 'ios' ? 14 : 12, color: Colors.text.primary, fontSize: 15, borderWidth: 0.5, borderColor: Colors.border },
  textArea: { height: 80, textAlignVertical: 'top' },
  menuSheet: { backgroundColor: Colors.background, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingTop: 12 },
  menuHandle: { width: 40, height: 4, backgroundColor: Colors.border, borderRadius: 2, alignSelf: 'center', marginBottom: 16 },
  menuTitle: { color: Colors.text.primary, fontSize: 18, fontWeight: '700', textAlign: 'center', marginBottom: 20 },
  menuOption: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.card, padding: 14, borderRadius: 16, marginBottom: 8, gap: 12 },
  menuOptionDanger: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FF2D55' + '08', padding: 14, borderRadius: 16, marginBottom: 8, gap: 12 },
  menuIcon: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
  menuOptionTitle: { color: Colors.text.primary, fontSize: 15, fontWeight: '600' },
  menuOptionSub: { color: Colors.text.tertiary, fontSize: 12, marginTop: 2 },
  menuOptionTitleDanger: { color: '#FF2D55', fontSize: 15, fontWeight: '600' },
  menuOptionSubDanger: { color: '#FF2D55' + '80', fontSize: 12, marginTop: 2 },
  menuCancel: { alignItems: 'center', paddingVertical: 12 },
  menuCancelText: { color: Colors.text.tertiary, fontSize: 15 },
  reportPrompt: { color: Colors.text.secondary, fontSize: 14, marginBottom: 20, lineHeight: 20 },
  reportOption: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, gap: 12, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  reportOptionOn: { backgroundColor: Colors.primary + '08', borderRadius: 12, paddingHorizontal: 12 },
  reportOptionText: { color: Colors.text.primary, fontSize: 15, flex: 1 },
  reportOptionTextOn: { color: Colors.primary, fontWeight: '600' },
  reportExtraLabel: { color: Colors.text.secondary, fontSize: 13, marginTop: 24, marginBottom: 8 },
  blockSheet: { backgroundColor: Colors.background, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingTop: 12, alignItems: 'center' },
  blockTitle: { color: Colors.text.primary, fontSize: 20, fontWeight: '700', marginTop: 8, marginBottom: 12 },
  blockBody: { color: Colors.text.secondary, fontSize: 14, textAlign: 'center', lineHeight: 22, marginBottom: 24 },
  blockConfirmBtn: { width: '100%', backgroundColor: '#FF2D55', paddingVertical: 16, borderRadius: 16, alignItems: 'center', marginBottom: 12 },
  blockConfirmText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  blockCancelBtn: { width: '100%', paddingVertical: 14, alignItems: 'center' },
  blockCancelText: { color: Colors.text.tertiary, fontSize: 15 },
});