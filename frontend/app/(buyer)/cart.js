import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from '../../context/AppContext';
import { inr } from '../../utils/format';
import { C, FONT } from '../../constants/theme';
import { Art, Btn, Empty, Err } from '../../components/ui';

export default function CartScreen() {
  const router = useRouter();
  const { cart, count, setQty, removeFromCart, subtotal, shipping, total } =
    useApp();
  const [stockError, setStockError] = useState('');

  if (cart.length === 0) {
    return (
      <View style={styles.screen}>
        <ScrollView contentContainerStyle={styles.emptyContainer}>
          <Empty
            icon="🧺"
            title="Your cart is empty"
            subtitle="Explore handcrafted pottery, textiles, and brass made directly by Indian artisans."
            actionLabel="Browse products"
            onAction={() => router.navigate('/(buyer)')}
          />
        </ScrollView>
      </View>
    );
  }

  function changeQty(item, delta) {
    setStockError('');
    const res = setQty(item.product._id, item.qty + delta);
    if (!res.ok) {
      setStockError(res.error);
      Alert.alert('Stock limit', res.error);
    }
  }

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.listContent}>
        <View style={styles.titleRow}>
          <Text style={styles.pageTitle}>Your cart</Text>
          <Text style={styles.itemCount}>
            {count} {count === 1 ? 'item' : 'items'}
          </Text>
        </View>

        <Err message={stockError} />

        <View style={styles.groupedCard}>
          {cart.map((item, idx) => (
            <View
              key={item.product._id}
              style={[
                styles.cartRow,
                idx > 0 && styles.cartRowBorder,
              ]}
            >
              <Art category={item.product.category} image={item.product.image} size="sm" />

              <View style={styles.rowBody}>
                <View style={styles.rowTop}>
                  <View style={styles.titleCol}>
                    <Text style={styles.name} numberOfLines={2}>
                      {item.product.name}
                    </Text>
                    <Text style={styles.eachPrice}>
                      {inr(item.product.price)} each
                    </Text>
                  </View>
                  <Text style={styles.lineTotal}>
                    {inr(item.product.price * item.qty)}
                  </Text>
                </View>

                <View style={styles.controlsRow}>
                  <View style={styles.stepper}>
                    <TouchableOpacity
                      onPress={() => changeQty(item, -1)}
                      style={styles.stepBtn}
                    >
                      <Text style={styles.stepText}>−</Text>
                    </TouchableOpacity>
                    <Text style={styles.qtyVal}>{item.qty}</Text>
                    <TouchableOpacity
                      onPress={() => changeQty(item, 1)}
                      style={styles.stepBtn}
                    >
                      <Text style={styles.stepText}>+</Text>
                    </TouchableOpacity>
                  </View>

                  <TouchableOpacity
                    onPress={() => {
                      setStockError('');
                      removeFromCart(item.product._id);
                    }}
                  >
                    <Text style={styles.removeText}>Remove</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryVal}>{inr(subtotal)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <View>
              <Text style={styles.summaryLabel}>Shipping</Text>
              <Text style={styles.freeSub}>Free over ₹999</Text>
            </View>
            <Text
              style={[
                styles.summaryVal,
                shipping === 0 && styles.freeText,
              ]}
            >
              {shipping === 0 ? 'Free' : inr(shipping)}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.summaryRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalVal}>{inr(total)}</Text>
          </View>
        </View>

        <Btn title="Checkout" onPress={() => router.push('/checkout')} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: C.bg,
  },
  emptyContainer: {
    padding: 16,
    flexGrow: 1,
    justifyContent: 'center',
  },
  listContent: {
    padding: 16,
    paddingTop: 8,
    paddingBottom: 32,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  pageTitle: {
    fontFamily: FONT.displayBold,
    fontSize: 23,
    color: C.ink,
  },
  itemCount: {
    fontFamily: FONT.medium,
    fontSize: 13,
    color: C.muted,
  },
  groupedCard: {
    backgroundColor: C.card,
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: C.line,
    marginBottom: 14,
  },
  cartRow: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 10,
  },
  cartRowBorder: {
    borderTopWidth: 1,
    borderTopColor: C.line,
    paddingTop: 14,
    marginTop: 4,
  },
  rowBody: {
    flex: 1,
  },
  rowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  titleCol: {
    flex: 1,
  },
  name: {
    fontFamily: FONT.bold,
    fontSize: 14,
    color: C.ink,
  },
  eachPrice: {
    fontFamily: FONT.body,
    fontSize: 12,
    color: C.muted,
    marginTop: 2,
  },
  lineTotal: {
    fontFamily: FONT.bold,
    fontSize: 14,
    color: C.primary,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 999,
    backgroundColor: C.bg,
  },
  stepBtn: {
    paddingHorizontal: 13,
    paddingVertical: 5,
  },
  stepText: {
    fontFamily: FONT.bold,
    fontSize: 16,
    color: C.ink,
  },
  qtyVal: {
    fontFamily: FONT.bold,
    fontSize: 14,
    color: C.ink,
    minWidth: 22,
    textAlign: 'center',
  },
  removeText: {
    fontFamily: FONT.medium,
    fontSize: 13,
    color: C.muted,
    textDecorationLine: 'underline',
  },
  summaryCard: {
    backgroundColor: C.card,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: C.line,
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  summaryLabel: {
    fontFamily: FONT.body,
    fontSize: 14,
    color: C.muted,
  },
  freeSub: {
    fontFamily: FONT.body,
    fontSize: 11,
    color: C.muted,
    marginTop: 2,
  },
  summaryVal: {
    fontFamily: FONT.semibold,
    fontSize: 15,
    color: C.ink,
  },
  freeText: {
    color: C.sage,
    fontFamily: FONT.bold,
  },
  divider: {
    height: 1,
    backgroundColor: C.line,
    marginVertical: 10,
  },
  totalLabel: {
    fontFamily: FONT.bold,
    fontSize: 16,
    color: C.ink,
  },
  totalVal: {
    fontFamily: FONT.displayBold,
    fontSize: 21,
    color: C.primary,
  },
});
