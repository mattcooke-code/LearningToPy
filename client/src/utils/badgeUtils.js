// utils/badgeUtils.js
import { BADGES_BY_ID } from "../data/badges";

/**
 * Resolve a badge ID to its display metadata, falling back gracefully when the
 * ID isn't in the badge library (e.g. a badge was removed but a user still has
 * it in their progress).
 *
 * @param {string} badgeId
 * @returns {{ id: string, name: string, description?: string, image?: string }}
 */
export const getBadgeMetadata = (badgeId) => {
  const badge = BADGES_BY_ID[badgeId];
  return {
    id: badgeId,
    name: badge?.name || badgeId,
    description: badge?.description,
    image: badge?.image,
  };
};

/**
 * Map a list of badge IDs to display metadata, filtering falsy entries.
 *
 * @param {string[]} [badgeIds=[]]
 * @returns {Array<{ id: string, name: string, description?: string, image?: string }>}
 */
export const mapBadgeIds = (badgeIds = []) =>
  (badgeIds || []).filter(Boolean).map(getBadgeMetadata);
