/**
 * ShopSearchBar — Search component for the shop catalog
 * 
 * Debounced search input that queries Shopify Storefront API.
 * Shows search suggestions as user types.
 */

import React, { useState, useCallback, useRef } from 'react';
import { View, TextInput, TouchableOpacity, FlatList, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SHOP_COLORS, SHOP_FONTS } from '../config/shopTheme';
import { SPACING, RADIUS, SHADOWS } from '../styles/theme';
import { shopifyQuery, QUERIES } from '../config/shopify';
import i18n from '../config/i18n';

const DEBOUNCE_MS = 300;

const ShopSearchBar = ({ onSearch, onSelectProduct, placeholder }) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searching, setSearching] = useState(false);
  const debounceRef = useRef(null);

  const handleChangeText = useCallback((text) => {
    setQuery(text);

    // Clear previous debounce
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    if (text.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    // Debounce search
    debounceRef.current = setTimeout(async () => {
      setSearching(true);
      try {
        const data = await shopifyQuery(QUERIES.SEARCH_PRODUCTS, {
          query: text,
          first: 6,
        });
        const results = data?.products?.edges || [];
        setSuggestions(results);
        setShowSuggestions(results.length > 0);
      } catch (error) {
        console.warn('[ShopSearchBar] Search error:', error);
        setSuggestions([]);
      } finally {
        setSearching(false);
      }
    }, DEBOUNCE_MS);
  }, []);

  const handleSubmit = useCallback(() => {
    setShowSuggestions(false);
    onSearch?.(query);
  }, [query, onSearch]);

  const handleSelectSuggestion = useCallback((product) => {
    setQuery(product.node.title);
    setShowSuggestions(false);
    onSelectProduct?.(product.node);
  }, [onSelectProduct]);

  const handleClear = useCallback(() => {
    setQuery('');
    setSuggestions([]);
    setShowSuggestions(false);
    onSearch?.('');
  }, [onSearch]);

  return (
    <View style={styles.container}>
      {/* Search Input */}
      <View style={styles.inputContainer}>
        <Ionicons name="search" size={20} color={SHOP_COLORS.textTertiary} style={styles.searchIcon} />
        <TextInput
          style={styles.input}
          value={query}
          onChangeText={handleChangeText}
          onSubmitEditing={handleSubmit}
          placeholder={placeholder || i18n.t('searchProducts')}
          placeholderTextColor={SHOP_COLORS.textTertiary}
          returnKeyType="search"
          autoCorrect={false}
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={handleClear} style={styles.clearButton}>
            <Ionicons name="close-circle" size={20} color={SHOP_COLORS.textTertiary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Suggestions Dropdown */}
      {showSuggestions && (
        <View style={styles.suggestionsContainer}>
          <FlatList
            data={suggestions}
            keyExtractor={(item) => item.node.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.suggestionItem}
                onPress={() => handleSelectSuggestion(item)}
              >
                <Ionicons name="search-outline" size={16} color={SHOP_COLORS.textTertiary} />
                <Text style={styles.suggestionText} numberOfLines={1}>
                  {item.node.title}
                </Text>
                <Text style={styles.suggestionPrice}>
                  {parseFloat(item.node.priceRange?.minVariantPrice?.amount).toFixed(2).replace('.', ',')} zł
                </Text>
              </TouchableOpacity>
            )}
            keyboardShouldPersistTaps="handled"
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    zIndex: 10,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: SHOP_COLORS.card,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.sm,
    height: 44,
    ...SHADOWS.sm,
  },
  searchIcon: {
    marginRight: SPACING.xs,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: SHOP_COLORS.text,
  },
  clearButton: {
    padding: 4,
  },
  suggestionsContainer: {
    position: 'absolute',
    top: 48,
    left: 0,
    right: 0,
    backgroundColor: SHOP_COLORS.card,
    borderRadius: RADIUS.sm,
    maxHeight: 240,
    ...SHADOWS.md,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: SHOP_COLORS.borderLight,
  },
  suggestionText: {
    flex: 1,
    fontSize: 14,
    color: SHOP_COLORS.text,
    marginLeft: SPACING.xs,
  },
  suggestionPrice: {
    fontSize: 13,
    fontWeight: '600',
    color: SHOP_COLORS.primary,
    marginLeft: SPACING.xs,
  },
});

export default React.memo(ShopSearchBar);
