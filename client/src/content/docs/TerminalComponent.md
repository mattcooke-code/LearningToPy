# 1. High-Level Overview

Defines _TerminalComponent_ (wrapped in `forwardRef`), an interactive browser-based Python terminal/REPL powered by Pyodide via `usePython`. It supports command history, quick snippets, copy/download/clear controls, keyboard shortcuts, and automatic mocking for browser-incompatible libraries like `requests`.

# 2. Props, Ref API & Hooks Used

## Props

    - `initialCode` (`"print('Hello, Python Terminal!')"`): Initial text placed in the input textarea.
    - `height` (`"300px"`): Height of the scrollable output area.
    - `onCodeExecute` (`null`): Optional callback invoked with `{ code, result, success: true }` or `{ code, error, success: false }`.
    - `readOnly` (`false`): Disables editing/running/clearing and shows a `"Read-only Demo"` badge.
    - `executionPreamble` (`""`): Optional extra Python code prepended before user code runs.

## Imperative Ref (`useImperativeHandle`):

- Exposes `executeCode(code)` (with `{ forceRun: true }`) and `clearTerminal()`.

  ## Hooks & Context
  - `useTheme()` (`isCodeDark`) and `usePython()` (`runCode`, `isReady`, `isLoading`).
  - `useFileDownload()` (`downloadTextFile`) for downloading session transcripts.
  - Local state & refs track `input`, `output` (`input`, `output`, `error`, `warning` entries), `history`, `historyIndex`, `isExecuting`, `terminalRef`, `inputRef`, and `lastInitialCode`.

# 3. Mock Libraries, Execution & Keyboard Controls

- Mock library injection: `MOCKED_LIBRARIES.requests` installs \_MockRequests into sys.modules['requests'] returning \_MockResponse objects; extractImportedModules and `buildPreamble` detect matching imports, build the preamble string, and emit simulation warnings.
- Execution flow: Blocks empty runs, concurrent runs, unready states, or active code containing un-commented `???` placeholders; records `history`; clears `input`; prepends `executionPreamble` and mock `preamble` to code; runs `runCode(wrappedCode, 15000)`; appends formatted `output`/`error`/`warning` items; and invokes `onCodeExecute`.
- Keyboard & clipboard behaviour: _Enter_ (without _Shift_) executes code; _ArrowUp_ and _ArrowDown_ navigate command history when the cursor is on the first or last line of the textarea; _Ctrl+L_ clears the terminal; `copyTerminalContent` wraps clipboard writes in `try/catch` and toggles `copied` feedback for 2 seconds.

# 4. Execution, History & Keyboard Shortcuts

- Guards before execution: Ignores empty code, overlapping runs, or unready engine; strips `#` comments and blocks execution with an error message if `???` placeholders remain in active code.
- Running code: Appends to `history`, clears `input`, combines `executionPreamble` and mock `preamble` with `code`, calls `runCode(wrappedCode, 15000)`, formats `stdout`/`output`/`stderr`/errors into `output`, triggers `onCodeExecute`, and scrolls to the bottom.
- Keyboard shortcuts (`handleKeyDown`): _Enter_ (without _Shift_) runs code; _ArrowUp_ / _ArrowDown_ cycles command history; _Ctrl+L_ clears terminal; _Ctrl+D_ downloads session.

# 5. UI States & Controls

- Shows a loading spinner view while `isLoading` is true, and a failure/refresh notice when `!isLoading && !isReady`.
- Main view includes a header bar (clear, copy, download), scrollable transcript with syntax-highlighted inputs and animated cursor, prompt textarea with auto-growing rows (up to 10), Run button, quick snippet buttons (`SNIPPETS`), and command/line counters.
