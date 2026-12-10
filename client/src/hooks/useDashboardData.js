// hooks/useDashboardData.js
import { useState, useEffect, useCallback } from "react";
import { apiClient } from "../services/api";
import { getUserLocalDate } from "../utils/dateUtils";

/**
 * Shared dashboard/profile data hook.
 *
 * Fetches /progress/current, /progress/leaderboard/around-me, and
 * /progress/achievements in parallel via Promise.allSettled.
 *
 * Failure model — partial failures degrade gracefully and retain
 * last-known-good data across refetches:
 * - A failed request keeps the previously loaded value for that resource
 *   (never overwrites with null/empty).
 * - `error` is set only when there is no progress data at all (the page is
 *   not useful without it). It is never set on a refetch that has prior data.
 * - `achievementsError` is true only when /achievements has *never*
 *   succeeded. It stays false once badges have loaded, even if a later
 *   refetch fails (stale data is preferred over an error banner).
 * - A failed leaderboard fetch leaves `surroundingLeaderboard` null or at
 *   its previous value; consumers handle null.
 *
 * @param {Object} user
 * @param {boolean} isAuthenticated
 * @param {boolean} authLoading
 * @param {(percentage: number) => void} updateTheme  Must be referentially
 *   stable (useCallback), as it is an effect dependency.
 * @returns {{
 *   userProgress: Object|null,
 *   surroundingLeaderboard: Object|null,
 *   earnedBadgeIds: string[],
 *  badgeProgressMap: Record<string, number>,
 *   achievementsError: boolean,
 *   loading: boolean,
 *   error: string|null,
 *   refetch: () => void,
 * }}
 */
export const useDashboardData = (
  user,
  isAuthenticated,
  authLoading,
  updateTheme,
) => {
  const [data, setData] = useState({
    userProgress: null,
    surroundingLeaderboard: null,
    earnedBadgeIds: [],
    badgeProgressMap: {},
    achievementsLoaded: false, // internal; stripped from the return value
    achievementsError: false,
    loading: false,
    error: null,
  });

  // Bumping this token re-runs the effect (used by retry buttons).
  const [refetchToken, setRefetchToken] = useState(0);

  useEffect(() => {
    if (authLoading || !isAuthenticated || !user) return;

    let cancelled = false;

    const fetchData = async () => {
      setData((prev) => ({ ...prev, loading: true, error: null }));

      const [progressResult, leaderboardResult, achievementsResult] =
        await Promise.allSettled([
          apiClient.get(
            `/progress/current?userLocalDate=${getUserLocalDate()}`,
          ),
          apiClient.get("/progress/leaderboard/around-me"),
          apiClient.get("/progress/achievements"),
        ]);

      if (cancelled) return;

      const progress =
        progressResult.status === "fulfilled" ? progressResult.value : null;
      const leaderboard =
        leaderboardResult.status === "fulfilled"
          ? leaderboardResult.value
          : null;
      const achievementsOk = achievementsResult.status === "fulfilled";

      // Only theme from fresh data, never from retained previous values.
      if (progress?.courseProgressPercentage !== undefined) {
        updateTheme(progress.courseProgressPercentage);
      }

      // Derive badge data only if the achievements request succeeded.
      let earnedBadgeIds = null;
      let badgeProgressMap = null;
      if (achievementsOk) {
        const allBadges = achievementsResult.value?.badges || [];
        earnedBadgeIds = allBadges
          .filter((b) => b.status === "earned")
          .map((b) => b.id);
        badgeProgressMap = {};
        allBadges.forEach((b) => {
          badgeProgressMap[b.id] = b.progressPercentage;
        });
      }

      setData((prev) => {
        const userProgress = progress ?? prev.userProgress;

        return {
          userProgress,
          surroundingLeaderboard: leaderboard ?? prev.surroundingLeaderboard,
          earnedBadgeIds: earnedBadgeIds ?? prev.earnedBadgeIds,
          badgeProgressMap: badgeProgressMap ?? prev.badgeProgressMap,
          achievementsLoaded: achievementsOk || prev.achievementsLoaded,
          achievementsError: !achievementsOk && !prev.achievementsLoaded,
          loading: false,
          // Progress is critical; leaderboard/achievements are optional.
          error: userProgress
            ? null
            : "Failed to load your progress. Please try again.",
        };
      });
    };

    fetchData();

    return () => {
      cancelled = true;
    };
  }, [user, isAuthenticated, authLoading, updateTheme, refetchToken]);

  const refetch = useCallback(() => setRefetchToken((t) => t + 1), []);

  // Strip the internal flag so it isn't part of the public hook contract.
  const { achievementsLoaded: _internalAchievementsLoaded, ...publicData } =
    data;

  return { ...publicData, refetch };
};
