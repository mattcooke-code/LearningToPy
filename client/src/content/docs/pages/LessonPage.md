---
title: LessonPage.jsx
category: Components
description: Displays lesson content.
---

# 1. High-Level Overview

This file defines the _LessonPage_ component, the top-level view for an individual lesson. It fetches lesson and parent module data, coordinates quiz, exercise, and manual theory completion flows, resolves the next lesson for progression, manages review mode and progress-based theme updates, and hosts the content reporting modal.

# 2. Hooks, Context & State

- Router, Context & Refs:
  - `useParams()` reads `id` as `lessonId`; `useNavigate()` handles fallback navigation on errors.

  - `useTheme()` provides `updateThemeFromCourseProgress`.

  - `useNotification()` provides `showToast`.

  - `isCompletingRef` (`useRef(false)`) prevents duplicate manual completion requests.

- State:
  - `lesson`, `module`, `nextLesson`: Data for the active lesson, its parent module, and the upcoming lesson.

  - `loading`, `error`, `isSubmitting`: Page loading status, error message, and submission loading flag.

  - `isReviewMode`: Toggles between learning and review states.

  - `showReportModal`: Controls visibility of _ReportModal_.

# 3. Data Fetching & Completion Flow

- Initial & Next-Lesson Fetching: `fetchLesson` loads `/content/lessons/${lessonId}` and `/content/modules/${lessonData.moduleId}`, initializes `isReviewMode` from `!!lessonData.isCompleted`, and fetches the next lesson via `fetchNextLessonData` (using `/content/lessons/${targetId}` when an ID is available or falling back to `calculateNextLessonManually`).

- Completion UI & Progression: `handleLessonCompletionUI` ignores responses where `newlyCompleted === false`, shows a module- or lesson-completion toast with `xpEarned`, immediately marks `lesson.isCompleted = true` to avoid re-triggering effects, fetches `nextLessonId` if provided, updates the theme from `progress.courseProgressPercentage`, and refreshes next-lesson data.

- Manual & Exercise/Quiz Completion: `markLessonComplete` posts `{ manualCompletion: true, userLocalDate: getUserLocalDate() }` to `/content/lessons/${lessonId}/submit` guarded by `isCompletingRef` and state checks. `handleCodeSubmit` applies an already-submitted `serverResult` without re-posting to avoid duplicate attempts/toasts, or otherwise posts `{ code }` / `{ answer }` to `/content/lessons/${lessonId}/submit`.

# 4. Effects, Modes & Rendered UI

Effects: One `useEffect` resets review mode, `nextLesson`, `exerciseCompleted`, and `quizCompleted` and calls `fetchLesson` whenever `lessonId` changes. A second `useEffect` automatically calls `markLessonComplete` when both `exerciseCompleted` and `quizCompleted` are true for non-`THEORY` lessons not already completed or in review mode.

Review Mode & Page Layout: `toggleReviewMode` flips `isReviewMode` and shows a toast. Renders `LoadingState` or `ErrorState` as needed, and otherwise renders _LessonHeader_, _LessonContent_ (keyed by `lessonId`), _LessonNavigation_, _BackToTopButton_, and _ReportModal_.
