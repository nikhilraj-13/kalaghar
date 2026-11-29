import React, { useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  RefreshControl,
  Alert,
  StyleSheet,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { api } from '../../services/api';
import { inr } from '../../utils/format';
import { useApp } from '../../context/AppContext';
import { C, FONT } from '../../constants/theme';
import { Art, Btn, Empty, Spin, Err, KeyboardScreen } from '../../components/ui';

export default function ListingsScreen() {
  const router = useRouter();
  const listRef = useRef(null);
  const { session } = useApp();
  const [products, setProducts] = useState([]);
  const [stats, setStats] = useState({ orders: 0, earned: 0 });
  const [stockDrafts, setStockDrafts] = useState({});
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadMine = useCallback(
    async ({ isRefresh = false } = {}) => {
      if (!session?.token) return;
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError('');

      try {
        const [mineRes, ordersRes] = await Promise.all([
          api('/api/products/mine', { token: session.token }),
          api('/api/orders', { token: session.token }),
        ]);
        const list = mineRes.products || [];
        const ordersList = ordersRes.orders || [];
        const earned = ordersList.reduce((acc, order) => {
          const lineSum = (order.items || []).reduce(
            (s, l) => s + l.price * l.qty,
            0
          );
          return acc + Math.round(lineSum * 0.9);
        }, 0);

        setProducts(list);
        setStats({ orders: ordersList.length, earned });

        const drafts = {};
        for (const p of list) {
          drafts[p._id] = String(p.stock);
        }
        setStockDrafts(drafts);
      } catch (err) {
        setError(err.message || 'Could not load your listings.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [session?.token]
  );

  useFocusEffect(
    useCallback(() => {
      setConfirmDeleteId(null);
      loadMine();
    }, [loadMine])
  );

  async function handleUpdateStock(product) {
    if (busyId) return;
    const raw = (stockDrafts[product._id] ?? '').trim();
    const num = Number(raw);
    if (!/^\d+$/.test(raw) || !Number.isInteger(num) || num < 0 || num > 9999) {
      Alert.alert(
        'Invalid stock',
        'Please enter a whole number between 0 and 9999.'
      );
      return;
    }

    setBusyId(product._id);
    setError('');
    try {
      const data = await api(`/api/products/${product._id}`, {
        method: 'PATCH',
        body: { stock: num },
        token: session?.token,
      });
      setProducts((prev) =>
        prev.map((p) => (p._id === product._id ? data.product : p))
      );
      Alert.alert('Updated', `${product.name} stock updated to ${num}.`);
    } catch (err) {
      setError(err.message || 'Could not update stock.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(product) {
    if (busyId) return;
    if (confirmDeleteId !== product._id) {
      setConfirmDeleteId(product._id);
      return;
    }

    setBusyId(product._id);
    setError('');
    try {
      await api(`/api/products/${product._id}`, {
        method: 'DELETE',
        token: session?.token,
      });
      setProducts((prev) => prev.filter((p) => p._id !== product._id));
      setConfirmDeleteId(null);
    } catch (err) {
      setError(err.message || 'Could not delete product.');
    } finally {
      setBusyId(null);
    }
  }

  if (loading && products.length === 0) {
    return (
      <View style={styles.screen}>
        <Spin label="Loading your workshop..." />
      </View>
    );
  }

  return (
    <KeyboardScreen scrollRef={listRef} style={styles.screen}>
      <FlatList
        ref={listRef}
        data={products}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadMine({ isRefresh: true })}
            tintColor={C.primary}
          />
        }
        ListHeaderComponent={
          <View>
            <View style={styles.kpiRow}>
              <View style={styles.kpiCard}>
                <Text style={styles.kpiLabel}>Listings</Text>
                <Text style={styles.kpiVal}>{products.length}</Text>
              </View>
              <View style={styles.kpiCard}>
                <Text style={styles.kpiLabel}>Orders</Text>
                <Text style={styles.kpiVal}>{stats.orders}</Text>
              </View>
              <View style={styles.kpiCard}>
                <Text style={styles.kpiLabel}>Earned (₹)</Text>
                <Text style={styles.kpiEarn}>{inr(stats.earned)}</Text>
              </View>
            </View>

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Your listings</Text>
              <Text style={styles.sectionHint}>Edit stock anytime</Text>
            </View>

            <Err message={error} onRetry={() => loadMine()} />
          </View>
        }
        renderItem={({ item }) => {
          const isBusy = busyId === item._id;
          const isConfirming = confirmDeleteId === item._id;
          return (
            <View style={styles.card}>
              <View style={styles.topRow}>
                <Art category={item.category} image={item.image} size="sm" />
                <View style={styles.metaCol}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.metaLine}>
                    <Text style={styles.price}>{inr(item.price)}</Text>
                    <Text style={styles.dot}> · </Text>
                    <Text
                      style={[
                        styles.stockText,
                        item.stock === 0 && { color: C.error },
                      ]}
                    >
                      {item.stock} in stock
                    </Text>
                  </Text>
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.actionRow}>
                <TextInput
                  value={stockDrafts[item._id] ?? String(item.stock)}
                  onChangeText={(val) =>
                    setStockDrafts((prev) => ({ ...prev, [item._id]: val }))
                  }
                  keyboardType="number-pad"
                  maxLength={4}
                  style={styles.stockInput}
                  placeholder="Qty"
                />
                <Btn
                  title="Update"
                  variant="primary"
                  loading={isBusy}
                  disabled={!!busyId}
                  onPress={() => handleUpdateStock(item)}
                  style={styles.updateBtn}
                />
                <Btn
                  title={isConfirming ? 'Sure?' : 'Delete'}
                  variant={isConfirming ? 'danger' : 'secondary'}
                  disabled={!!busyId}
                  onPress={() => handleDelete(item)}
                  style={styles.deleteBtn}
                />
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          <Empty
            icon="🪵"
            title="Your workshop has no listings yet"
            subtitle="Publish your handmade crafts so buyers across India can discover your work."
            actionLabel="Add your first product"
            onAction={() => router.navigate('/(seller)/add')}
          />
        }
      />
    </KeyboardScreen>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: C.bg,
  },
  listContent: {
    padding: 16,
    paddingTop: 8,
    paddingBottom: 32,
    flexGrow: 1,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 18,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: C.card,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: C.line,
  },
  kpiLabel: {
    fontFamily: FONT.medium,
    fontSize: 12,
    color: C.muted,
    marginBottom: 6,
  },
  kpiVal: {
    fontFamily: FONT.displayBold,
    fontSize: 22,
    color: C.ink,
  },
  kpiEarn: {
    fontFamily: FONT.displayBold,
    fontSize: 19,
    color: C.primary,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    fontFamily: FONT.displayBold,
    fontSize: 20,
    color: C.ink,
  },
  sectionHint: {
    fontFamily: FONT.body,
    fontSize: 12,
    color: C.muted,
  },
  card: {
    backgroundColor: C.card,
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: C.line,
    marginBottom: 12,
  },
  topRow: {
    flexDirection: 'row',
    gap: 12,
  },
  metaCol: {
    flex: 1,
    justifyContent: 'center',
  },
  name: {
    fontFamily: FONT.bold,
    fontSize: 15,
    color: C.ink,
    marginBottom: 4,
  },
  metaLine: {
    fontSize: 13,
  },
  price: {
    fontFamily: FONT.bold,
    color: C.primary,
  },
  dot: {
    color: C.muted,
  },
  stockText: {
    fontFamily: FONT.semibold,
    color: C.sage,
  },
  divider: {
    height: 1,
    backgroundColor: C.line,
    marginVertical: 12,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stockInput: {
    width: 66,
    backgroundColor: C.bg,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 11,
    fontFamily: FONT.semibold,
    fontSize: 15,
    color: C.ink,
    textAlign: 'center',
  },
  updateBtn: {
    flex: 1,
    minHeight: 44,
    paddingVertical: 11,
  },
  deleteBtn: {
    minWidth: 82,
    minHeight: 44,
    paddingVertical: 11,
  },
});
