import { useState, useEffect } from "react";
import { apiClient } from "../services/api";
import { getUserLocalDate } from "../utils/dateUtils";

export const useDashboardData = (
  user,
  isAuthenticated,
  authLoading,
  _locationPathname, // Accepted but unused — remount handles refresh
  updateTheme,
) => {
  const [data, setData] = useState({
    userProgress: null,
    surroundingLeaderboard: null,
    earnedBadgeIds: [],
    badgeProgressMap: {},
    loading: false,
    error: null,
  });

  useEffect(() => {
    if (authLoading || !isAuthenticated || !user) return;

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

      const progress =
        progressResult.status === "fulfilled" ? progressResult.value : null;
      const leaderboard =
        leaderboardResult.status === "fulfilled"
          ? leaderboardResult.value
          : null;
      const achievements =
        achievementsResult.status === "fulfilled"
          ? achievementsResult.value
          : null;

      if (progress?.courseProgressPercentage !== undefined) {
        updateTheme(progress.courseProgressPercentage);
      }

      const allBadges = achievements?.badges || [];

      const earnedBadgeIds = allBadges
        .filter((b) => b.status === "earned")
        .map((b) => b.id);

      const badgeProgressMap = {};
      allBadges.forEach((b) => {
        badgeProgressMap[b.id] = b.progressPercentage;
      });

      setData({
        userProgress: progress,
        surroundingLeaderboard: leaderboard,
        earnedBadgeIds,
        badgeProgressMap,
        loading: false,
        error:
          !progress && !leaderboard && !achievements
            ? "Failed to load dashboard data"
            : null,
      });
    };

    fetchData();
  }, [user, isAuthenticated, authLoading, updateTheme]);

  return data;
};
