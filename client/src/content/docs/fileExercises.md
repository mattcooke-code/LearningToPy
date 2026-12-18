# 1. High-Level Overview

This module (`/client/src/data/fileExercises.js`) acts as a single source of truth for generating Python setup code that creates files on disk for file-based coding exercises, and for listing the filenames expected from that setup so post-setup existence checks stay in sync.

# 2. Exported API & Lookup Rules

- `buildFileSetupCode(fileSetup)`: Converts an explicit `fileSetup` map (`{ [filename]: content }`) into Python `with open(..., 'w', encoding='utf-8') as f: f.write(...)` statements using `JSON.stringify()` so escapes (`\n`, `\t`, quotes, backslashes, `\uXXXX`) translate cleanly into valid Python string literals; returns `""` for invalid/empty inputs.
- `getFileCreationCode(exercise)`: Nullish-safe helper that generates setup Python code from `exercise.fileSetup` if non-empty, or falls back to matching `exercise.title` (substring) or `exercise.challengeGroup` (exact match) in `FILE_CREATION_MAP`; returns `""` if none applies.
- `getExpectedFiles(exercise)`: Nullish-safe helper using the exact same lookup priority (`exercise.fileSetup` keys first, then `FILE_CREATION_MAP` entry's `files` array) so expected filenames always match generated setup code.

# 3. Legacy `FILE_CREATION_MAP` & Design Notes

- Covers older exercises across lessons 7.1–7.5 and 8.2 (e.g., `messages.txt`, `shopping_list.txt`, `settings.conf`, `data.txt`, and `server_log_raw.txt`), while preferring `exercise.fileSetup` for newer exercises.
- Keeping `getFileCreationCode()` and `getExpectedFiles()` on the same resolution path prevents mismatches between created files and `FileNotFoundError` checks during validation.
