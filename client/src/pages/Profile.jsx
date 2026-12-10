// Profile.jsx
import { useState } from "react";
import { useLocation } from "react-router-dom";
// CONTEXT
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
// HOOKS, MODALS, & DATA
import { useDashboardData } from "../hooks/useDashboardData";
import BadgeModal from "../modals/BadgeModal";
import { getBadgeMetadata } from "../utils/badgeUtils";
// COMPONENTS
import AccountManagementCard from "../components/profile/AccountManagementCard";
import LearningStatsCard from "../components/profile/LearningStatsCard";
import LevelProgressCard from "../components/profile/LevelProgressCard";
import PrivacySettings from "../components/settings/PrivacySettings";
import BackToTopButton from "../components/ui/BackToTopButton";
import LoadingState from "../components/ui/LoadingState";
// ICONS
import { Award, Sparkles } from "lucide-react";

/**
 * @fileoverview
 * Authenticated user profile page — a composition root for a 2×2 stat grid,
 * a badge collection, and a badge detail modal. All visual work is delegated
 * to components/profile/* and components/settings/*.
 */

const Profile = () => {
  const {
    user,
    isAuthenticated,
    loading: authLoading,
    updateUser,
    triggerLeaderboardRefresh,
  } = useAuth();
  const { updateThemeFromCourseProgress } = useTheme();
  const location = useLocation();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeAccountSection, setActiveAccountSection] = useState(null);

  const {
    userProgress,
    earnedBadgeIds = [],
    badgeProgressMap,
    loading,
    achievementsError,
    refetch,
  } = useDashboardData(
    user,
    isAuthenticated,
    authLoading,
    updateThemeFromCourseProgress,
  );

  const handlePrivacyUpdate = (newPrivacySettings) => {
    updateUser({ privacySettings: newPrivacySettings });
    triggerLeaderboardRefresh();
  };

  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);

  if (authLoading) {
    return (
      <LoadingState
        message="Verifying your identity..."
        height="min-h-[50vh]"
      />
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <p className="text-gray-600 dark:text-gray-400">
          Please log in to view your profile.
        </p>
      </div>
    );
  }

  const stats = userProgress?.stats ?? {};

  return (
    <div className="container mx-auto px-6 py-10">
      {/* Header */}
      <div className="mb-10 rounded-3xl bg-python-blue p-8 text-white shadow-lg dark:bg-python-dark">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
          <div className="w-full min-w-0">
            <p className="text-sm uppercase tracking-[0.4em] text-white/80">
              Profile
            </p>
            <h1 className="mt-3 text-3xl font-bold sm:text-4xl lg:text-5xl text-python-yellow wrap-break-word">
              Welcome back, {user?.username}
            </h1>
            <p className="mt-3 max-w-2xl text-white/90 wrap-break-word">
              Track your learning milestones, celebrate your achievements, and
              see every badge you&apos;ve unlocked along the way.
            </p>
          </div>

          <div className="shrink-0 rounded-2xl p-6 backdrop-blur bg-python-yellow text-python-blue">
            <p className="flex items-center text-sm font-medium uppercase tracking-wide text-gray-900">
              <Sparkles className="mr-2 h-4 w-4" /> Earned Badges
            </p>
            <p className="mt-1 text-4xl font-bold text-gray-900">
              {loading
                ? "..."
                : earnedBadgeIds.length.toString().padStart(2, "0")}
            </p>
          </div>
        </div>
      </div>

      {/* 2×2 stat grid */}
      <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        <LevelProgressCard
          level={userProgress?.level || user?.level || 1}
          xp={userProgress?.xp || user?.xp || 0}
          streak={user?.streak || 0}
          currentModule={userProgress?.currentModule}
          maxLevel={userProgress?.maxLevel}
          courseComplete={userProgress?.courseComplete === true}
        />

        <PrivacySettings user={user} onUpdate={handlePrivacyUpdate} />

        <AccountManagementCard
          activeSection={activeAccountSection}
          onSectionChange={setActiveAccountSection}
        />

        <LearningStatsCard
          lessonsThisWeek={stats.lessonsThisWeek ?? 0}
          averageQuizScore={stats.averageQuizScore ?? null}
          optimalSolutions={stats.optimalSolutions ?? 0}
          firstAttemptPasses={stats.firstAttemptPasses ?? 0}
        />
      </div>

      {/* Badge Collection header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
          Your Badge Collection
        </h2>
        <button
          onClick={openModal}
          className="inline-flex items-center rounded-full px-5 py-2 text-sm font-semibold shadow-sm transition bg-theme hover:bg-theme-hover text-theme-text"
        >
          <Award className="mr-2 h-4 w-4" />
          View All Badges
        </button>
      </div>

      {/* Badge Collection content */}
      {loading ? (
        <LoadingState
          message="Loading your badges..."
          height="h-48"
          spinnerSize="md"
        />
      ) : achievementsError ? (
        <div className="rounded-3xl border border-red-100 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-8 text-center shadow-sm">
          <p className="text-red-700 dark:text-red-400">
            We couldn&apos;t load your badge progress. Please try again shortly.
          </p>
          <button onClick={refetch} className="mt-4 underline">
            Retry
          </button>
        </div>
      ) : earnedBadgeIds.length === 0 ? (
        <div className="rounded-3xl p-8 text-center shadow-sm bg-python-yellow dark:bg-yellow-900/30">
          <h3 className="text-xl font-semibold text-python-blue dark:text-yellow-300">
            No badges yet... but not for long!
          </h3>
          <p className="mt-2 text-python-blue dark:text-yellow-300/80">
            Complete lessons, keep your streak alive, and explore new modules to
            start earning badges.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
          {earnedBadgeIds.map((badgeId) => {
            const badge = getBadgeMetadata(badgeId);

            return (
              <div
                key={badgeId}
                className="group relative flex aspect-square items-center justify-center rounded-xl border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20 p-1 transition hover:-translate-y-0.5 hover:shadow-md hover:border-green-400 dark:hover:border-green-600 cursor-pointer"
                onClick={openModal}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === "Enter" && openModal()}
                aria-label={`View details for ${badge.name} badge`}
              >
                {badge.image ? (
                  <img
                    src={badge.image}
                    alt={badge.name}
                    className="h-full w-full rounded-lg object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 text-lg font-semibold">
                    {badge.name.charAt(0)}
                  </div>
                )}
              </div>
            );
          })}

          {earnedBadgeIds.length > 24 && (
            <button
              onClick={openModal}
              className="flex aspect-square items-center justify-center rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 text-sm font-medium transition hover:border-green-400 dark:hover:border-green-600 hover:text-green-600 dark:hover:text-green-400"
              aria-label="View all earned badges"
            >
              +{earnedBadgeIds.length - 24} more
            </button>
          )}
        </div>
      )}

      <BackToTopButton />

      <BadgeModal
        isOpen={isModalOpen}
        onClose={closeModal}
        earnedBadgeIds={earnedBadgeIds}
        progressMap={badgeProgressMap}
      />
    </div>
  );
};

export default Profile;
