import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { api } from '../../services/api';
import { inr } from '../../utils/format';
import { useApp } from '../../context/AppContext';
import { C, FONT } from '../../constants/theme';
import { Art, Btn, VerifiedBadge, Spin, Err } from '../../components/ui';

export default function ProductScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id, initialProduct: rawInitial } = useLocalSearchParams();
  const parsedInitial = useMemo(() => {
    if (!rawInitial || typeof rawInitial !== 'string') return null;
    try {
      return JSON.parse(rawInitial);
    } catch {
      return null;
    }
  }, [rawInitial]);

  const { addToCart, savedIds, toggleSaved } = useApp();
  const [product, setProduct] = useState(parsedInitial);
  const [loading, setLoading] = useState(!parsedInitial);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadProduct = useCallback(async () => {
    if (!id) return;
    setError('');
    try {
      const data = await api(`/api/products/${id}`);
      setProduct(data.product);
    } catch (err) {
      setError(err.message || 'Could not load product.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      loadProduct();
    }, [loadProduct])
  );

  if (loading && !product) {
    return (
      <View style={styles.screen}>
        <Spin label="Loading craft details..." />
      </View>
    );
  }

  if (error && !product) {
    return (
      <View style={[styles.screen, styles.pad]}>
        <Err message={error} onRetry={loadProduct} />
      </View>
    );
  }

  if (!product) return null;

  const soldOut = product.stock <= 0;
  const isSaved = savedIds.includes(product._id);
  const artisanShare = Math.round(product.price * 0.9);
  const stockNote = soldOut
    ? 'Currently sold out'
    : product.stock <= 5
    ? `Only ${product.stock} left · Ready to dispatch in 2 days`
    : `${product.stock} available · Ready to dispatch in 2 days`;

  function handleAdd() {
    setNotice('');
    const res = addToCart(product, 1);
    if (res.ok) {
      setNotice('Added to your cart.');
      Alert.alert(
        'Added to cart',
        `${product.name} has been added to your cart.`
      );
    } else {
      setNotice(res.error);
      Alert.alert('Stock limit', res.error);
    }
  }

  function handleBuyNow() {
    setNotice('');
    const res = addToCart(product, 1);
    if (!res.ok) {
      setNotice(res.error);
      Alert.alert('Stock limit', res.error);
      return;
    }
    router.replace('/(buyer)/cart');
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.heroWrap}>
          <Art category={product.category} image={product.image} size="lg" dimmed={soldOut} />
          <View
            style={[
              styles.floatingBar,
              { top: Math.max(insets.top, 14) },
            ]}
          >
            <TouchableOpacity
              onPress={() => router.back()}
              style={styles.circleBtn}
              accessibilityLabel="Back"
            >
              <Ionicons name="arrow-back" size={20} color={C.ink} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => toggleSaved(product._id)}
              style={styles.circleBtn}
              accessibilityLabel="Save craft"
            >
              <Ionicons
                name={isSaved ? 'heart' : 'heart-outline'}
                size={20}
                color={isSaved ? C.primary : C.ink}
              />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.sheet}>
          <Err message={error} onRetry={loadProduct} />

          <View style={styles.badgeRow}>
            <VerifiedBadge />
            <Text style={styles.categoryTag}>{product.category}</Text>
          </View>

          <Text style={styles.title}>{product.name}</Text>
          <Text style={styles.maker}>
            by {product.sellerName} · {product.category}
          </Text>

          <Text style={styles.price}>{inr(product.price)}</Text>

          <View style={styles.fairCard}>
            <View style={styles.fairRow}>
              <Ionicons name="heart-half-outline" size={17} color={C.gold} />
              <Text style={styles.fairBold}>
                Fair price: the artisan receives {inr(artisanShare)} (90%).
              </Text>
            </View>
            <View style={styles.fairRow}>
              <Ionicons
                name="cube-outline"
                size={17}
                color={soldOut ? C.error : C.primary}
              />
              <Text
                style={[styles.stockSub, soldOut && { color: C.error }]}
              >
                {stockNote}
              </Text>
            </View>
          </View>

          <View style={styles.storyCard}>
            <Text style={styles.storyHeading}>Maker's story</Text>
            <Text style={styles.storyBody}>{product.story}</Text>
          </View>

          {notice ? (
            <View style={styles.noticeBox}>
              <Text style={styles.noticeText}>{notice}</Text>
            </View>
          ) : null}
        </View>
      </ScrollView>

      <View
        style={[
          styles.footerBar,
          { paddingBottom: Math.max(insets.bottom, 14) },
        ]}
      >
        <Btn
          title={soldOut ? 'Sold out' : 'Add to cart'}
          variant="secondary"
          disabled={soldOut}
          onPress={handleAdd}
          style={styles.actionBtn}
        />
        <Btn
          title={soldOut ? 'Sold out' : 'Buy now'}
          variant="primary"
          disabled={soldOut}
          onPress={handleBuyNow}
          style={styles.actionBtn}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: C.bg,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  pad: {
    padding: 16,
  },
  heroWrap: {
    position: 'relative',
  },
  floatingBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  circleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  sheet: {
    backgroundColor: C.bg,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -22,
    paddingHorizontal: 16,
    paddingTop: 18,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  categoryTag: {
    fontFamily: FONT.semibold,
    fontSize: 12,
    color: C.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  title: {
    fontFamily: FONT.displayBold,
    fontSize: 25,
    color: C.ink,
    marginBottom: 4,
  },
  maker: {
    fontFamily: FONT.body,
    fontSize: 14,
    color: C.muted,
    marginBottom: 12,
  },
  price: {
    fontFamily: FONT.displayBold,
    fontSize: 28,
    color: C.primary,
    marginBottom: 16,
  },
  fairCard: {
    backgroundColor: C.goldTint,
    borderRadius: 16,
    padding: 14,
    gap: 10,
    marginBottom: 14,
  },
  fairRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  fairBold: {
    fontFamily: FONT.semibold,
    fontSize: 13,
    color: C.ink,
    flex: 1,
    lineHeight: 18,
  },
  stockSub: {
    fontFamily: FONT.body,
    fontSize: 13,
    color: C.muted,
    flex: 1,
  },
  storyCard: {
    backgroundColor: C.card,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: C.line,
    marginBottom: 12,
  },
  storyHeading: {
    fontFamily: FONT.displayBold,
    fontSize: 17,
    color: C.ink,
    marginBottom: 8,
  },
  storyBody: {
    fontFamily: FONT.body,
    fontSize: 14,
    color: C.ink,
    lineHeight: 22,
  },
  noticeBox: {
    backgroundColor: C.sageTint,
    borderRadius: 12,
    padding: 10,
    marginBottom: 8,
  },
  noticeText: {
    fontFamily: FONT.semibold,
    color: C.sageDeep,
    fontSize: 13,
    textAlign: 'center',
  },
  footerBar: {
    backgroundColor: C.card,
    borderTopWidth: 1,
    borderTopColor: C.line,
    paddingHorizontal: 16,
    paddingTop: 12,
    flexDirection: 'row',
    gap: 12,
  },
  actionBtn: {
    flex: 1,
  },
});
