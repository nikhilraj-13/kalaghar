import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { api } from '../../services/api';
import { inr, shortOrderId } from '../../utils/format';
import { useApp } from '../../context/AppContext';
import { C, FONT } from '../../constants/theme';
import { Status, Empty, Spin, Err } from '../../components/ui';

function formatOrderDate(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

export default function MyOrdersScreen() {
  const router = useRouter();
  const { session } = useApp();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadOrders = useCallback(
    async ({ isRefresh = false } = {}) => {
      if (!session?.token) return;
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError('');

      try {
        const data = await api('/api/orders', { token: session.token });
        setOrders(data.orders || []);
      } catch (err) {
        setError(err.message || 'Could not load orders.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [session?.token]
  );

  useFocusEffect(
    useCallback(() => {
      loadOrders();
    }, [loadOrders])
  );

  if (loading && orders.length === 0) {
    return (
      <View style={styles.screen}>
        <Spin label="Loading your orders..." />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <FlatList
        data={orders}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View>
            {orders.length > 0 ? (
              <View style={styles.titleRow}>
                <Text style={styles.pageTitle}>My orders</Text>
                <Text style={styles.countText}>
                  {orders.length} {orders.length === 1 ? 'order' : 'orders'}
                </Text>
              </View>
            ) : null}
            <Err message={error} onRetry={() => loadOrders()} />
          </View>
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadOrders({ isRefresh: true })}
            tintColor={C.primary}
          />
        }
        renderItem={({ item }) => {
          const shortId = shortOrderId(item._id);
          const total = item.subtotal + item.shipping;
          return (
            <View style={styles.card}>
              <View style={styles.topRow}>
                <View>
                  <Text style={styles.orderId}>Order #{shortId}</Text>
                  <Text style={styles.dateText}>
                    {formatOrderDate(item.createdAt)}
                  </Text>
                </View>
                <Status status={item.status} />
              </View>

              <View style={styles.itemsBox}>
                {item.items.map((line, idx) => (
                  <Text
                    key={`${line.product}-${idx}`}
                    style={styles.lineName}
                    numberOfLines={1}
                  >
                    {line.qty} × {line.name}
                  </Text>
                ))}
              </View>

              <View style={styles.footerRow}>
                <Text style={styles.totalLabel}>Total paid</Text>
                <Text style={styles.total}>{inr(total)}</Text>
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          <Empty
            icon="📦"
            title="No orders yet"
            subtitle="When you buy directly from an artisan, your orders will appear here."
            actionLabel="Start shopping"
            onAction={() => router.navigate('/(buyer)')}
          />
        }
      />
    </View>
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
  countText: {
    fontFamily: FONT.medium,
    fontSize: 13,
    color: C.muted,
  },
  card: {
    backgroundColor: C.card,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: C.line,
    marginBottom: 12,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  orderId: {
    fontFamily: FONT.bold,
    fontSize: 16,
    color: C.ink,
  },
  dateText: {
    fontFamily: FONT.body,
    fontSize: 12,
    color: C.muted,
    marginTop: 2,
  },
  itemsBox: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: C.line,
    paddingVertical: 10,
    marginBottom: 10,
    gap: 5,
  },
  lineName: {
    fontFamily: FONT.body,
    fontSize: 14,
    color: C.ink,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontFamily: FONT.body,
    fontSize: 13,
    color: C.muted,
  },
  total: {
    fontFamily: FONT.displayBold,
    fontSize: 19,
    color: C.primary,
  },
});
