---
title: CodeEditor.jsx
category: Components
description: Student Interface for Coding Exercises.
---

# 1. High-Level Overview

This file defines the `CodeEditor` component, a CodeMirror-based Python editor with syntax highlighting, line numbers, auto-completion, light/dark theme support, accessibility tweaks, an optional "Quick Run" button and inline output box, an error/retry banner if Python fails, and an optional "Run to here" (`▶`) gutter button.

# 2. Props & Hooks Used

## Props:

- `value` & `onChange`: Controlled editor text and change callback.
- `readOnly` (`false`): Makes the editor non-editable when true.
- `height` (`"200px"`): Sets editor height.
- `className` (`""`): Extra CSS classes on the outer editor border wrapper.
- `showRunButton` (`false`): Shows a Quick Run button below the editor when `true` and not `readOnly`.
- `onRun` (`null`): Optional callback called after a Quick Run finishes with the run result.
- `onRunToLine` (`null`): When provided, enables the `▶` "Run to here" gutter marker and calls `onRunToLine(lineNumber)` when activated.
- `timeoutMs` (`5000`): Execution timeout passed to `runCode` during Quick Run.

## Hooks & Context:

- `useTheme()` provides `isCodeDark` to switch between light and dark styling.
- `usePython()` provides `runCode`, `isReady`, `isLoading`, `pythonError`, and `restart`.
- Local state tracks `isRunning` (while Quick Run is executing) and `quickResult` (the output/error/stderr box shown below).

# 3. "Run to Here" (`▶`) Gutter Feature

- Which line gets `▶`: Uses `hoveredLineField` (updated on mouse move over text or gutter), falling back to the line where the cursor sits so keyboard and touch users also get a target line.
- Keeping hover alive: `hoverContentHandler` tracks pointer movement over code, the gutter's own `mousemove` handler keeps the marker active over the gutter, and `hoverLeavePlugin` clears the marker only when the pointer leaves the whole editor.
- Activating ▶: Clicking (`mousedown`) or pressing `Enter` or `Space` on the `▶` button calls `onRunToLine` with that line number through a ref (`onRunToLineRef`) so editor extensions do not need to rebuild on every parent re-render.

# 4. Editor Styling & Accessibility Details

- Python & CodeMirror setup: Configures Python language mode, 4-space indentation (`indentUnit.of("    ")`), `lintGutter()`, and basic CodeMirror features (line numbers, active line highlight, bracket matching/closing, code folding, autocompletion).
- Dark mode contrast fixes: When `isCodeDark` is true, applies `oneDark` along with a high-priority custom `HighlightStyle` (`a11yHighlightStyle`) to brighten variable/property token colours and lightens gutter line numbers (`.cm-gutterElement`) for better contrast.
- Keyboard focus: Sets `tabindex="0"` on `view.scrollDOM` when the editor is created and adds a visible focus outline on `.cm-scroller:focus-visible` so keyboard users can focus and scroll the editor cleanly.

# 5. Running Code & Displaying Feedback (`handleQuickRun` & UI)

- Quick Run: When clicked (and `isReady` is true and not already running), sets `isRunning` to `true`, clears `quickResult`, and calls `runCode(value, timeoutMs)`.
- Success vs. failure:
  - On success, picks `result.stdout || result.output || "(no output)"` and stores `stderr` if present.
  - On failure or timeout, stores `error` plus any partial `stdout` printed before the failure.
  - Calls `onRun` if passed, and resets `isRunning` to `false` in `finally`.
- Status & error boxes:
  - Shows a loading note next to the button when the Python engine is not ready yet.
  - Shows a `role="alert"` banner with a _Retry_ button (`restart`) whenever `pythonError` is set.
  - Renders `quickResult` inside a `role="status"` region—a green box for output, a red box for errors (plus any output before the error), and a separate yellow box if `stderr` warnings exist.
