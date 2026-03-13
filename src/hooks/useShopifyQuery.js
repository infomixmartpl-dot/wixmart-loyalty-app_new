/**
 * useShopifyQuery — Custom hook for Shopify Storefront API requests
 * 
 * SWR-style strategy:
 * 1. Return cached data immediately (if available)
 * 2. Fetch fresh data in background
 * 3. Update cache + state when fresh data arrives
 * 
 * Usage:
 *   const { data, loading, error, refetch } = useShopifyQuery(
 *     QUERIES.GET_COLLECTIONS,
 *     { first: 20 },
 *     { cacheKey: 'collections', ttl: 5 * 60 * 1000 }
 *   );
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { shopifyQuery } from '../config/shopify';

const CACHE_PREFIX = '@shopify_cache:';
const DEFAULT_TTL = 5 * 60 * 1000; // 5 minutes

/**
 * Read cached data from AsyncStorage
 * @param {string} key - Cache key
 * @param {number} ttl - Time-to-live in ms
 * @returns {object|null} - Cached data or null if expired/missing
 */
async function readCache(key, ttl) {
  try {
    const raw = await AsyncStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return null;

    const { data, timestamp } = JSON.parse(raw);
    const age = Date.now() - timestamp;

    // Return data even if stale (SWR) — caller decides whether to re-fetch
    return { data, isStale: age > ttl, age };
  } catch (error) {
    console.warn('[useShopifyQuery] Cache read error:', error);
    return null;
  }
}

/**
 * Write data to AsyncStorage cache
 * @param {string} key - Cache key
 * @param {object} data - Data to cache
 */
async function writeCache(key, data) {
  try {
    await AsyncStorage.setItem(
      CACHE_PREFIX + key,
      JSON.stringify({ data, timestamp: Date.now() })
    );
  } catch (error) {
    console.warn('[useShopifyQuery] Cache write error:', error);
  }
}

/**
 * Clear a specific cache entry
 * @param {string} key - Cache key to clear
 */
export async function clearShopifyCache(key) {
  try {
    await AsyncStorage.removeItem(CACHE_PREFIX + key);
  } catch (error) {
    console.warn('[useShopifyQuery] Cache clear error:', error);
  }
}

/**
 * Clear all Shopify cache entries
 */
export async function clearAllShopifyCache() {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const shopifyKeys = keys.filter(k => k.startsWith(CACHE_PREFIX));
    if (shopifyKeys.length > 0) {
      await AsyncStorage.multiRemove(shopifyKeys);
    }
  } catch (error) {
    console.warn('[useShopifyQuery] Cache clear all error:', error);
  }
}

/**
 * Custom hook for Shopify GraphQL queries with SWR caching
 * 
 * @param {string} query - GraphQL query string
 * @param {object} variables - Query variables
 * @param {object} options - { cacheKey, ttl, skip, onCompleted, onError }
 * @returns {{ data, loading, error, refetch, fromCache }}
 */
export default function useShopifyQuery(query, variables = {}, options = {}) {
  const {
    cacheKey = null,
    ttl = DEFAULT_TTL,
    skip = false,
    onCompleted = null,
    onError = null,
  } = options;

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(!skip);
  const [error, setError] = useState(null);
  const [fromCache, setFromCache] = useState(false);

  // Track if component is mounted to avoid state updates after unmount
  const mountedRef = useRef(true);
  // Track current request to avoid race conditions
  const requestIdRef = useRef(0);

  useEffect(() => {
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const fetchData = useCallback(async (isRefetch = false) => {
    if (skip) return;

    const currentRequestId = ++requestIdRef.current;

    // Step 1: Try cache first (SWR — Stale While Revalidate)
    if (cacheKey && !isRefetch) {
      const cached = await readCache(cacheKey, ttl);
      if (cached) {
        if (mountedRef.current && currentRequestId === requestIdRef.current) {
          setData(cached.data);
          setFromCache(true);
          setLoading(false);

          // If cache is fresh, skip network request
          if (!cached.isStale) {
            return;
          }
          // Cache is stale — continue to fetch fresh data in background
        }
      }
    }

    // Step 2: Network request
    if (!isRefetch && !data) {
      setLoading(true);
    }

    try {
      const freshData = await shopifyQuery(query, variables);

      if (mountedRef.current && currentRequestId === requestIdRef.current) {
        setData(freshData);
        setError(null);
        setFromCache(false);
        setLoading(false);

        // Step 3: Update cache
        if (cacheKey) {
          writeCache(cacheKey, freshData);
        }

        if (onCompleted) {
          onCompleted(freshData);
        }
      }
    } catch (err) {
      if (mountedRef.current && currentRequestId === requestIdRef.current) {
        setError(err);
        setLoading(false);

        if (onError) {
          onError(err);
        }
      }
    }
  }, [query, JSON.stringify(variables), cacheKey, ttl, skip]);

  // Initial fetch
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Manual refetch
  const refetch = useCallback(() => {
    setError(null);
    return fetchData(true);
  }, [fetchData]);

  return { data, loading, error, refetch, fromCache };
}
