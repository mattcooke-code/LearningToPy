# 1. High-Level Overview

This file sets up a React Context that lets the app run Python code in the browser using a Pyodide Web Worker (Python compiled to WebAssembly). Running Python in a background worker keeps the main UI responsive during heavy or long-running calculations, while handling slow startup times, back-to-back runs, infinite loops, and worker restarts safely.

# 2. Exported API

- `<PythonProvider>`: Wraps the app (or part of it) high in the component tree, starts and manages the background Python worker, and shares the context with child components.
- `usePython()`: Hook that components call to interact with the Python engine. Throws an error if used outside `<PythonProvider>`. Returns:
  - `isReady` (boolean): `true` once Pyodide has finished loading and is ready to run code.
  - `isLoading` (boolean): `true` while the worker is starting up or Pyodide is still loading.
  - `pythonError` (string | null): Holds an error message if startup fails, the worker crashes, or a worker message cannot be read.
  - `runCode(code, timeout)` (function): Queues Python code to run and returns a Promise that resolves (never rejects) with `{ success, output?, error?, stdout?, stderr? }`.
  - `restart()` (function): Stops the current worker and starts a fresh one (which also clears Python variables and imports).

# 3. State & Refs Inside `PythonProvider`

- State (`isReady`, `isLoading`, `pythonError`): Drives UI updates such as loading spinners, ready states, or error/retry screens.
- `workerRef`: Holds the active `Worker` instance
- `generationRef`: A number that increases every time the worker starts, restarts, or unmounts. Lets callbacks check `isStale()` so late messages or errors from an old worker are ignored.
- `bootRef`: Holds a deferred promise for the current worker startup so `runCode` can wait until Pyodide signals it is ready.
- `bootTimeoutRef`: Tracks the startup timer (`120_000` ms / 2 minutes) for loading Pyodide and heavy packages like pandas or numpy.
- `pendingRequests`: A `Map` of active runs keyed by request ID, storing `{ settle, timeoutId, stdout, stderr, size }` so each caller gets its result along with any `stdout`/`stderr` collected so far.
- `queueRef`: A Promise chain that runs `runCode` calls one after another on the main thread.

# 4. Web Worker Messages

- App → Worker: `{ code, id }` to run a piece of Python under a unique `id`.
- Worker → App:
  - `ready`: Pyodide finished loading and can accept code.
  - `error`: Worker initialization failed.
  - `stdout` / `stderr`: Streamed output lines (`text`) for a given `id`.
  - `result`: Final message for an `id` with `{ success, output, error }`.
- Worker error events: `onerror` and `onmessageerror` catch script load failures or bad message data and trigger `fail(...)` to update error state, reject pending boot waits, and settle in-flight requests.

# 5. Key Behaviours & Safety Nets

- One run at a time (queued execution): Calls to `runCode` line up in order rather than overlapping. The per-run timeout only starts once that run actually begins executing.
- Waits for startup with its own timer: Calls made while Pyodide is still loading wait for startup to finish instead of failing immediately or burning through the run timeout. Startup has its own 120-second limit.
- Timeout & restart: If a run passes its timeout (default `5000` ms), in-flight requests are settled with whatever partial `stdout` and `stderr` they gathered so far, and the worker restarts—stopping runaway loops and resetting Python state.
- Output size cap: Accumulates `stdout` and `stderr` per run up to `MAX_OUTPUT_CHARS` (`1_000_000` characters) to keep an infinite `print()` loop from eating excess memory.
- Input checks & unique IDs: Rejects missing (`null/undefined`) or non-convertible code with a resolved error object, converts values like strings cleanly, and generates unique request IDs (`crypto.randomUUID()` when available, with a timestamp + random fallback).

# 6. How `runCode(code, timeout)` Runs

- Validates `code` (resolving immediately with an error object if missing or invalid) and normalizes `timeout` (defaulting to `5000` ms).
- Adds the run onto `queueRef` so it waits for earlier runs to finish.
- Waits for `bootRef.current.promise` if Pyodide is still starting up, and checks that the worker is still active.
- Creates a request ID, registers the entry in `pendingRequests`, starts the execution `setTimeout`, and posts `{ code: safeCode, id }` to the worker.
- As `stdout` and `stderr` arrive for that `id`, appends text until `MAX_OUTPUT_CHARS` is reached.
- When `result` arrives, clears the timeout, removes the request from `pendingRequests`, joins `stdout` and `stderr` with `"\n"`, and resolves the Promise. If the timer fires first instead, settles pending requests with partial output and restarts the worker.
