/**
 * ShopScreen — Main product catalog screen
 * 
 * Features:
 * - Horizontal collection (category) scrollbar at top
 * - 2-column product grid with ProductCard components
 * - Search bar with debounced Shopify API search
 * - Pull-to-refresh
 * - Infinite scroll pagination (cursor-based)
 * - Skeleton loading states
 * - Cart badge in header
 */

import React, { useState, useCallback, useMemo, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

import i18n from '../config/i18n';
import { QUERIES } from '../config/shopify';
import useShopifyQuery from '../hooks/useShopifyQuery';
import { shopifyQuery } from '../config/shopify';
import { SHOP_COLORS, SHOP_FONTS, PRODUCT_CARD } from '../config/shopTheme';
import { COLORS, SPACING, RADIUS, SHADOWS, TYPOGRAPHY } from '../styles/theme';

import ProductCard from '../components/ProductCard';
import ShopSearchBar from '../components/ShopSearchBar';
import SkeletonCard from '../components/SkeletonCard';
import HeaderWithNotification from '../components/HeaderWithNotification';

const PRODUCTS_PER_PAGE = 20;

const ShopScreen = ({ navigation }) => {
  const scrollRef = useRef(null);
  const [selectedCollection, setSelectedCollection] = useState('all');
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [cursor, setCursor] = useState(null);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [searchMode, setSearchMode] = useState(false);
  const [searchResults, setSearchResults] = useState([]);

  // Scroll to top on focus
  useFocusEffect(
    useCallback(() => {
      scrollRef.current?.scrollToOffset?.({ offset: 0, animated: true });
    }, [])
  );

  // ─── Fetch collections ───────────────────────────────────────
  const { data: collectionsData, loading: collectionsLoading } = useShopifyQuery(
    QUERIES.GET_COLLECTIONS,
    { first: 20 },
    { cacheKey: 'shop_collections', ttl: 5 * 60 * 1000 }
  );

  const collections = useMemo(() => {
    const edges = collectionsData?.collections?.edges || [];
    return [
      { node: { id: 'all', title: i18n.t('categories'), handle: 'all' } },
      ...edges,
    ];
  }, [collectionsData]);

  // ─── Fetch products ──────────────────────────────────────────
  const fetchProducts = useCallback(async (handle = 'all', afterCursor = null) => {
    try {
      const data = await shopifyQuery(QUERIES.GET_COLLECTION_PRODUCTS, {
        handle,
        first: PRODUCTS_PER_PAGE,
        after: afterCursor,
      });

      const newProducts = data?.collection?.products?.edges || [];
      const pageInfo = data?.collection?.products?.pageInfo || {};

      if (afterCursor) {
        setProducts(prev => [...prev, ...newProducts]);
      } else {
        setProducts(newProducts);
      }

      setCursor(pageInfo.endCursor || null);
      setHasNextPage(pageInfo.hasNextPage || false);
    } catch (error) {
      console.error('[ShopScreen] Product fetch error:', error);
    }
  }, []);

  // Initial load
  React.useEffect(() => {
    setLoadingProducts(true);
    fetchProducts(selectedCollection).finally(() => setLoadingProducts(false));
  }, [selectedCollection]);

  // ─── Handlers ────────────────────────────────────────────────
  const handleCollectionPress = useCallback((handle) => {
    if (handle === selectedCollection) return;
    setSelectedCollection(handle);
    setSearchMode(false);
    setSearchResults([]);
    setCursor(null);
  }, [selectedCollection]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    setCursor(null);
    await fetchProducts(selectedCollection);
    setRefreshing(false);
  }, [selectedCollection, fetchProducts]);

  const handleLoadMore = useCallback(async () => {
    if (!hasNextPage || loadingMore || searchMode) return;
    setLoadingMore(true);
    await fetchProducts(selectedCollection, cursor);
    setLoadingMore(false);
  }, [hasNextPage, loadingMore, cursor, selectedCollection, fetchProducts, searchMode]);

  const handleProductPress = useCallback((product) => {
    navigation.navigate('ProductDetail', { product });
  }, [navigation]);

  const handleAddToCart = useCallback((product) => {
    // TODO: Фаза 2 — CartContext.addToCart(product)
    console.log('[ShopScreen] Add to cart:', product.title);
  }, []);

  const handleSearch = useCallback((query) => {
    if (!query || query.length < 2) {
      setSearchMode(false);
      setSearchResults([]);
      return;
    }
    // Full search handled by ShopSearchBar suggestions
    setSearchMode(true);
  }, []);

  const handleSelectProduct = useCallback((product) => {
    navigation.navigate('ProductDetail', { product });
  }, [navigation]);

  // ─── Data for FlatList ───────────────────────────────────────
  const displayProducts = searchMode ? searchResults : products;

  // ─── Render helpers ──────────────────────────────────────────
  const renderCollectionItem = useCallback(({ item }) => {
    const handle = item.node.handle;
    const isSelected = handle === selectedCollection;
    return (
      <TouchableOpacity
        style={[styles.collectionChip, isSelected && styles.collectionChipSelected]}
        onPress={() => handleCollectionPress(handle)}
        activeOpacity={0.7}
      >
        {isSelected ? (
          <LinearGradient
            colors={COLORS.gradientPrimary}
            style={styles.collectionChipGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Text style={styles.collectionTextSelected}>{item.node.title}</Text>
          </LinearGradient>
        ) : (
          <Text style={styles.collectionText}>{item.node.title}</Text>
        )}
      </TouchableOpacity>
    );
  }, [selectedCollection, handleCollectionPress]);

  const renderProduct = useCallback(({ item }) => (
    <ProductCard
      product={item}
      onPress={handleProductPress}
      onAddToCart={handleAddToCart}
    />
  ), [handleProductPress, handleAddToCart]);

  const keyExtractor = useCallback((item) => item.node?.id || item.id, []);

  const ListHeader = useMemo(() => (
    <View style={styles.listHeader}>
      {/* Search */}
      <View style={styles.searchContainer}>
        <ShopSearchBar
          onSearch={handleSearch}
          onSelectProduct={handleSelectProduct}
        />
      </View>

      {/* Collections */}
      <FlatList
        data={collections}
        renderItem={renderCollectionItem}
        keyExtractor={(item) => item.node.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.collectionsContainer}
        style={styles.collectionsList}
      />
    </View>
  ), [collections, renderCollectionItem, handleSearch, handleSelectProduct]);

  const ListFooter = useMemo(() => {
    if (loadingMore) {
      return (
        <View style={styles.loadingMore}>
          <ActivityIndicator size="small" color={COLORS.primary} />
          <Text style={styles.loadingMoreText}>{i18n.t('loading')}</Text>
        </View>
      );
    }
    return null;
  }, [loadingMore]);

  const ListEmpty = useMemo(() => {
    if (loadingProducts) return null;
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="bag-outline" size={64} color={SHOP_COLORS.textTertiary} />
        <Text style={styles.emptyText}>{i18n.t('shopEmpty')}</Text>
      </View>
    );
  }, [loadingProducts]);

  return (
    <LinearGradient
      colors={[COLORS.background, COLORS.backgroundSecondary]}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <HeaderWithNotification
        title={i18n.t('shopTitle')}
        navigation={navigation}
        rightIcon="cart-outline"
        onRightPress={() => navigation.navigate('Cart')}
      />

      {loadingProducts ? (
        <View style={styles.skeletonContainer}>
          {ListHeader}
          <SkeletonCard count={6} />
        </View>
      ) : (
        <FlatList
          ref={scrollRef}
          data={displayProducts}
          renderItem={renderProduct}
          keyExtractor={keyExtractor}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.productGrid}
          ListHeaderComponent={ListHeader}
          ListFooterComponent={ListFooter}
          ListEmptyComponent={ListEmpty}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[COLORS.primary]}
              tintColor={COLORS.primary}
            />
          }
          // Performance
          initialNumToRender={6}
          maxToRenderPerBatch={4}
          windowSize={5}
          removeClippedSubviews={true}
          showsVerticalScrollIndicator={false}
        />
      )}
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listHeader: {
    marginBottom: SPACING.md,
  },
  searchContainer: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.xs,
  },
  collectionsList: {
    marginTop: SPACING.xs,
  },
  collectionsContainer: {
    paddingHorizontal: SPACING.md,
    gap: SPACING.xs,
  },
  collectionChip: {
    backgroundColor: SHOP_COLORS.card,
    borderRadius: RADIUS.round,
    overflow: 'hidden',
    ...SHADOWS.sm,
  },
  collectionChipSelected: {
    backgroundColor: 'transparent',
  },
  collectionChipGradient: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
  },
  collectionText: {
    ...SHOP_FONTS.categoryTitle,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
  },
  collectionTextSelected: {
    ...SHOP_FONTS.categoryTitle,
    color: '#FFF',
  },
  productGrid: {
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.xxxl || 64,
  },
  row: {
    justifyContent: 'space-between',
  },
  skeletonContainer: {
    flex: 1,
  },
  loadingMore: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: SPACING.lg,
    gap: SPACING.xs,
  },
  loadingMoreText: {
    fontSize: 13,
    color: SHOP_COLORS.textTertiary,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xxxl || 64,
  },
  emptyText: {
    ...TYPOGRAPHY.body,
    color: SHOP_COLORS.textTertiary,
    marginTop: SPACING.md,
  },
});

export default ShopScreen;
