import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { api } from '../../services/api';
import { inr } from '../../utils/format';
import { useDebounce } from '../../hooks/useDebounce';
import { C, FONT, CATEGORIES } from '../../constants/theme';
import { SORTS } from '../../data/marketplace';
import { Art, Chip, Empty, Spin, Err } from '../../components/ui';

export default function ShopScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 250);
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('new');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const requestIdRef = useRef(0);

  const fetchProducts = useCallback(
    async ({ isRefresh = false } = {}) => {
      const reqId = ++requestIdRef.current;
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError('');

      try {
        const params = new URLSearchParams();
        if (debouncedQuery.trim()) params.set('q', debouncedQuery.trim());
        if (category !== 'All') params.set('category', category);
        params.set('sort', sort);

        const data = await api(`/api/products?${params.toString()}`);
        if (reqId !== requestIdRef.current) return;
        setProducts(data.products || []);
      } catch (err) {
        if (reqId !== requestIdRef.current) return;
        setError(err.message || 'Could not load crafts.');
      } finally {
        if (reqId === requestIdRef.current) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [debouncedQuery, category, sort]
  );

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  function clearFilters() {
    setQuery('');
    setCategory('All');
    setSort('new');
  }

  function renderHeader() {
    return (
      <View style={styles.headerWrap}>
        <View style={styles.hero}>
          <Text style={styles.heroTitle}>Made by hand.{'\n'}Bought direct.</Text>
          <Text style={styles.heroSub}>
            Artisans keep 90% of every sale.
          </Text>
        </View>

        <View style={styles.searchWrap}>
          <Ionicons name="search-outline" size={18} color={C.muted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search pots, textiles, jewellery..."
            placeholderTextColor={C.muted}
            style={styles.searchInput}
            returnKeyType="search"
          />
          {query ? (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={18} color={C.muted} />
            </TouchableOpacity>
          ) : null}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {['All', ...CATEGORIES].map((cat) => (
            <Chip
              key={cat}
              label={cat}
              selected={category === cat}
              onPress={() => setCategory(cat)}
            />
          ))}
        </ScrollView>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.sortRow}
        >
          {SORTS.map((s) => (
            <Chip
              key={s.key}
              label={s.label}
              selected={sort === s.key}
              onPress={() => setSort(s.key)}
            />
          ))}
        </ScrollView>

        <Err message={error} onRetry={() => fetchProducts()} />
      </View>
    );
  }

  function renderProduct({ item }) {
    const soldOut = item.stock <= 0;
    const lowStock = !soldOut && item.stock <= 5;

    return (
      <TouchableOpacity
        activeOpacity={0.85}
        style={styles.card}
        onPress={() =>
          router.push({
            pathname: '/product/[id]',
            params: {
              id: item._id,
              initialProduct: JSON.stringify(item),
            },
          })
        }
      >
        <View style={styles.artWrap}>
          <Art category={item.category} image={item.image} size="md" dimmed={soldOut} />
          {lowStock ? (
            <View style={styles.lowBadge}>
              <Text style={styles.lowBadgeText}>Only {item.stock} left</Text>
            </View>
          ) : null}
          {soldOut ? (
            <View style={styles.soldBadgeWrap}>
              <View style={styles.soldBadge}>
                <Text style={styles.soldBadgeText}>Sold out</Text>
              </View>
            </View>
          ) : null}
        </View>

        <View style={styles.cardBody}>
          <Text numberOfLines={2} style={styles.cardTitle}>
            {item.name}
          </Text>
          <Text numberOfLines={1} style={styles.makerName}>
            by {item.sellerName}
          </Text>
          <Text style={[styles.price, soldOut && styles.priceMuted]}>
            {inr(item.price)}
          </Text>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.screen}>
      <FlatList
        data={loading && products.length === 0 ? [] : products}
        keyExtractor={(item) => item._id}
        numColumns={2}
        columnWrapperStyle={styles.gridRow}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={renderHeader()}
        renderItem={renderProduct}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchProducts({ isRefresh: true })}
            tintColor={C.primary}
          />
        }
        ListEmptyComponent={
          loading ? (
            <Spin label="Loading crafts..." />
          ) : (
            <Empty
              icon="🔍"
              title="No crafts match your filters"
              subtitle="Try clearing your search or choosing another category."
              actionLabel="Clear filters"
              onAction={clearFilters}
            />
          )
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
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 28,
  },
  headerWrap: {
    marginBottom: 4,
  },
  hero: {
    backgroundColor: C.primary,
    borderRadius: 18,
    padding: 18,
    marginBottom: 14,
  },
  heroTitle: {
    fontFamily: FONT.displayBold,
    color: '#FFFFFF',
    fontSize: 22,
    lineHeight: 27,
    marginBottom: 6,
  },
  heroSub: {
    fontFamily: FONT.body,
    color: '#FFEEDA',
    fontSize: 13,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    fontFamily: FONT.body,
    fontSize: 14,
    color: C.ink,
    paddingVertical: 0,
  },
  chipRow: {
    paddingBottom: 10,
  },
  sortRow: {
    paddingBottom: 12,
  },
  gridRow: {
    justifyContent: 'space-between',
    gap: 12,
  },
  card: {
    flex: 1,
    maxWidth: '48.5%',
    backgroundColor: C.card,
    borderRadius: 18,
    padding: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: C.line,
  },
  artWrap: {
    position: 'relative',
  },
  lowBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: C.goldTint,
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  lowBadgeText: {
    fontFamily: FONT.bold,
    fontSize: 11,
    color: C.ink,
  },
  soldBadgeWrap: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  soldBadge: {
    backgroundColor: C.card,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  soldBadgeText: {
    fontFamily: FONT.bold,
    fontSize: 12,
    color: C.ink,
  },
  cardBody: {
    marginTop: 10,
    paddingHorizontal: 2,
  },
  cardTitle: {
    fontFamily: FONT.bold,
    fontSize: 14,
    color: C.ink,
    lineHeight: 19,
    minHeight: 38,
  },
  makerName: {
    fontFamily: FONT.body,
    fontSize: 12,
    color: C.muted,
    marginTop: 2,
    marginBottom: 8,
  },
  price: {
    fontFamily: FONT.displayBold,
    fontSize: 16,
    color: C.primary,
  },
  priceMuted: {
    color: C.muted,
  },
});
