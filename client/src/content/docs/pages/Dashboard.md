---
title: Dashboard.jsx
category: Components
description: Displays Dashboard features.
---

# Dashboard.jsx

## 1. High-Level Overview

_Dashboard.jsx_ is the authenticated landing page. It is a composition root, not a UI implementation file: the bulk of its JSX is layout + wiring, with the actual rendering delegated to ~9 components in _components/ui/_ and 2 modals in _modals/_. Its real responsibilities are (a) fetching and merging progress data, (b) resolving the loading/error/unauth render branches, and (c) mapping the server's progress payload into the props its child components expect.

The page renders four regions, top to bottom:

- Welcome header — username from _AuthContext_.

- Progress overview — 4-column grid (desktop): _HallOfFameSnapshot_ (left), circular _ProgressGauge_ (centre, 2 cols), competitive leaderboard slice (right). Under-16 users see a privacy notice instead of the leaderboard (`PROTECTED_AGE_BRACKETS`).

- Three stat cards — Current Level + _SegmentedLevelProgressBar_; _JourneyCard_ (learning → completion → HoF countdown); _StatsCard_ (XP/streak/days active).

- Continue Learning CTA + two side-by-side cards: Recent Badges and Progress Overview.

## 2. Hooks, Context & State

Context

- `useAuth()` — `user`, `loading: authLoading`, `isAuthenticated`. `user` is used both for the welcome header and as a fallback for XP/level/streak before progress loads.

- `useTheme()` — `updateThemeFromCourseProgress`, passed into `useDashboardData` so the theme updates when progress arrives.

Router

- `useLocation()` — `location.pathname` is passed into `useDashboardData` (likely a refetch trigger on navigation back to the dashboard).

Local state

- `isLeaderboardModalOpen`, `isHallOfFameModalOpen` — boolean toggles for the two modals at the bottom of the page.

## 3. Data hooks (the heart of the page)

- `useDashboardData(user, isAuthenticated, authLoading, location.pathname, updateThemeFromCourseProgress)` → `{ userProgress, surroundingLeaderboard, loading, error }`. Fetches `GET /progress/current`, `GET /progress/leaderboard/around-me`, and `GET /progress/achievements` in parallel (per JSDoc). Only `/progress/current` drives the numeric UI.

- `useHallOfFame(true, 5)` → `{ members, totalInducted, loading }`. Powers the left snapshot and the HoF modal.

- `useCourseCompletion()` → `{ completionData, loading, optInToHoF }`. Powers _JourneyCard_ and the opt-in action.

- `useStreakNotifications(streak, streakStatus, weeklyProgress)` — side-effecting hook that fires toasts for streak milestones. Called unconditionally before all early returns.

## 4. Derived (not state, but worth naming)

- `progressData` — `userProgress` or `FALLBACK_PROGRESS` merged with `user.xp/level/streak`. This is the "API-first, auth-fallback" pattern that lets the page render partial data while the full payload loads.

- `isCourseComplete = progressData.courseComplete === true` — server-computed, do not re-derive from `level` (level is clamped to `maxLevel` and would report completion for any capped user).

- `maxLevel = progressData.maxLevel` — server's total curriculum module count. Treated as data, never a literal _20_.

- `curriculumModulesCompleted = progressData.stats?.curriculumModulesCompleted ?? 0` — filtered count (excludes tutorial M0). Use this for UI; `stats.modulesCompleted` is the raw count including M0 and is carried-but-unused in this file.

- `recentBadges` — `useMemo` over `progressData.badges`, maps IDs → `{ id, name, description, image }` via `BADGES_BY_ID`, takes last 3 reversed.

## 5. Render Branches (in order)

The component has five top-level branches, and the ordering matters:

- `authLoading` → `<LoadingState message="Verifying your identity..." height="min-h-[50vh]" />`

- `!isAuthenticated || !user` → inline "Please log in to view your dashboard." message.

- `fetchError` → `<ErrorState error={fetchError} onRetry={() => window.location.reload()} />`. (Note: retry reloads the page rather than re-running the fetch — a deliberate simplicity tradeoff.)

- `loading && !userProgress` → `<LoadingState message="Loading your dashboard..." />`. The `&& !userProgress` guard is what allows the fallback path to render partial data while a subsequent refetch is in flight — only the very first fetch blocks the whole page.

- Happy path → the dashboard grid.

Note the placement of `useStreakNotifications` and the `useMemo` above all five branches — hooks are unconditional; only rendering branches.

## 6. Interaction & Navigation

- Leaderboard modal — opened by "View Full Leaderboard →" (only shown for non-protected age brackets with leaderboard data). Receives `userRank={surroundingLeaderboard?.currentUserRank}` and `surroundingUsers={surroundingLeaderboard?.users || []}`.

- Hall of Fame modal — opened by `HallOfFameSnapshot`'s `onViewAll` and by _JourneyCard_'s `onViewHoF`.

- `optInToHoF` — passed to _JourneyCard_ as `onOptIn`; mutation is owned by `useCourseCompletion`.

- "Continue Module N" — navigates to _/modules_ (not directly to the next module) so the user picks up from the modules grid.

- "Start Learning" (fresh user) — navigates to _/modules/1_.

- Course-complete CTA — "Review Modules" (_/modules_) and "Practice in Terminal" (_/terminal_).

## 7. Privacy Gate

Under-16 users (`13-15` bracket, sourced from _constants/userConstants_) see a locked privacy notice instead of the leaderboard. The gate is a `Set.has()` check against an imported constant, not an inline string — this is deliberate, to keep the protected-brackets list in one place and consistent with whatever the backend enforces. The privacy copy explicitly says leaderboards unlock at 16.

9. Modals
   Both rendered unconditionally at the bottom, toggled by local state:

- _HallOfFameModal_ — `isOpen={isHallOfFameModalOpen}`, `onClose` clears state. Fetches its own data on open (unlike the snapshot, which receives pre-fetched `hofMembers`).

- _LeaderboardModal_ — `isOpen={isLeaderboardModalOpen}`, receives `userRank` and `surroundingUsers` from the dashboard's already-fetched leaderboard slice.

Both inherit focus trap, Escape handling, focus restoration, scroll lock, and dark-mode footer styling from _BaseModal_.

10. Extraction / Redundancy Notes (for future refactors)
    These are the two remaining inline card blocks — candidates for extraction if they're reused (likely on Profile.jsx):

Recent Badges card (~50 lines) — self-contained, takes recentBadges as its only meaningful input. Clean extraction to components/ui/RecentBadgesCard.jsx.

Progress Overview card (~60 lines) — takes progressData, curriculumModulesCompleted, maxLevel, isCourseComplete. Extractable to components/dashboard/ProgressOverviewCard.jsx but slightly less clean (depends on 4 values, one of them derived).

Neither is blocking. Both are already-presentational; extraction is a file-size decision, not a correctness one.

11. Known Limitations (honest notes)
    ErrorState's onRetry reloads the page (window.location.reload()) rather than calling a refetch from useDashboardData. Acceptable; would require exposing refetch from the hook to improve.

stats.modulesCompleted is carried through the payload and FALLBACK_PROGRESS but not read in this file. It exists as the raw (M0-inclusive) count; curriculumModulesCompleted is the UI-facing one. Don't delete one assuming the other is dead.

recentBadges mapping tolerates unknown badge IDs by falling back to { id: badgeId, name: badgeId } (no description/image). This keeps the UI from breaking if a badge is removed from BADGES_BY_ID but still present in a user's progress.

Spinner size="lg" / "md" are the valid prop values (not "large" / "medium" — an earlier version used invalid values that silently fell back to a default).

12. One-Sentence Summary
    _Dashboard.jsx_ is a composition root that fetches user progress through four hooks, merges the server payload with an auth-context fallback, gates rendering through five ordered branches, and delegates nearly all visual work to extracted components — with `maxLevel`/`courseComplete` treated as server-owned data (never client-hardcoded) and `useStreakNotifications` called unconditionally above all early returns.
