import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { api } from '../../services/api';
import { inr, shortOrderId } from '../../utils/format';
import { useApp } from '../../context/AppContext';
import { C, FONT } from '../../constants/theme';
import { Btn, Status, Empty, Spin, Err } from '../../components/ui';

export default function ReceivedOrdersScreen() {
  const { session } = useApp();
  const [orders, setOrders] = useState([]);
  const [busyId, setBusyId] = useState(null);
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
        setError(err.message || 'Could not load received orders.');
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

  async function advanceOrder(order) {
    if (busyId) return;
    setBusyId(order._id);
    setError('');
    try {
      const data = await api(`/api/orders/${order._id}`, {
        method: 'PATCH',
        token: session?.token,
      });
      setOrders((prev) =>
        prev.map((o) => (o._id === order._id ? data.order : o))
      );
    } catch (err) {
      setError(err.message || 'Could not update order status.');
    } finally {
      setBusyId(null);
    }
  }

  if (loading && orders.length === 0) {
    return (
      <View style={styles.screen}>
        <Spin label="Loading received orders..." />
      </View>
    );
  }

  const activeCount = orders.filter((o) => o.status !== 'Delivered').length;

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
                <Text style={styles.pageTitle}>Orders received</Text>
                <Text style={styles.activeText}>{activeCount} active</Text>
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
          const sellerSubtotal = item.items.reduce(
            (sum, line) => sum + line.price * line.qty,
            0
          );
          const earnings = Math.round(sellerSubtotal * 0.9);
          const nextLabel =
            item.status === 'Placed'
              ? 'Mark as Shipped'
              : item.status === 'Shipped'
              ? 'Mark as Delivered'
              : null;

          return (
            <View style={styles.card}>
              <View style={styles.topRow}>
                <View>
                  <Text style={styles.orderId}>Order #{shortId}</Text>
                  <Text style={styles.buyerName}>{item.buyerName}</Text>
                </View>
                <Status status={item.status} />
              </View>

              <View style={styles.divider} />

              <View style={styles.itemsBox}>
                {item.items.map((line, idx) => (
                  <Text
                    key={`${line.product}-${idx}`}
                    style={styles.lineName}
                  >
                    {line.qty} × {line.name}
                  </Text>
                ))}
              </View>

              <Text style={styles.addrText}>
                {item.address?.line}, {item.address?.pin}
              </Text>
              <Text style={styles.phoneText}>+91 {item.address?.phone}</Text>

              <View style={styles.earnBar}>
                <View style={styles.earnLeft}>
                  <Ionicons name="wallet-outline" size={16} color={C.gold} />
                  <Text style={styles.earnText}>
                    You earn {inr(earnings)}
                  </Text>
                </View>
                <Text style={styles.earnHint}>90% share</Text>
              </View>

              {nextLabel ? (
                <Btn
                  title={nextLabel}
                  variant={item.status === 'Placed' ? 'primary' : 'secondary'}
                  loading={busyId === item._id}
                  disabled={!!busyId}
                  onPress={() => advanceOrder(item)}
                  style={styles.actionBtn}
                />
              ) : null}
            </View>
          );
        }}
        ListEmptyComponent={
          <Empty
            icon="📬"
            title="No orders received yet"
            subtitle="When buyers purchase your handmade crafts, their orders will appear here."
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
    fontSize: 22,
    color: C.ink,
  },
  activeText: {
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
  },
  orderId: {
    fontFamily: FONT.bold,
    fontSize: 16,
    color: C.ink,
  },
  buyerName: {
    fontFamily: FONT.medium,
    fontSize: 13,
    color: C.muted,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: C.line,
    marginVertical: 12,
  },
  itemsBox: {
    marginBottom: 6,
    gap: 4,
  },
  lineName: {
    fontFamily: FONT.semibold,
    fontSize: 14,
    color: C.ink,
  },
  addrText: {
    fontFamily: FONT.body,
    fontSize: 13,
    color: C.muted,
    lineHeight: 19,
  },
  phoneText: {
    fontFamily: FONT.body,
    fontSize: 13,
    color: C.muted,
    marginBottom: 12,
  },
  earnBar: {
    backgroundColor: C.goldTint,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  earnLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  earnText: {
    fontFamily: FONT.bold,
    fontSize: 14,
    color: C.ink,
  },
  earnHint: {
    fontFamily: FONT.medium,
    fontSize: 12,
    color: C.muted,
  },
  actionBtn: {
    marginTop: 12,
  },
});
