---
name: wixmart-loyalty-app
description: WixMart Loyalty App — project context, architecture, constants, and Shopify integration rules
---

# WixMart Loyalty App — Project Skill

## Critical Rules
1. **ЗАВЖДИ спілкуватись та вести всі роздуми УКРАЇНСЬКОЮ мовою** — коди, коментарі в коді англійською, але все спілкування з користувачем — українською
2. **NEVER modify existing working screens** (CardScreen, NewsScreen, StoreScreen, ProfileScreen) without explicit request
2. **ALWAYS use i18n** for user-facing text (`i18n.t('key')`) — PL primary, UA, EN
3. **Firestore users are keyed by phone number** (e.g., `+48123456789`)
4. **gestureEnabled: false** on all Stack screens — intentional, prevents accidental swipe-back
5. **No Expo Go for Shopify** — native modules require EAS Development Build
6. **Test Metro before committing** — `npx expo start --clear`
7. **Update CHANGELOG.md** after each feature

## App Workspace
- **Path:** `/Users/andrericone/Desktop/Робочий стіл — MacBook Air — Andre/wixmart-loyalty-app`
- **Shell access:** use glob `/Users/andrericone/Desktop/*/wixmart-loyalty-app/` (Unicode issues with direct path)
- **Existing theme:** `src/styles/theme.js` — COLORS, SPACING, TYPOGRAPHY, SHADOWS, RADIUS, GLASS, GRADIENTS, ANIMATION
- **Glass components:** `src/styles/GlassComponents.js` — GlassCard, LightCard

## Architecture
- **Mobile App:** React Native (Expo SDK 53) 
- **Backend:** Firebase (Firestore, Cloud Functions v2, Hosting)
- **Server:** Express.js on Vercel (push notifications, Google Places API)
- **Admin:** Static HTML/JS on Firebase Hosting
- **Entry:** `index.js` → `App.js`
- **Navigation:** `@react-navigation/native` (Bottom Tabs + Stack)

## Shopify Integration (NEW — 2026-03)

### Setup
- **Shopify Store:** `3a3510-a9.myshopify.com` (Delikatesy Świata)
- **Plan:** Shopify Grow (no Multipass SSO)
- **Channel:** Headless (installed via Shopify App Store)
- **Library:** `@shopify/storefront-api-client` (official)

### Storefront API (version 2026-01)
- **Endpoint:** `POST https://3a3510-a9.myshopify.com/api/2026-01/graphql.json`
- **Auth header:** `X-Shopify-Storefront-Access-Token: {public_token}`
- **Public token:** stored in `.env` → `SHOPIFY_STOREFRONT_PUBLIC_TOKEN`
- **Private token:** stored in Firebase Cloud Functions secrets (NEVER in client)
- **No rate limits** on request count (only bot protection via 430 status)
- **Tokenless access:** supports Products, Collections, Cart, Search (complexity limit: 1000)
- **Token required for:** Customer data, Metafields, Product Tags

### Cart API (CartInput)
```graphql
# Key inputs for cartCreate mutation:
input CartInput {
  lines: [CartLineInput!]        # merchandiseId + quantity
  discountCodes: [String!]       # e.g. ["LOYALTY5"]
  buyerIdentity: CartBuyerIdentityInput {
    email, phone, countryCode: "PL"
    customerAccessToken          # for logged-in customers
  }
  delivery: CartDeliveryInput    # addresses for delivery
}
```
- `cartCreate` returns `checkoutUrl` → used in Checkout Sheet Kit
- `cartLinesAdd/Update/Remove` for modifying cart
- `cartDiscountCodesUpdate` for loyalty promo codes

### Products Query Filters
```
query: "tag:my_tag"              # by tag
query: "product_type:słodycze"   # by type
query: "vendor:ROSHEN"           # by vendor
query: "available_for_sale:true" # in stock only
query: "variants.price:>10"     # by price
sortKey: BEST_SELLING | PRICE | TITLE | CREATED_AT
```

### 6 Active Shopify Locations
| Key | Name | Address |
|---|---|---|
| blonie | WixMart - Błonie | Warszawska 8 |
| nowyDwor | WixMart - Nowy Dwór | Przejazd 12 |
| pruszkow | WixMart - Pruszków (default) | Kraszewskiego 44/1 |
| plock | WixMart - Płock | Tumska 15 |
| sochaczew | WixMart - Sochaczew | Płocka 40A |
| warszawa | WixMart - Warszawa | Pory 55, U3 |

### Delivery Strategy
- **InPost Paczkomat:** active (contract exists)
- **Click & Collect:** implementing (all 6 locations)
- **Local delivery:** TBD (Glovo/Uber style — leave interface ready)

### Auth Strategy (Shopify Grow)
- **MVP:** Guest checkout (email/phone from WixMart profile → buyerIdentity)
- **v2:** Auto-create Shopify customer on WixMart registration
- **v3:** Full sync with Customer Access Token

## Existing Constants
- **Firebase Project:** `loyaltyapp-b9595`
- **Bundle ID:** `com.wixmart.loyalty` (iOS + Android)
- **App Version:** 2.0.2 (Build 74)
- **Languages:** PL (primary), UA, EN

## Firestore Collections
| Collection | Key | Purpose |
|---|---|---|
| `users` | phone number | User profiles, loyalty cards |
| `news` | auto ID | News/promotions |
| `stores` | auto ID | Physical stores |
| `chats` | `{uid}_{phone}` | AI chat history |
| `orders` | shopifyOrderId | **NEW** — Shop orders |

## Key Files
| File | Purpose |
|---|---|
| `src/config/firebase.js` | Firebase client config |
| `src/config/i18n.js` | Internationalization (PL/UA/EN) |
| `src/config/shopify.js` | **NEW** — Shopify Storefront API client |
| `functions/index.js` | Cloud Functions (push, sync, webhooks) |
| `server/index.js` | Express server (Vercel) |
| `admin/app_v4.js` | Admin panel logic |

## Development Workflow
1. Always read this skill first
2. Check CHANGELOG.md for latest changes
3. Test with `npx expo start --clear`
4. For Shopify features: need EAS Development Build (not Expo Go)
5. Update i18n.js with new translations
6. Update SKILL.md when adding new collections/constants
