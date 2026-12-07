// /client/src/constants/userConstants.js

/**
 * Age brackets that require privacy protections (e.g., hidden from public leaderboards).
 *
 * NOTE: Keep this in sync with the `ageBracket` enum in the backend User model.
 * Using a Set allows for O(1) lookups and easy expansion if new protected
 * brackets (like "under-13") are added in the future.
 */
export const PROTECTED_AGE_BRACKETS = new Set(["13-15"]);

/**
 * Full list of valid age brackets from the backend User model.
 * Useful for form validation, dropdowns, or type checking.
 */
export const VALID_AGE_BRACKETS = ["13-15", "16-17", "18+"];
