/**
 * ProductDetailScreen — Full product page
 * 
 * Features:
 * - Swipeable image carousel
 * - Product title, description, price
 * - Variant selector (size, color, etc.)
 * - "Price with WixMart card" vs regular price (Żabka style)
 * - Add to cart button with animation
 * - Stock availability indicator
 */

import React, { useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Dimensions,
  StyleSheet,
  Animated,
} from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

import i18n from '../config/i18n';
import { SHOP_COLORS, SHOP_FONTS, SHOP_GRADIENTS, SHOP_SHADOWS } from '../config/shopTheme';
import { COLORS, SPACING, RADIUS, SHADOWS, TYPOGRAPHY } from '../styles/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const IMAGE_HEIGHT = SCREEN_WIDTH * 0.85;

const ProductDetailScreen = ({ route, navigation }) => {
  const product = route.params?.product;
  const [selectedVariant, setSelectedVariant] = useState(0);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const addToCartScale = useRef(new Animated.Value(1)).current;

  if (!product) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{i18n.t('error')}</Text>
      </View>
    );
  }

  // Extract product data
  const title = product.title || '';
  const description = product.description || '';
  const variants = product.variants?.edges || [];
  const currentVariant = variants[selectedVariant]?.node;
  const price = currentVariant?.price?.amount || product.priceRange?.minVariantPrice?.amount;
  const compareAtPrice = currentVariant?.compareAtPrice?.amount;
  const currency = currentVariant?.price?.currencyCode || 'PLN';
  const isAvailable = currentVariant?.availableForSale !== false;
  const hasDiscount = compareAtPrice && parseFloat(compareAtPrice) > parseFloat(price);

  // Images — use all product images or featured image
  const images = product.images?.edges?.map(e => e.node.url) ||
    (product.featuredImage?.url ? [product.featuredImage.url] : []);

  const formatPrice = (amount) => parseFloat(amount).toFixed(2).replace('.', ',');

  // Loyalty price (5% discount for card holders)
  const loyaltyPrice = (parseFloat(price) * 0.95).toFixed(2).replace('.', ',');

  const handleAddToCart = useCallback(() => {
    if (!isAvailable) return;

    // Bounce animation
    Animated.sequence([
      Animated.spring(addToCartScale, { toValue: 0.9, useNativeDriver: true }),
      Animated.spring(addToCartScale, { toValue: 1, useNativeDriver: true }),
    ]).start();

    // TODO: Фаза 2 — CartContext.addToCart
    console.log('[ProductDetail] Add to cart:', title, currentVariant?.id);
  }, [isAvailable, title, currentVariant]);

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const onImageScroll = useCallback((e) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
    setCurrentImageIndex(index);
  }, []);

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        bounces={true}
      >
        {/* Image Carousel */}
        <View style={styles.imageSection}>
          {images.length > 0 ? (
            <>
              <FlatList
                data={images}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onScroll={onImageScroll}
                scrollEventThrottle={16}
                keyExtractor={(_, i) => i.toString()}
                renderItem={({ item }) => (
                  <Image
                    source={{ uri: item }}
                    style={styles.productImage}
                    contentFit="cover"
                    transition={300}
                  />
                )}
              />
              {/* Image dots */}
              {images.length > 1 && (
                <View style={styles.dotsContainer}>
                  {images.map((_, i) => (
                    <View
                      key={i}
                      style={[styles.dot, i === currentImageIndex && styles.dotActive]}
                    />
                  ))}
                </View>
              )}
            </>
          ) : (
            <View style={styles.placeholderImage}>
              <Ionicons name="image-outline" size={64} color={SHOP_COLORS.textTertiary} />
            </View>
          )}

          {/* Back button */}
          <TouchableOpacity style={styles.backButton} onPress={handleBack}>
            <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>

        {/* Product Info */}
        <View style={styles.infoSection}>
          {/* Title */}
          <Text style={styles.title}>{title}</Text>

          {/* Availability */}
          <View style={styles.availabilityRow}>
            <View style={[styles.stockDot, { backgroundColor: isAvailable ? SHOP_COLORS.success : SHOP_COLORS.error }]} />
            <Text style={[styles.stockText, { color: isAvailable ? SHOP_COLORS.success : SHOP_COLORS.error }]}>
              {isAvailable ? i18n.t('inStock') : i18n.t('outOfStock')}
            </Text>
          </View>

          {/* Price Section — Żabka style */}
          <View style={styles.priceSection}>
            {/* Loyalty price */}
            <View style={styles.loyaltyPriceCard}>
              <LinearGradient
                colors={SHOP_GRADIENTS.primary}
                style={styles.loyaltyGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <View style={styles.loyaltyHeader}>
                  <Ionicons name="card" size={16} color="#FFF" />
                  <Text style={styles.loyaltyLabel}>{i18n.t('priceWithCard')}</Text>
                </View>
                <Text style={styles.loyaltyPrice}>{loyaltyPrice} {currency}</Text>
              </LinearGradient>
            </View>

            {/* Regular price */}
            <View style={styles.regularPriceCard}>
              <Text style={styles.regularLabel}>{i18n.t('regularPrice')}</Text>
              <Text style={styles.regularPrice}>
                {hasDiscount ? formatPrice(compareAtPrice) : formatPrice(price)} {currency}
              </Text>
              {hasDiscount && (
                <Text style={styles.discountedPrice}>{formatPrice(price)} {currency}</Text>
              )}
            </View>
          </View>

          {/* Variants */}
          {variants.length > 1 && (
            <View style={styles.variantsSection}>
              <Text style={styles.variantsTitle}>{i18n.t('selectVariant')}</Text>
              <View style={styles.variantsRow}>
                {variants.map((v, index) => (
                  <TouchableOpacity
                    key={v.node.id}
                    style={[
                      styles.variantChip,
                      index === selectedVariant && styles.variantChipSelected,
                      !v.node.availableForSale && styles.variantChipUnavailable,
                    ]}
                    onPress={() => setSelectedVariant(index)}
                    disabled={!v.node.availableForSale}
                  >
                    <Text style={[
                      styles.variantText,
                      index === selectedVariant && styles.variantTextSelected,
                      !v.node.availableForSale && styles.variantTextUnavailable,
                    ]}>
                      {v.node.title}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* Description */}
          {description.length > 0 && (
            <View style={styles.descriptionSection}>
              <Text style={styles.descriptionTitle}>{i18n.t('description')}</Text>
              <Text style={styles.descriptionText}>{description}</Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Bottom Add to Cart Bar */}
      <View style={styles.bottomBar}>
        <View style={styles.bottomPrice}>
          <Text style={styles.bottomPriceLabel}>{i18n.t('price')}</Text>
          <Text style={styles.bottomPriceValue}>{formatPrice(price)} {currency}</Text>
        </View>

        <Animated.View style={{ transform: [{ scale: addToCartScale }], flex: 1 }}>
          <TouchableOpacity
            style={[styles.addToCartButton, !isAvailable && styles.addToCartDisabled]}
            onPress={handleAddToCart}
            disabled={!isAvailable}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={isAvailable ? SHOP_GRADIENTS.addToCart : ['#CCC', '#BBB']}
              style={styles.addToCartGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Ionicons name="cart" size={20} color="#FFF" />
              <Text style={styles.addToCartText}>
                {isAvailable ? i18n.t('addToCart') : i18n.t('outOfStock')}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    ...TYPOGRAPHY.body,
    color: SHOP_COLORS.textSecondary,
  },

  // Image Section
  imageSection: {
    height: IMAGE_HEIGHT,
    backgroundColor: '#FFF',
    position: 'relative',
  },
  productImage: {
    width: SCREEN_WIDTH,
    height: IMAGE_HEIGHT,
  },
  placeholderImage: {
    width: SCREEN_WIDTH,
    height: IMAGE_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: SHOP_COLORS.skeleton,
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.sm,
  },
  dotsContainer: {
    position: 'absolute',
    bottom: 12,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  dotActive: {
    backgroundColor: '#FFF',
    width: 20,
  },

  // Info Section
  infoSection: {
    padding: SPACING.lg,
  },
  title: {
    ...TYPOGRAPHY.h2,
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  availabilityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  stockDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  stockText: {
    fontSize: 13,
    fontWeight: '600',
  },

  // Price Section
  priceSection: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  loyaltyPriceCard: {
    flex: 1,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
  },
  loyaltyGradient: {
    padding: SPACING.md,
  },
  loyaltyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  loyaltyLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
  },
  loyaltyPrice: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFF',
  },
  regularPriceCard: {
    flex: 1,
    backgroundColor: SHOP_COLORS.card,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    ...SHADOWS.sm,
  },
  regularLabel: {
    fontSize: 12,
    color: SHOP_COLORS.textTertiary,
    marginBottom: 4,
  },
  regularPrice: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  discountedPrice: {
    ...SHOP_FONTS.priceOld,
    marginTop: 2,
  },

  // Variants
  variantsSection: {
    marginBottom: SPACING.lg,
  },
  variantsTitle: {
    ...TYPOGRAPHY.h4,
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  variantsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
  },
  variantChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
    borderRadius: RADIUS.round,
    backgroundColor: SHOP_COLORS.card,
    borderWidth: 2,
    borderColor: SHOP_COLORS.border,
  },
  variantChipSelected: {
    borderColor: COLORS.primary,
    backgroundColor: 'rgba(166, 194, 17, 0.1)',
  },
  variantChipUnavailable: {
    opacity: 0.4,
  },
  variantText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.textPrimary,
  },
  variantTextSelected: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  variantTextUnavailable: {
    textDecorationLine: 'line-through',
  },

  // Description
  descriptionSection: {
    marginBottom: SPACING.lg,
  },
  descriptionTitle: {
    ...TYPOGRAPHY.h4,
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  descriptionText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    lineHeight: 22,
  },

  // Bottom Bar
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    paddingBottom: SPACING.xl,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: SHOP_COLORS.borderLight,
    ...SHADOWS.lg,
    gap: SPACING.md,
  },
  bottomPrice: {
    minWidth: 80,
  },
  bottomPriceLabel: {
    fontSize: 12,
    color: SHOP_COLORS.textTertiary,
  },
  bottomPriceValue: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  addToCartButton: {
    borderRadius: RADIUS.md,
    overflow: 'hidden',
  },
  addToCartDisabled: {
    opacity: 0.6,
  },
  addToCartGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    gap: 8,
  },
  addToCartText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFF',
  },
});

export default ProductDetailScreen;
