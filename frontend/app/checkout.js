import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { api } from '../services/api';
import { inr } from '../utils/format';
import { validateCheckout } from '../utils/validation';
import { useApp } from '../context/AppContext';
import { C, FONT, PAYMENTS } from '../constants/theme';
import { Btn, Field, Chip, Err } from '../components/ui';

export default function CheckoutScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const {
    session,
    cart,
    total,
    clearCart,
    savedAddress,
    saveAddress,
  } = useApp();
  const [name, setName] = useState(
    savedAddress?.name || session?.user?.name || ''
  );
  const [phone, setPhone] = useState(
    savedAddress?.phone || session?.user?.phone || ''
  );
  const [line, setLine] = useState(savedAddress?.line || '');
  const [pin, setPin] = useState(savedAddress?.pin || '');
  const [payment, setPayment] = useState('COD');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);
  const completedRef = useRef(false);

  useEffect(() => {
    if (cart.length === 0 && !completedRef.current) {
      if (router.canGoBack()) router.back();
      else router.replace('/(buyer)/cart');
    }
  }, [cart.length, router]);

  async function placeOrder() {
    if (busy || cart.length === 0) return;
    setServerError('');
    const nextErrors = validateCheckout({ name, phone, line, pin });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setBusy(true);
    try {
      const address = {
        name: name.trim(),
        phone: phone.trim(),
        line: line.trim(),
        pin: pin.trim(),
      };
      const payload = {
        items: cart.map((c) => ({
          productId: c.product._id,
          qty: c.qty,
        })),
        address,
        payment,
      };

      const data = await api('/api/orders', {
        method: 'POST',
        body: payload,
        token: session?.token,
      });

      saveAddress(address);
      completedRef.current = true;
      clearCart();
      router.replace(`/done/${data.order._id}`);
    } catch (err) {
      setServerError(err.message || 'Could not place order.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View
        style={[
          styles.topBar,
          { paddingTop: Math.max(insets.top, 12) },
        ]}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backBtn}
        >
          <Ionicons name="arrow-back" size={20} color={C.ink} />
        </TouchableOpacity>
        <Text style={styles.pageTitle}>Checkout</Text>
      </View>

      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Err message={serverError} />

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Delivery details</Text>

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

          <Field
            label="Address"
            value={line}
            onChangeText={setLine}
            placeholder="House no., street, locality, city"
            multiline
            error={errors.line}
          />

          <Field
            label="PIN code"
            value={pin}
            onChangeText={setPin}
            placeholder="6-digit Indian PIN code"
            keyboardType="number-pad"
            maxLength={6}
            error={errors.pin}
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Payment method</Text>
          <View style={styles.payRow}>
            {PAYMENTS.map((p) => (
              <Chip
                key={p.key}
                label={p.label}
                selected={payment === p.key}
                onPress={() => setPayment(p.key)}
                style={styles.payChip}
              />
            ))}
          </View>
        </View>

        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>Order total</Text>
          <Text style={styles.totalVal}>{inr(total)}</Text>
        </View>

        <Btn
          title="Place order"
          onPress={placeOrder}
          loading={busy}
          disabled={busy}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: C.bg },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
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
  screen: { flex: 1, backgroundColor: C.bg },
  content: {
    padding: 16,
    paddingBottom: 36,
  },
  card: {
    backgroundColor: C.card,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: C.line,
    marginBottom: 14,
  },
  sectionTitle: {
    fontFamily: FONT.displayBold,
    fontSize: 18,
    color: C.ink,
    marginBottom: 14,
  },
  payRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  payChip: {
    marginRight: 0,
  },
  totalCard: {
    backgroundColor: C.card,
    borderRadius: 18,
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: C.line,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  totalLabel: {
    fontFamily: FONT.bold,
    fontSize: 15,
    color: C.ink,
  },
  totalVal: {
    fontFamily: FONT.displayBold,
    fontSize: 21,
    color: C.primary,
  },
});
