# 1. High-Level Overview

_Profile.jsx_ is the authenticated profile page and a composition root. It fetches user and badge progress via `useDashboardData`, resolves auth/loading branches, and lays out five regions plus a floating back-to-top control. All visual work is delegated to *components/profile/, *components/settings/, components/ui/, modals/, and utils/badgeUtils.js.

Renders, top to bottom:

- Header — solid bg-python-blue (dark:bg-python-dark) banner with Welcome back, {user?.username} and an earned-badge counter pill (shows "..." while loading, otherwise zero-padded earnedBadgeIds.length via .padStart(2, "0")).
- 2×2 stat grid — <LevelProgressCard>, <PrivacySettings>, <AccountManagementCard>, <LearningStatsCard>.
- Badge Collection header — Your Badge Collection heading + View All Badges button.
- Badge grid / states — responsive 3/4/6/8-col grid of clickable earned-badge tiles, with loading, achievementsError (with refetch), and empty sub-states, plus a +{earnedBadgeIds.length - 24} more tile when earnedBadgeIds.length > 24.
- <BackToTopButton> and <BadgeModal> — rendered unconditionally at the bottom (<BadgeModal> is toggled by isModalOpen and receives badgeProgressMap).

# 2. Hooks, Context & StateContext

- `useAuth()` — `user`, `isAuthenticated`, `loading: authLoading`, `updateUser`, `triggerLeaderboardRefresh`. `updateUser` + `triggerLeaderboardRefresh` drive the privacy-settings update flow.
- `useTheme()` — `updateThemeFromCourseProgress`, passed into `useDashboardData` so course progress can update the theme.

## Local state

    -`isModalOpen` — boolean toggle for `<BadgeModal>`.
    - `activeAccountSection` — `"password" | "export" | "delete" | null`. Drives `<AccountManagementCard>` (`activeSection`, `onSectionChange`).

## Data hook

    `useDashboardData(user, isAuthenticated, authLoading, updateThemeFromCourseProgress)` → `{ userProgress, earnedBadgeIds = [], badgeProgressMap, loading, achievementsError, refetch }`. Note that `location.pathname` is no longer passed in Profile.jsx (the hook keys on `user`, `isAuthenticated`, `authLoading`, `updateTheme`, and an internal `refetchToken`).

## Derived

    - `stats = userProgress?.stats ?? {}` — local alias feeding `<LearningStatsCard>`'s four props.
    - Badge metadata per tile via `getBadgeMetadata(badgeId)` from *utils/badgeUtils.js*.

# 3. Data Contract & Failure Model

Profile.jsx consumes a subset of _/progress/current_ alongside achievements data from `useDashboardData`:

- From _/progress/current_ (`userProgress`)
  - Top-level fields used: `level`, `xp`, `currentModule`, `maxLevel`, `courseComplete`.
  - `stats` fields used: `lessonsThisWeek` (`?? 0`), `averageQuizScore` (`?? null`), `optimalSolutions` (`?? 0`), `firstAttemptPasses` (`?? 0`).
- From _/progress/achievements_ (via `useDashboardData`)
  - `earnedBadgeIds` (`string[]`, defaulted to `[]` at destructuring) — IDs of badges with `status === "earned"`.
  - `badgeProgressMap` (`Record<string, number>`) — maps badge IDs to `progressPercentage`, passed through to `<BadgeModal>`.
  - `achievementsError` (boolean) — `true` only if _/progress/achievements_ failed and has never succeeded yet; stays `false` once badges have loaded (retaining last-known-good data on later failures).
  - `refetch` (`() => void`) — increments the hook's internal token to re-run the fetch.
- Fallback strategy
  - Uses per-field `||` / `??` at call sites (e.g., `userProgress?.level || user?.level || 1, user?.streak || 0, userProgress?.courseComplete === true`) rather than a merged `FALLBACK_PROGRESS` object.

# 4. Render Branches

- `authLoading` → `<LoadingState height="min-h-[50vh]" message="Verifying your identity..."/>`.
- `!isAuthenticated || !user` → inline _"Please log in to view your profile."_ message.
- Happy path, with three mutually exclusive branches for the Badge Collection body: - `loading` → `<LoadingState height="h-48" message="Loading your badges..." spinnerSize="md"/>`. - `achievementsError` → inline error card with _"We couldn't load your badge progress. Please try again shortly."_ and a `Retry` button wired to `refetch`. - `earnedBadgeIds.length === 0` → inline empty-state card encouraging the user to complete lessons, keep their streak alive, and explore modules. - Otherwise → `3/4/6/8`-column grid of earned badge tiles + optional `+{earnedBadgeIds.length - 24} more` button when `earnedBadgeIds.length > 24`.
  Unlike _Dashboard.jsx_, _Profile.jsx_ does not return a full-page error screen on `error`; progress errors degrade per field while badge errors are scoped to the Badge Collection via `achievementsError` and `refetch`.

# 5. Interaction, Privacy Gate & Modals

- Privacy settings — `handlePrivacyUpdate` calls `updateUser({ privacySettings: newPrivacySettings })` followed by `triggerLeaderboardRefresh()`.
- Account management — `<AccountManagementCard>` receives `activeSection={activeAccountSection}` and `onSectionChange={setActiveAccountSection}`.
- Badge grid & modal — each earned badge tile is a clickable `role="button"` (`tabIndex={0}`, Enter key support, `aria-label="View details for {badge.name} badge"`) that opens `<BadgeModal>`. _"View All Badges"_ and the _"+N more"_ button also call `openModal`.
- Modals — `<BadgeModal>` is rendered unconditionally at the bottom with `isOpen={isModalOpen}`, `onClose={closeModal}`, `earnedBadgeIds={earnedBadgeIds}`, and `progressMap={badgeProgressMap}`.
- Privacy gate — _Profile.jsx_ has no under-16 leaderboard privacy gate because it renders the user's own profile and badges rather than a leaderboard slice.

# 6. Known Limitations & Notes

- Per-field fallbacks — `||` / `??` fallbacks at individual props remain structurally different from a merged fallback object.
- Badge cap threshold — `24` (`8 cols × 3 rows`) is hardcoded for the _"+N more"_ tile.
- Solid banner — header uses `bg-python-blue dark:bg-python-dark`.

# 7. One-Sentence Summary

_Profile.jsx_ is a composition root that fetches `progress`, `earnedBadgeIds`, `badgeProgressMap`, `achievementsError`, and `refetch` via `useDashboardData`, renders a 2×2 card grid and badge collection with scoped loading/error/empty states, and passes `badgeProgressMap` into `<BadgeModal>`. \*/
