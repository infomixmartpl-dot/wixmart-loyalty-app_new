/**
 * SkeletonCard — Animated placeholder for product cards
 * 
 * Displays a pulsing skeleton while product data is loading.
 * Uses React Native Animated API for smooth opacity animation.
 * Matches PRODUCT_CARD dimensions from shopTheme.
 * 
 * Usage:
 *   <SkeletonCard />               // Default product card skeleton
 *   <SkeletonCard count={6} />     // Render 6 skeleton cards (for grid)
 */

import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import { SHOP_COLORS, PRODUCT_CARD, SHOP_SHADOWS } from '../config/shopTheme';
import { SPACING, RADIUS } from '../styles/theme';

// ─── Animated Skeleton Block ───────────────────────────────────
const SkeletonBlock = ({ style }) => {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        styles.block,
        { opacity },
        style,
      ]}
    />
  );
};

// ─── Single Skeleton Card ──────────────────────────────────────
const SkeletonCard = ({ count = 1 }) => {
  if (count > 1) {
    return (
      <View style={styles.grid}>
        {Array.from({ length: count }).map((_, index) => (
          <View key={index} style={styles.card}>
            <SkeletonBlock style={styles.image} />
            <View style={styles.content}>
              <SkeletonBlock style={styles.titleLine1} />
              <SkeletonBlock style={styles.titleLine2} />
              <SkeletonBlock style={styles.priceLine} />
            </View>
          </View>
        ))}
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <SkeletonBlock style={styles.image} />
      <View style={styles.content}>
        <SkeletonBlock style={styles.titleLine1} />
        <SkeletonBlock style={styles.titleLine2} />
        <SkeletonBlock style={styles.priceLine} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
  },
  card: {
    width: PRODUCT_CARD.width,
    backgroundColor: SHOP_COLORS.card,
    borderRadius: PRODUCT_CARD.borderRadius,
    overflow: 'hidden',
    marginBottom: PRODUCT_CARD.gap,
    ...SHOP_SHADOWS.card,
  },
  block: {
    backgroundColor: SHOP_COLORS.skeleton,
    borderRadius: 6,
  },
  image: {
    width: '100%',
    height: PRODUCT_CARD.imageHeight,
    borderRadius: 0,
  },
  content: {
    padding: PRODUCT_CARD.padding,
  },
  titleLine1: {
    height: 14,
    width: '85%',
    marginBottom: 8,
  },
  titleLine2: {
    height: 14,
    width: '60%',
    marginBottom: 12,
  },
  priceLine: {
    height: 18,
    width: '40%',
  },
});

export default React.memo(SkeletonCard);
