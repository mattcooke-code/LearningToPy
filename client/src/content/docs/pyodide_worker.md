1. High-Level Overview
This file is the background Web Worker that actually loads and runs Python in the browser using Pyodide (v0.26.1 from jsDelivr). It downloads Pyodide and preloads course packages (`pandas`, `numpy`, `tzdata`, `beautifulsoup4`), listens for Python code sent from the main app, captures `print()` and error output, runs code one job at a time, and sends back results or errors.   

2. Main Settings & State
- `PYODIDE_BASE`: The CDN URL where Pyodide's scripts and packages are loaded from.   

- `PRELOAD_PACKAGES`: Packages loaded at startup for the course: `pandas`, `numpy`, `tzdata`, and `beautifulsoup4`.   

- `FRESH_NAMESPACE_PER_RUN`: Currently `false`, meaning Python variables and definitions stay in memory across runs until the worker restarts (while imported modules stay cached either way).   

- `pyodide` & `initError`: Hold the loaded Pyodide instance and any startup error message.   

- `pyodidePromise`: Starts `initPyodide()` right away and posts `{ type: "ready" }` on success or `{ type: "error", error }` on failure.   

- `executionQueue`: A Promise chain that runs incoming `handleRun` jobs one after another so runs do not overlap or mix up output streams.   

3. Web Worker Messages
- Main Thread → Worker: `{ code, id }` to run Python code and tag its output/result with `id`.   

- Worker → Main Thread:

	- `{ type: "ready" }`: Pyodide and preloading finished.   

	- `{ type: "error", error }`: Startup failed.   

	- `{ type: "stdout", text, id }` / `{ type: "stderr", text, id }`: Batched output chunks produced while running request `id`.   

	- `{ type: "result", id, success, output?, error? }`: Final message for request `id`, with `output` on success or `error` on failure.   

4. Key Behaviours & Safety Nets
- Fallback package loading: First tries loading all `PRELOAD_PACKAGES` in one bulk call. If that fails, it loops through each package individually and falls back to `micropip` if needed (and cleans up `micropip` afterwards).   

- One run at a time: Every message on `onmessage` is chained onto `executionQueue`, and `handleRun` wraps its work in `try/catch` so a single bad message or Python error cannot break the queue for later runs.   

- Scoped `stdout` and `stderr`: Before running code, it sets `pyodide.setStdout` and `pyodide.setStderr` to send batched text tagged with the current request `id`, then flushes `sys.stdout` and `sys.stderr` and resets the handlers in `finally`.   

- Memory cleanup (`PyProxy` & namespaces): Converts non-null/non-undefined results to a string and calls `.destroy()` if `result` has that method so Python proxy objects do not leak memory. If `FRESH_NAMESPACE_PER_RUN` is enabled, it also destroys the per-run Python `dict` in `finally`.   

5. How a Run Works (`handleRun`)
- Waits for `pyodidePromise` to finish and checks that `pyodide` is available without an `initError`.   

- Wires `stdout` and `stderr` handlers to post chunks with the current `id`.   

- Creates a fresh Python dict for `options.globals` if `FRESH_NAMESPACE_PER_RUN` is true.   

- Executes `String(code)` with `pyodide.runPythonAsync(...)` and flushes `sys.stdout` and `sys.stderr`.   

- Turns the return value into output (as a string, or `""` for `null`/`undefined`), destroys any `PyProxy` result, and posts `{ type: "result", id, success: true, output }`.   

- If an error happens, posts `{ type: "result", id, success: false, error }` instead.   

- In `finally`, destroys any per-run `globals` dict and clears/resets the `stdout` and `stderr` handlers.   
