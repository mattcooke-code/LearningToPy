# 1. High-Level Overview

Shared _dashboard_/_profile_ data hook. Fetches _/progress/current_,
_/progress/leaderboard/around-me_, and _/progress/achievements_ in parallel via
`Promise.allSettled`. Designed so partial failures degrade gracefully: a failed
request never overwrites previously loaded data, avoiding blanking or flashing stale-zero UI on transient network blips. Consumerd by _Dashboard.jsx_ and
_Profile.jsx_

# 2. Return Shape

-`{ userProgress, surroundingLeaderboard, earnedBadgeIds, badgeProgressMap, achievementsError,
  loading, error, refetch }`

- Internal field `achievementsLoaded` is stripped before return so it is not part of the public contract (used only to
  compute `achievementsError`).

# 3. Failure Model (the key design decision)

- Retains last-known-good values across refetches when a request fails. A failed refetch leaves the previous value in place rather than blanking.
- `error` is set ONLY when there is no progress data (`userProgress`) at all (e.g. initial fetch failed with no prior data). Never set on a refetch with prior data.
- `achievementsError` is true only when _/progress/achievements_ has NEVER succeeded. Once badges have loaded, a later failure keeps stale badge data and no error banner.
- Leaderboard failures keep surroundingLeaderboard null or at its previous value for consumers to handle. (Dashboard shows "Leaderboard data unavailable"; Profile
  doesn't render it).

# 4. Effect, Cancellation, Refetch

- Single useEffect; early-returns on (authLoading || !isAuthenticated || !user).
- Uses a `cancelled` flag in cleanup to prevent stale `setData` calls and stale theme updates after unmount or re-run.
- `refetch` (wrapped in `useCallback`) increments `refetchToken`; token is an effect dependency used to trigger retries.

# 5. Theme Integration

Calls `updateTheme(progress.courseProgressPercentage)` only when fresh progress data is received, never from retained values. `updateTheme` is an effect
dependency and MUST remain referentially stable to avoid re-fetch loops (`useCallback` in _ThemeContext_).

# 6. Derived Badge Data

When _/progress/achievements_ succeeds: `earnedBadgeIds` displays badges with `status==="earned"`.
When it fails: retains prior `earnedBadgeIds` and `badgeProgressMap` rather than overwriting with empty values.

# 7. Known Limitations / Follow-ups

- Cancellation stops setData, not the in-flight network request (no
  AbortController). Acceptable for three tiny dashboard requests.
- One-frame flash of FALLBACK_PROGRESS if auth resolves synchronously before
  the effect runs. Not visible in practice; documented only.

# 8. One-Sentence Summary

Shared data backbone for _Dashboard_ and _Profile_ that parallel-fetches three
endpoints via Promise.allSettled, retains last-known-good data (including `earnedBadgeIds` and `badgeProgressMap`) on partial failures, surfaces a page-level `error` only when progress has never loaded, and exposes a `refetch` for `ErrorState` retry.
