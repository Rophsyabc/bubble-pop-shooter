# Technical Specification: Shop & Economy System

## 1. Overview
The "Bubble Pop!" shop allows players to purchase boosters, power-ups, and special bundles using in-game currency (Coins) or real-money transactions (IAP). This spec defines the logic for inventory management, currency handling, and the purchase flow.

## 2. Data Models

### A. Currency Types
*   **Soft Currency (Coins):** Earned through gameplay, daily rewards, and tournaments.
*   **Hard Currency (Gems/Diamonds):** Primarily obtained via IAP or rare milestone achievements.

### B. Shop Items (JSON Schema)
```json
{
  "item_id": "string",
  "name": "string",
  "category": "booster | bundle | currency",
  "description": "string",
  "price": {
    "currency_type": "coins | gems | real_money",
    "amount": "float"
  },
  "content": [
    { "type": "booster_id", "quantity": 5 }
  ],
  "is_limited_time": "boolean",
  "discount_percent": "integer"
}
```

## 3. Core Logic Systems

### A. Purchase Validation Flow
1.  **Selection:** Player taps "Buy" on a shop card (e.g., {{DATA:SCREEN:SCREEN_43}}).
2.  **Inventory Check:** System checks if the player has enough currency.
3.  **Transaction:**
    *   **Coins/Gems:** Deduct balance locally and sync with the server (e.g., Firebase/PlayFab).
    *   **Real Money:** Initiate App Store / Google Play billing flow.
4.  **Fullfillment:** Add items to `player_inventory` and trigger the "Prize Unlocking" animation ({{DATA:SCREEN:SCREEN_29}}).

### B. Inventory Management
The inventory must persist across sessions.
*   **Booster Logic:** When a player starts a level ({{DATA:SCREEN:SCREEN_39}}), the system checks the inventory count for equipped boosters.
*   **Consumption:** Boosters are only deducted from the inventory *after* the level begins to prevent loss on accidental clicks.

## 4. UI/UX States
*   **Insufficient Funds:** If a player tries to buy an item without enough coins, trigger a "Coin Store" pop-up or redirect to the currency section of the shop.
*   **Limited Offers:** The "Mega Pack" promo should have a server-side timer to handle expiration.
*   **Visual Feedback:** Use haptic feedback and the "Collect" animation sequence to confirm successful purchases.

## 5. Security & Anti-Cheat
*   **Server-Side Verification:** All currency transactions and inventory changes must be validated against a server to prevent local file manipulation.
*   **Receipt Validation:** For real-money purchases, the game must verify the transaction receipt with Apple/Google servers before granting items.

---
**Next Step:** Would you like me to design a specific **Purchase Confirmation** pop-up, or shall we move on to the **Clan/Social** technical logic?