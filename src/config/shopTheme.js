/**
 * Shop-specific Design Tokens
 * 
 * Extends the main app theme (src/styles/theme.js) with shop-specific tokens.
 * All base colors/spacing/typography are inherited from the main theme.
 * This file adds ONLY shop-specific extras (prices, cart, skeleton, etc.)
 * 
 * Usage: import { SHOP_COLORS, PRODUCT_CARD } from '../config/shopTheme';
 */

import { COLORS, SPACING, SHADOWS, RADIUS, TYPOGRAPHY, GRADIENTS } from '../styles/theme';

// ─── Re-export base theme for convenience ──────────────────────
export { COLORS, SPACING, SHADOWS, RADIUS, TYPOGRAPHY, GRADIENTS };

// ─── Shop-specific Colors ──────────────────────────────────────
export const SHOP_COLORS = {
  // Inherit from main theme
  primary: COLORS.primary,           // #A6C211 — Lime Green
  primaryLight: '#C5E147',           // Lighter lime for hover/active states
  secondary: COLORS.secondary,       // #1AAC7A — Sea Green
  accent: '#FF6B35',                 // Orange for CTA buttons (Add to Cart)
  
  // Backgrounds (from main theme)
  background: COLORS.background,     // #FAFAFA
  card: COLORS.white,                // #FFFFFF
  
  // Text (from main theme)
  text: COLORS.textPrimary,          // #2D2D2D
  textSecondary: COLORS.textSecondary, // #666666
  textTertiary: COLORS.textTertiary, // #999999
  
  // Price colors
  priceCurrent: COLORS.primary,      // #A6C211 — loyalty price
  priceOld: COLORS.textTertiary,     // #999999 — crossed out price
  priceLoyalty: COLORS.secondary,    // #1AAC7A — "price with card" highlight
  
  // Shop-specific states
  success: '#28A745',
  warning: '#FFC107',
  error: COLORS.error,               // #FF3B30
  
  // Cart badge
  badge: '#FF6B35',                  // Orange badge on cart icon
  badgeText: '#FFFFFF',
  
  // Skeleton loading
  skeleton: '#E9ECEF',
  skeletonHighlight: '#F5F5F5',
  
  // Out of stock overlay
  outOfStock: 'rgba(0, 0, 0, 0.4)',
  
  // Borders
  border: '#E9ECEF',
  borderLight: 'rgba(0, 0, 0, 0.05)',
};

// ─── Shop-specific Typography ──────────────────────────────────
export const SHOP_FONTS = {
  productTitle: {
    ...TYPOGRAPHY.h4,
    color: COLORS.textPrimary,
  },
  productTitleSmall: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
    lineHeight: 18,
  },
  price: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.primary,
  },
  priceLarge: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.primary,
  },
  priceOld: {
    fontSize: 14,
    fontWeight: '400',
    textDecorationLine: 'line-through',
    color: COLORS.textTertiary,
  },
  loyaltyBadge: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  cartCount: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  categoryTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.textPrimary,
  },
};

// ─── Product Card Dimensions ───────────────────────────────────
export const PRODUCT_CARD = {
  width: '48%',          // 2 columns with gap
  borderRadius: RADIUS.sm, // 12 — matches main theme
  imageHeight: 160,
  gap: SPACING.sm,       // 12 — gap between cards
  padding: SPACING.sm,   // 12
};

// ─── Shop Shadows ──────────────────────────────────────────────
export const SHOP_SHADOWS = {
  card: SHADOWS.sm,
  cardHover: SHADOWS.md,
  badge: {
    shadowColor: '#FF6B35',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
};

// ─── Shop Gradients ────────────────────────────────────────────
export const SHOP_GRADIENTS = {
  // Inherit from main app
  primary: GRADIENTS.lime,           // ['#A6C211', '#8FA60F']
  secondary: GRADIENTS.sea,          // ['#1AAC7A', '#159A6B']
  addToCart: ['#FF6B35', '#E55A2B'], // Orange CTA gradient
  loyaltyBadge: GRADIENTS.lime,      // Lime gradient for loyalty price badge
  skeleton: ['#E9ECEF', '#F5F5F5', '#E9ECEF'], // Skeleton shimmer
};

export default {
  SHOP_COLORS,
  SHOP_FONTS,
  PRODUCT_CARD,
  SHOP_SHADOWS,
  SHOP_GRADIENTS,
};
