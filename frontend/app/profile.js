import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  Platform,
  KeyboardAvoidingView,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { api, uploadImage } from '../services/api';
import { useApp } from '../context/AppContext';
import { BASE } from '../constants/config';
import { C, FONT } from '../constants/theme';
import { Btn, Field, Err } from '../components/ui';

const PHONE_RE = /^[6-9]\d{9}$/;

function resolveAvatar(avatarPath) {
  if (!avatarPath) return null;
  if (avatarPath.startsWith('/')) return `${BASE}${avatarPath}`;
  return avatarPath;
}

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const {
    session,
    updateSession,
    logout,
    switchRole,
    switchingRole,
    savedIds,
    savedAddress,
  } = useApp();

  const [orderCount, setOrderCount] = useState(0);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [pickedPhoto, setPickedPhoto] = useState(null);
  const [removeAvatar, setRemoveAvatar] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);

  const user = session?.user;
  const isSeller = user?.role === 'seller';
  const displayPhone = user?.phone || savedAddress?.phone || '';
  const avatarUri = pickedPhoto
    ? pickedPhoto.uri
    : removeAvatar
    ? null
    : resolveAvatar(user?.avatar);

  const initials = (user?.name || 'K')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');

  useFocusEffect(
    useCallback(() => {
      if (!session?.token) return;
      api('/api/orders', { token: session.token })
        .then((d) => setOrderCount((d.orders || []).length))
        .catch(() => {});
    }, [session?.token])
  );

  function startEdit() {
    setName(user?.name || '');
    setPhone(user?.phone || savedAddress?.phone || '');
    setPickedPhoto(null);
    setRemoveAvatar(false);
    setErrors({});
    setServerError('');
    setNotice('');
    setEditing(true);
  }

  function cancelEdit() {
    setPickedPhoto(null);
    setRemoveAvatar(false);
    setErrors({});
    setServerError('');
    setEditing(false);
  }

  async function pickAvatar() {
    setServerError('');
    if (Platform.OS !== 'web') {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert(
          'Permission needed',
          'Please allow photo library access to update your profile photo.'
        );
        return;
      }
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.85,
    });

    if (!result.canceled && result.assets?.[0]) {
      setPickedPhoto(result.assets[0]);
      setRemoveAvatar(false);
    }
  }

  async function handleSave() {
    if (saving) return;
    setServerError('');
    setNotice('');

    const next = {};
    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();

    if (trimmedName.length < 2) {
      next.name = 'Name must be at least 2 characters.';
    }
    if (trimmedPhone && !PHONE_RE.test(trimmedPhone)) {
      next.phone = 'Enter a valid 10-digit Indian mobile number.';
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSaving(true);
    try {
      let avatarPath = removeAvatar ? '' : user?.avatar || '';
      if (pickedPhoto) {
        avatarPath = await uploadImage(pickedPhoto, session?.token);
      }

      const data = await api('/api/auth/profile', {
        method: 'PATCH',
        body: {
          name: trimmedName,
          phone: trimmedPhone,
          avatar: avatarPath,
        },
        token: session?.token,
      });

      await updateSession({ token: data.token, user: data.user });
      setPickedPhoto(null);
      setRemoveAvatar(false);
      setEditing(false);
      setNotice('Profile updated.');
    } catch (err) {
      setServerError(err.message || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  }

  async function handleSwitch() {
    const nextRole = isSeller ? 'buyer' : 'seller';
    setServerError('');
    try {
      await switchRole(nextRole);
      if (router.canDismiss?.()) {
        router.dismissAll();
      }
      router.replace(nextRole === 'seller' ? '/(seller)' : '/(buyer)');
    } catch (err) {
      const msg = err?.message || 'Could not switch mode. Please try again.';
      setServerError(msg);
      if (Platform.OS !== 'web') {
        Alert.alert('Could not switch mode', msg);
      }
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View
        style={[
          styles.topBar,
          { paddingTop: Math.max(insets.top, 12) },
        ]}
      >
        <TouchableOpacity
          onPress={() => {
            if (router.canGoBack()) router.back();
            else router.replace(isSeller ? '/(seller)' : '/(buyer)');
          }}
          style={styles.backBtn}
          accessibilityLabel="Back"
        >
          <Ionicons name="arrow-back" size={20} color={C.ink} />
        </TouchableOpacity>
        <Text style={styles.pageTitle}>Profile</Text>
        <TouchableOpacity
          onPress={editing ? cancelEdit : startEdit}
          style={styles.editPill}
        >
          <Text style={styles.editPillText}>{editing ? 'Cancel' : 'Edit'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Err message={serverError} />
        {notice ? (
          <View style={styles.noticeBox}>
            <Text style={styles.noticeText}>{notice}</Text>
          </View>
        ) : null}

        {editing ? (
          <View style={styles.editCard}>
            <View style={styles.editAvatarWrap}>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={pickAvatar}
                style={styles.avatarTouch}
              >
                {avatarUri ? (
                  <Image
                    source={{ uri: avatarUri }}
                    style={styles.editAvatarImg}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={styles.editAvatarFallback}>
                    <Text style={styles.editAvatarInitials}>{initials}</Text>
                  </View>
                )}
                <View style={styles.camBadge}>
                  <Ionicons name="camera" size={14} color="#FFFFFF" />
                </View>
              </TouchableOpacity>

              <View style={styles.photoBtnRow}>
                <TouchableOpacity onPress={pickAvatar}>
                  <Text style={styles.photoLink}>Change photo</Text>
                </TouchableOpacity>
                {avatarUri ? (
                  <TouchableOpacity
                    onPress={() => {
                      setPickedPhoto(null);
                      setRemoveAvatar(true);
                    }}
                  >
                    <Text style={[styles.photoLink, { color: C.error }]}>
                      Remove photo
                    </Text>
                  </TouchableOpacity>
                ) : null}
              </View>
            </View>

            <Field
              label="Full name"
              value={name}
              onChangeText={setName}
              placeholder="Ananya Sharma"
              error={errors.name}
            />

            <Field
              label="Mobile number"
              value={phone}
              onChangeText={setPhone}
              placeholder="10-digit mobile number"
              keyboardType="phone-pad"
              maxLength={10}
              error={errors.phone}
            />

            <View style={styles.editActions}>
              <Btn
                title="Cancel"
                variant="secondary"
                disabled={saving}
                onPress={cancelEdit}
                style={styles.editBtnHalf}
              />
              <Btn
                title="Save changes"
                loading={saving}
                disabled={saving}
                onPress={handleSave}
                style={styles.editBtnHalf}
              />
            </View>
          </View>
        ) : (
          <>
            <View style={styles.profileCard}>
              <View style={styles.userRow}>
                <TouchableOpacity activeOpacity={0.85} onPress={startEdit}>
                  {avatarUri ? (
                    <Image
                      source={{ uri: avatarUri }}
                      style={styles.avatarImg}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={styles.avatar}>
                      <Text style={styles.avatarText}>{initials}</Text>
                    </View>
                  )}
                </TouchableOpacity>
                <View style={styles.userInfo}>
                  <Text style={styles.userName}>
                    {user?.name || 'Kalaghar Member'}
                  </Text>
                  {user?.email ? (
                    <Text style={styles.userSub}>{user.email}</Text>
                  ) : null}
                  {displayPhone ? (
                    <Text style={styles.userSub}>+91 {displayPhone}</Text>
                  ) : (
                    <TouchableOpacity onPress={startEdit}>
                      <Text style={styles.addPhoneLink}>+ Add mobile number</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>

              <View style={styles.impactBanner}>
                <Ionicons name="heart-half-outline" size={18} color={C.gold} />
                <Text style={styles.impactText}>
                  You support Indian artisans directly with 90% going straight to
                  makers.
                </Text>
              </View>
            </View>

            <View style={styles.menuCard}>
              <TouchableOpacity
                style={styles.menuRow}
                onPress={() =>
                  router.replace(
                    isSeller ? '/(seller)/orders' : '/(buyer)/orders'
                  )
                }
              >
                <Ionicons name="receipt-outline" size={20} color={C.primary} />
                <View style={styles.menuTextCol}>
                  <Text style={styles.menuTitle}>My orders</Text>
                  <Text style={styles.menuSub}>
                    {orderCount} {orderCount === 1 ? 'order' : 'orders'}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={C.muted} />
              </TouchableOpacity>

              <View style={styles.divider} />

              <TouchableOpacity
                style={styles.menuRow}
                onPress={() =>
                  Alert.alert(
                    'Saved address',
                    savedAddress
                      ? `${savedAddress.name}\n${savedAddress.line}, PIN ${savedAddress.pin}`
                      : 'Your checkout address will be saved automatically after your first order.'
                  )
                }
              >
                <Ionicons name="location-outline" size={20} color={C.primary} />
                <View style={styles.menuTextCol}>
                  <Text style={styles.menuTitle}>Saved addresses</Text>
                  <Text style={styles.menuSub} numberOfLines={1}>
                    {savedAddress
                      ? `${savedAddress.line}, ${savedAddress.pin}`
                      : 'No saved address yet'}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={C.muted} />
              </TouchableOpacity>

              <View style={styles.divider} />

              <TouchableOpacity
                style={styles.menuRow}
                onPress={() =>
                  Alert.alert(
                    'Saved crafts',
                    savedIds.length > 0
                      ? `You have ${savedIds.length} saved handmade item(s).`
                      : 'Tap the heart on any craft to save it here.'
                  )
                }
              >
                <Ionicons name="heart-outline" size={20} color={C.primary} />
                <View style={styles.menuTextCol}>
                  <Text style={styles.menuTitle}>Saved crafts</Text>
                  <Text style={styles.menuSub}>
                    {savedIds.length} handmade items
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={C.muted} />
              </TouchableOpacity>

              <View style={styles.divider} />

              <View style={styles.menuRow}>
                <Ionicons name="card-outline" size={20} color={C.primary} />
                <View style={styles.menuTextCol}>
                  <Text style={styles.menuTitle}>Payment methods</Text>
                  <Text style={styles.menuSub}>
                    Cash on delivery · UPI · Card
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.workshopCard}>
              <View style={styles.workshopText}>
                <Text style={styles.workshopTitle}>
                  {isSeller ? 'Buyer marketplace' : 'Artisan workshop'}
                </Text>
                <Text style={styles.workshopSub}>
                  {isSeller
                    ? 'Switch back to browse and buy crafts'
                    : 'Manage your listings and orders'}
                </Text>
              </View>
              <Btn
                title={isSeller ? 'Buyer mode' : 'Seller mode'}
                variant="ink"
                loading={switchingRole}
                disabled={switchingRole}
                onPress={handleSwitch}
                style={styles.switchBtn}
              />
            </View>

            <Btn title="Log out" variant="secondary" onPress={logout} />
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: C.bg,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 10,
    backgroundColor: C.bg,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageTitle: {
    fontFamily: FONT.displayBold,
    fontSize: 22,
    color: C.ink,
  },
  editPill: {
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  editPillText: {
    fontFamily: FONT.semibold,
    fontSize: 13,
    color: C.ink,
  },
  content: {
    padding: 16,
    paddingBottom: 36,
  },
  noticeBox: {
    backgroundColor: C.sageTint,
    borderRadius: 12,
    padding: 10,
    marginBottom: 12,
  },
  noticeText: {
    fontFamily: FONT.semibold,
    color: C.sageDeep,
    fontSize: 13,
    textAlign: 'center',
  },
  editCard: {
    backgroundColor: C.card,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: C.line,
  },
  editAvatarWrap: {
    alignItems: 'center',
    marginBottom: 18,
  },
  avatarTouch: {
    position: 'relative',
    marginBottom: 10,
  },
  editAvatarImg: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 2,
    borderColor: C.line,
  },
  editAvatarFallback: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: C.primaryTint,
    borderWidth: 2,
    borderColor: C.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editAvatarInitials: {
    fontFamily: FONT.displayBold,
    fontSize: 28,
    color: C.primary,
  },
  camBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: C.primary,
    borderWidth: 2,
    borderColor: C.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoBtnRow: {
    flexDirection: 'row',
    gap: 16,
  },
  photoLink: {
    fontFamily: FONT.semibold,
    fontSize: 13,
    color: C.primary,
  },
  editActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  editBtnHalf: {
    flex: 1,
  },
  profileCard: {
    backgroundColor: C.card,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: C.line,
    marginBottom: 14,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 14,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: C.primaryTint,
    borderWidth: 1,
    borderColor: C.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImg: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: C.line,
  },
  avatarText: {
    fontFamily: FONT.displayBold,
    fontSize: 20,
    color: C.primary,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontFamily: FONT.displayBold,
    fontSize: 20,
    color: C.ink,
    marginBottom: 2,
  },
  userSub: {
    fontFamily: FONT.body,
    fontSize: 13,
    color: C.muted,
  },
  addPhoneLink: {
    fontFamily: FONT.semibold,
    fontSize: 12,
    color: C.primary,
    marginTop: 2,
  },
  impactBanner: {
    backgroundColor: C.goldTint,
    borderRadius: 14,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  impactText: {
    flex: 1,
    fontFamily: FONT.semibold,
    fontSize: 13,
    color: C.ink,
    lineHeight: 18,
  },
  menuCard: {
    backgroundColor: C.card,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: C.line,
    marginBottom: 14,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
  },
  menuTextCol: {
    flex: 1,
  },
  menuTitle: {
    fontFamily: FONT.semibold,
    fontSize: 14,
    color: C.ink,
  },
  menuSub: {
    fontFamily: FONT.body,
    fontSize: 12,
    color: C.muted,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: C.line,
  },
  workshopCard: {
    backgroundColor: C.card,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: C.line,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 16,
  },
  workshopText: {
    flex: 1,
  },
  workshopTitle: {
    fontFamily: FONT.bold,
    fontSize: 14,
    color: C.ink,
  },
  workshopSub: {
    fontFamily: FONT.body,
    fontSize: 12,
    color: C.muted,
    marginTop: 2,
  },
  switchBtn: {
    minHeight: 40,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 999,
  },
});
