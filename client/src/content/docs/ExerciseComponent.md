# 1. High-Level Overview

Defines _ExerciseComponent_, an interactive Python coding exercise wrapper that pairs _CodeEditor_ and _TerminalComponent_ with instructions, step checklists, hints, review-mode solutions, local Pyodide validation (`validateWithPyodide`), and backend submission (`POST /content/lessons/:lessonId/submit`) for XP and progress tracking.

# 2. Props & Hooks Used

## Props

- `exercise`: Exercise object containing `instructions`, `starterCode`, `steps`, `tags`, `expectedOutput`, `hints`, `id` and optional `fileSetup`.
- `onCodeSubmit`: Callback fired after a successful submission (`onCodeSubmit(userCode, result)`).
- `isReviewMode`: Boolean switching the component into practice/review mode without progress/XP submission.
- `solution`: Solution code string displayed in review mode.
- `lessonId`: Lesson identifier used in the backend submission endpoint.

## Hooks & Context

- `useTheme()`: Provides `isCodeDark` for light/dark styling.
- `usePython()`: Provides `runCode` and `isReady`.
- `useFileDownload()`: Provides `downloadPythonFile` to export the current code.
- `useNotification()`: Provides `showToast` for XP notifications.
- Local state tracks `userCode`, `showHints`, `showSolution`, `showTerminal`, `testResults`, `isRunning`, `attemptNumber`, `startTime`, and `hasViewedHints`, plus `terminalRef` for calling terminal methods and `pendingRunCode` ref to hold code waiting for a closed terminal to mount.

# 3. State Sync, Submission & Validation Flow

- Exercise/mode synchronization: A `useEffect` keyed on `exercise.id`, `exercise.starterCode`, `isReviewMode`, and `solution` resets `userCode`, `attemptNumber`, `startTime`, `hasViewedHints`, `showHints`, `showSolution`, and `testResults` when the exercise or review state changes.
- Review & readiness guards: Clicking _Submit_ in review mode shows the solution (`setShowSolution(true)`); clicking _Submit_ when `!isReady` sets a loading message in `testResults`.
- Local & server validation: Runs `validateWithPyodide(userCode, exercise, runCode)` first. On failure, shows validation feedback and increments `attemptNumber`. On pass, posts `code`, `validationResult`, `attemptNumber`, `elapsedSeconds`, `usedHints`, `wasOptimalSolution`, `isCorrect`, `testsPassed`, `submissionHistory`, and `userLocalDate` to `/content/lessons/${lessonId}/submit`.
- Notifications, reset & error handling: Displays an XP toast unless `result.completed && onCodeSubmit` is true, updates `testResults`, calls `onCodeSubmit`, and resets `attemptNumber` and `startTime` on success; `resetExercise` restores starter code and resets attempt/hint/timer state; caught errors use `getErrorMessage` and increment `attemptNumber`.

# 4. Terminal & Multi-File Setup Integration

- Run-to-line (`handleRunToLine`): Slices `userCode` up to `lineNumber`. If the terminal is hidden, stores the slice in `pendingRunCode.current` and opens the terminal so a `useEffect` on `showTerminal` executes it once `terminalRef.current` is mounted; if already open, executes immediately.
- File setup preamble (`fileSetupPreamble`): Memoized from `exercise?.fileSetup`, escaping certain values (e.g `"\n`) to generate Python `with open(...) as f: f.write(...)` statements passed as `executionPreamble` to _TerminalComponent_.

# 5. UI & Learning Features

Renders header with `CodeThemeToggle`, skill/tag pills, Markdown instructions, numbered `exercise.steps`, _CodeEditor_, colour-coded `testResults` (including an `isPreview` output block if set), target output box (`exercise.expectedOutput`), toggleable _TerminalComponent_, review-mode solution block, action buttons (Submit, Show/Hide Solution, Reset, Show/Hide Hints, Download), collapsible hints, and review/loading banners.
