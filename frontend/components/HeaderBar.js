import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useApp } from '../context/AppContext';
import { C, FONT } from '../constants/theme';

export function HeaderBar({ sellerMode = false }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { session, switchRole, switchingRole } = useApp();

  const firstName =
    (session?.user?.name || 'Artisan').split(/[\s,]+/)[0] || 'Artisan';

  async function handleToggleMode() {
    try {
      await switchRole(sellerMode ? 'buyer' : 'seller');
    } catch {
      // Handled by global 401/error flow if session expired
    }
  }

  return (
    <View style={[styles.wrap, { paddingTop: Math.max(insets.top, 10) }]}>
      <View style={styles.left}>
        {sellerMode ? (
          <>
            <Text style={styles.workshopTitle} numberOfLines={1}>
              {firstName}'s workshop
            </Text>
            <Text style={styles.workshopSub}>Verified artisan</Text>
          </>
        ) : (
          <Text style={styles.brand}>Kalaghar</Text>
        )}
      </View>

      <View style={styles.right}>
        <TouchableOpacity
          activeOpacity={0.8}
          disabled={switchingRole}
          onPress={handleToggleMode}
          style={styles.modePill}
        >
          {switchingRole ? (
            <ActivityIndicator size="small" color={C.primary} />
          ) : (
            <Ionicons
              name={sellerMode ? 'bag-handle-outline' : 'storefront-outline'}
              size={14}
              color={C.primary}
            />
          )}
          <Text style={styles.modeText}>
            {sellerMode ? 'Buyer mode' : 'Seller mode'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => router.push('/profile')}
          style={styles.profileBtn}
          accessibilityLabel="Profile"
        >
          <Ionicons name="person-outline" size={17} color={C.ink} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: C.bg,
    paddingHorizontal: 16,
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  left: {
    flex: 1,
  },
  brand: {
    fontFamily: FONT.displayBold,
    fontSize: 25,
    color: C.ink,
    letterSpacing: -0.3,
  },
  workshopTitle: {
    fontFamily: FONT.displayBold,
    fontSize: 22,
    color: C.ink,
    letterSpacing: -0.3,
  },
  workshopSub: {
    fontFamily: FONT.body,
    fontSize: 12,
    color: C.muted,
    marginTop: 1,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  modeText: {
    fontFamily: FONT.semibold,
    fontSize: 12,
    color: C.ink,
  },
  profileBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
