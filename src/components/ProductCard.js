/**
 * ProductCard — Single product card for the catalog grid
 * 
 * Displays product image, title, price, and "add to cart" button.
 * Shows loyalty price vs regular price (Żabka style).
 * Optimized with React.memo to prevent unnecessary re-renders.
 * 
 * Usage:
 *   <ProductCard product={product} onPress={handlePress} onAddToCart={handleAdd} />
 */

import React, { useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SHOP_COLORS, SHOP_FONTS, PRODUCT_CARD, SHOP_SHADOWS, SHOP_GRADIENTS } from '../config/shopTheme';
import { SPACING, RADIUS } from '../styles/theme';

// Placeholder for products without images
const PLACEHOLDER_IMAGE = 'https://placehold.co/300x300/E9ECEF/999?text=No+Image';

const ProductCard = ({ product, onPress, onAddToCart }) => {
  const node = product?.node || product;

  // Extract data from Shopify product node
  const title = node?.title || '';
  const imageUrl = node?.featuredImage?.url || PLACEHOLDER_IMAGE;
  const price = node?.priceRange?.minVariantPrice?.amount;
  const compareAtPrice = node?.compareAtPriceRange?.minVariantPrice?.amount;
  const currency = node?.priceRange?.minVariantPrice?.currencyCode || 'PLN';
  const isAvailable = node?.variants?.edges?.[0]?.node?.availableForSale !== false;

  // Check if there's a discount (compareAtPrice > price)
  const hasDiscount = compareAtPrice && parseFloat(compareAtPrice) > parseFloat(price);

  const handlePress = useCallback(() => {
    onPress?.(node);
  }, [node, onPress]);

  const handleAddToCart = useCallback((e) => {
    e?.stopPropagation?.();
    if (isAvailable) {
      onAddToCart?.(node);
    }
  }, [node, onAddToCart, isAvailable]);

  const formatPrice = (amount) => {
    return parseFloat(amount).toFixed(2).replace('.', ',');
  };

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={handlePress}
      activeOpacity={0.7}
    >
      {/* Product Image */}
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: imageUrl }}
          style={styles.image}
          contentFit="cover"
          placeholder={{ blurhash: 'L6PZfSi_.AyE_3t7t7R**0o#DgR4' }}
          transition={200}
        />

        {/* Out of stock overlay */}
        {!isAvailable && (
          <View style={styles.outOfStockOverlay}>
            <Text style={styles.outOfStockText}>Wyprzedane</Text>
          </View>
        )}

        {/* Discount badge */}
        {hasDiscount && isAvailable && (
          <View style={styles.discountBadge}>
            <LinearGradient
              colors={SHOP_GRADIENTS.primary}
              style={styles.discountGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.discountText}>
                -{Math.round((1 - parseFloat(price) / parseFloat(compareAtPrice)) * 100)}%
              </Text>
            </LinearGradient>
          </View>
        )}
      </View>

      {/* Product Info */}
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>

        <View style={styles.priceRow}>
          <View style={styles.priceBlock}>
            {hasDiscount && (
              <Text style={styles.oldPrice}>
                {formatPrice(compareAtPrice)} {currency}
              </Text>
            )}
            <Text style={[styles.price, hasDiscount && styles.priceDiscounted]}>
              {formatPrice(price)} {currency}
            </Text>
          </View>

          {/* Add to cart button */}
          <TouchableOpacity
            style={[styles.addButton, !isAvailable && styles.addButtonDisabled]}
            onPress={handleAddToCart}
            disabled={!isAvailable}
            activeOpacity={0.7}
          >
            <Ionicons
              name="add"
              size={20}
              color={isAvailable ? '#FFF' : SHOP_COLORS.textTertiary}
            />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    width: PRODUCT_CARD.width,
    backgroundColor: SHOP_COLORS.card,
    borderRadius: PRODUCT_CARD.borderRadius,
    overflow: 'hidden',
    marginBottom: PRODUCT_CARD.gap,
    ...SHOP_SHADOWS.card,
  },
  imageContainer: {
    width: '100%',
    height: PRODUCT_CARD.imageHeight,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  outOfStockOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: SHOP_COLORS.outOfStock,
    justifyContent: 'center',
    alignItems: 'center',
  },
  outOfStockText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  discountBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    borderRadius: 8,
    overflow: 'hidden',
  },
  discountGradient: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  discountText: {
    ...SHOP_FONTS.loyaltyBadge,
  },
  info: {
    padding: PRODUCT_CARD.padding,
  },
  title: {
    ...SHOP_FONTS.productTitleSmall,
    marginBottom: 8,
    minHeight: 36,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  priceBlock: {
    flex: 1,
  },
  oldPrice: {
    ...SHOP_FONTS.priceOld,
    marginBottom: 2,
  },
  price: {
    ...SHOP_FONTS.price,
  },
  priceDiscounted: {
    color: SHOP_COLORS.priceLoyalty,
  },
  addButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: SHOP_COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHOP_SHADOWS.badge,
  },
  addButtonDisabled: {
    backgroundColor: SHOP_COLORS.skeleton,
    shadowOpacity: 0,
    elevation: 0,
  },
});

export default React.memo(ProductCard);
