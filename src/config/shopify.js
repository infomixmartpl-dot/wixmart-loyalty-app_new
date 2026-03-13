/**
 * Shopify Storefront API Configuration
 * 
 * Uses the official @shopify/storefront-api-client for GraphQL queries.
 * Public access token is safe to use in mobile apps (client-side).
 * 
 * @see https://shopify.dev/docs/api/storefront
 */

import { createStorefrontApiClient } from '@shopify/storefront-api-client';

// ─── Shopify Client ────────────────────────────────────────────
export const shopifyClient = createStorefrontApiClient({
  storeDomain: 'https://3a3510-a9.myshopify.com',
  apiVersion: '2026-01',
  publicAccessToken: '8f1c193422d72636d7dbf5471e2da25b',
});

// ─── Shopify Locations (6 active) ──────────────────────────────
// Mapped from Shopify Admin → Settings → Locations
export const SHOPIFY_LOCATIONS = {
  blonie: {
    name: 'WixMart - Błonie',
    address: 'Warszawska 8, Błonie',
    shopifyLocationName: 'WixMart - Błonie',
  },
  nowyDwor: {
    name: 'WixMart - Nowy Dwór',
    address: 'Przejazd 12, Nowy Dwór Mazowiecki',
    shopifyLocationName: 'WixMart - Nowy Dwór Mazowiecki',
  },
  pruszkow: {
    name: 'WixMart - Pruszków',
    address: 'Kraszewskiego 44/1, 05-800 Pruszków',
    shopifyLocationName: 'WixMart - Pruszkow',
    isDefault: true,
  },
  plock: {
    name: 'WixMart - Płock',
    address: 'Tumska 15, Płock',
    shopifyLocationName: 'WixMart - Płock',
  },
  sochaczew: {
    name: 'WixMart - Sochaczew',
    address: 'Płocka 40A, Sochaczew',
    shopifyLocationName: 'WixMart - Sochaczew',
  },
  warszawa: {
    name: 'WixMart - Warszawa',
    address: 'Pory 55, U3, Warszawa',
    shopifyLocationName: 'WixMart - Warszawa',
  },
};

// ─── API Helpers ───────────────────────────────────────────────

/**
 * Execute a Storefront API GraphQL query
 * @param {string} query - GraphQL query string
 * @param {object} variables - Query variables
 * @returns {Promise<object>} - Query result data
 */
export async function shopifyQuery(query, variables = {}) {
  try {
    const { data, errors } = await shopifyClient.request(query, { variables });
    if (errors) {
      console.error('[Shopify API] Query errors:', errors);
      throw new Error(errors.message || 'Shopify API error');
    }
    return data;
  } catch (error) {
    console.error('[Shopify API] Request failed:', error);
    throw error;
  }
}

// ─── Common Queries ────────────────────────────────────────────

export const QUERIES = {
  // Get all collections (categories)
  GET_COLLECTIONS: `
    query getCollections($first: Int!) {
      collections(first: $first) {
        edges {
          node {
            id
            title
            handle
            image {
              url
              altText
            }
          }
        }
      }
    }
  `,

  // Get products from a collection
  GET_COLLECTION_PRODUCTS: `
    query getCollectionProducts($handle: String!, $first: Int!, $after: String) {
      collection(handle: $handle) {
        title
        products(first: $first, after: $after) {
          pageInfo {
            hasNextPage
            endCursor
          }
          edges {
            node {
              id
              title
              handle
              description
              featuredImage {
                url
                altText
              }
              priceRange {
                minVariantPrice {
                  amount
                  currencyCode
                }
              }
              compareAtPriceRange {
                minVariantPrice {
                  amount
                  currencyCode
                }
              }
              variants(first: 5) {
                edges {
                  node {
                    id
                    title
                    availableForSale
                    price {
                      amount
                      currencyCode
                    }
                    compareAtPrice {
                      amount
                      currencyCode
                    }
                  }
                }
              }
              tags
            }
          }
        }
      }
    }
  `,

  // Search products
  SEARCH_PRODUCTS: `
    query searchProducts($query: String!, $first: Int!) {
      products(first: $first, query: $query) {
        edges {
          node {
            id
            title
            handle
            featuredImage {
              url
            }
            priceRange {
              minVariantPrice {
                amount
                currencyCode
              }
            }
          }
        }
      }
    }
  `,

  // Create cart
  CREATE_CART: `
    mutation cartCreate($input: CartInput!) {
      cartCreate(input: $input) {
        cart {
          id
          checkoutUrl
          totalQuantity
          cost {
            totalAmount { amount currencyCode }
            subtotalAmount { amount currencyCode }
          }
        }
        userErrors { field message }
      }
    }
  `,
};

export default shopifyClient;
