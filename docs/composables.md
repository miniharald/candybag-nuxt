# Composables Overview

This document describes the main composables used in the Candybag project. Composables are reusable logic modules for Vue 3, used to share state, functions, and utilities across components.

---

## useDragAndDrop
**File:** `composables/useDragAndDrop.ts`

Handles drag-and-drop logic for interactive UI elements, such as moving numbers or words in games. Provides state and event handlers for drag operations.

---

## useGameNavigation
**File:** `composables/useGameNavigation.ts`

Provides navigation helpers for moving between game screens, menus, and categories. Centralizes routing logic for game flows.

---

## useGamePoints
**File:** `composables/useGamePoints.ts`

Manages point awarding and tracking for games. Contains logic for updating user points, awarding bonuses, and integrating with backend APIs.

---

## useMathOperations
**File:** `composables/useMathOperations.ts`

Contains math problem generation, answer calculation, and utility functions for math games. Includes helpers for random operations, answer validation, and generating possible answers.

---

For details on usage, see inline comments in each file or refer to the main game components.
