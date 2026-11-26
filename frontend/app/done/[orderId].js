import React, { useEffect } from 'react';
import { View, Text, BackHandler, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { shortOrderId } from '../../utils/format';
import { C, FONT } from '../../constants/theme';
import { Btn } from '../../components/ui';

export default function DoneScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { orderId } = useLocalSearchParams();
  const shortCode = shortOrderId(orderId);

  function goToShop() {
    router.replace('/(buyer)');
  }

  function goToOrders() {
    router.replace('/(buyer)/orders');
  }

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      goToShop();
      return true;
    });
    return () => sub.remove();
  }, []);

  return (
    <View
      style={[
        styles.screen,
        { paddingTop: Math.max(insets.top, 16) },
      ]}
    >
      <Text style={styles.brandHeader}>Kalaghar</Text>

      <View style={styles.centerWrap}>
        <View style={styles.card}>
          <View style={styles.sealSquare}>
            <View style={styles.waxSeal}>
              <Ionicons name="checkmark" size={38} color={C.primary} />
            </View>
            <View style={[styles.confettiDot, { top: 22, left: 26, backgroundColor: C.gold }]} />
            <View style={[styles.confettiDot, { top: 30, right: 28, backgroundColor: C.primary }]} />
            <View style={[styles.confettiDot, { bottom: 26, left: 34, backgroundColor: C.sage }]} />
            <View style={[styles.confettiDot, { bottom: 24, right: 24, backgroundColor: C.gold }]} />
          </View>

          <Text style={styles.title}>Thank you!</Text>
          <Text style={styles.sub}>
            Order <Text style={styles.codeInline}>#{shortCode}</Text> is placed.
            The artisans have been notified.
          </Text>

          <Btn
            title="View my orders"
            onPress={goToOrders}
            style={styles.primaryBtn}
          />
          <Btn
            title="Keep shopping"
            variant="secondary"
            onPress={goToShop}
            style={styles.secondaryBtn}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: C.bg,
    paddingHorizontal: 16,
  },
  brandHeader: {
    fontFamily: FONT.displayBold,
    fontSize: 22,
    color: C.ink,
    textAlign: 'center',
    paddingVertical: 10,
  },
  centerWrap: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: 24,
  },
  card: {
    backgroundColor: C.card,
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: C.line,
    alignItems: 'center',
  },
  sealSquare: {
    width: 146,
    height: 146,
    borderRadius: 20,
    backgroundColor: C.bg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    position: 'relative',
  },
  waxSeal: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: C.sageTint,
    borderWidth: 3,
    borderColor: C.sage,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confettiDot: {
    position: 'absolute',
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  title: {
    fontFamily: FONT.displayBold,
    fontSize: 26,
    color: C.ink,
    marginBottom: 8,
  },
  sub: {
    fontFamily: FONT.body,
    fontSize: 14,
    color: C.muted,
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: 22,
  },
  codeInline: {
    fontFamily: FONT.bold,
    color: C.ink,
  },
  primaryBtn: {
    width: '100%',
    marginBottom: 10,
  },
  secondaryBtn: {
    width: '100%',
  },
});
