# 1. High-Level Overview

This service (`/client/src/services/pythonCodeValidationService.js`) validates student Python submissions via _Pyodide_ across `TESTS`, `OUTPUT`, and `THEORY`/`NONE` modes, failing closed on misconfigured exercises and formatting runtime/assertion feedback for learners.

# 2. Exported Functions & Validation Modes

- `validateWithPyodide(userCode, exercise, runCode)`: Entry point that checks `runCode` availability and dispatches by `exercise.validation`:
  - `TESTS`: Fails closed if `exercise.tests` is missing or empty, then runs test cases sequentially via `runTestsWithPyodide`.
  - `OUTPUT`: Passes `userCode`, `expectedOutput`, `runCode`, and `exercise` to `validateOutputWithPyodide` (failing closed if `expectedOutput` normalizes to empty).
  - `THEORY` / `NONE` (or unrecognized modes): Resolves as passed without running code (logging a warning for unknown modes).
- `validateOutputWithPyodide(userCode, expectedOutput, runCode, exercise)`: Prepends file creation code from `fileExercises.js`, runs with a `10000` ms timeout (`{ freshGlobals: true }`), normalizes line endings/casing/outer whitespace, and passes on exact match or substring match.
- `checkIfOptimalSolution(userCode, exercise)`: Checks non-empty line count against `exercise.maxLines` and tests `exercise.forbiddenPatterns` regexes (skipping invalid regexes with a warning rather than failing validation).

# 3. Test Script Construction & Execution Details

- Pre-flight placeholder check: `hasPlaceholder` strips `#` line comments (heuristic) and blocks submission with a friendly `???` message on the JS side before building or running Python.
- Test harness (`buildTestScript`): Runs `getFileCreationCode` and `os.path.exists` checks for `getExpectedFiles`, decodes UTF-8 base64 `student_code` (with deprecated `code` alias), executes it once inside `exec(student_code)` while capturing `sys.stdout` into `io.StringIO()` and always restoring `sys.stdout` in `finally`.
- Test author contract & pass condition: Exposes `student_code`, `code`, and `output` (and owns reserved names like `sys`, `io`, `os`, `base64`, `old_stdout`, `captured_output`), expects tests not to re-run `exec(...)`, and requires `TEST_PASSED` in `stdout` to confirm a passing test.

# 4. Error Handling & Safety Nets

- Browser module allowlist: Swallows `ModuleNotFoundError` only for `BROWSER_UNAVAILABLE_MODULES` (`["requests"]`) during `TESTS` runs while surfacing other missing modules or `SyntaxError`/`SystemExit` issues as `AssertionError` messages.
- Timeouts & setup failures: Uses a `30000` ms timeout per test (`{ freshGlobals: true }`), translates timeout errors into loop guidance, and maps `"Setup failed:"` errors to a configuration error message.
- Friendly failure formatting: Extracts cleaner messages for `AssertionError`, `NameError`, and `IndentationError`, and stops `runTestsWithPyodide` on the first failing test.
