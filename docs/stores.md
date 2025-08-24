# Pinia Stores Overview

This document describes the main Pinia stores used in the Candybag project. Stores are used for centralized state management and API calls, ensuring consistent data flow across the app.

---

## gamesStore
**File:** `stores/gamesStore.ts`

- Manages game logic, state, and API calls for all game types (math, spelling, reading, etc).
- Handles math problem generation, answer validation, and game session management.
- Provides actions for fetching games, categories, and updating game-specific points.

---

## userStore
**File:** `stores/userStore.ts`

- Manages user state, authentication, and profile data.
- Handles user level, progress tracking, and game settings.
- Provides actions for updating points, fetching user info, and managing preferences.

---

For details on usage, see inline comments in each store file or refer to the main game components.
