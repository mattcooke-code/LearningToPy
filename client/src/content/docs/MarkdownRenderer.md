# 1. High-Level Overview

Defines the _MarkdownRenderer_ component, which parses custom content sections via `parseContent` and renders GitHub-flavored Markdown (via _ReactMarkdown_ and _remarkGfm_) with custom callout containers, syntax-highlighted code blocks, accessible images with a lightbox modal, and internal/external links.

# 2. Props:

- `content`: Raw content string parsed into standard Markdown or custom container sections.
- `moduleId`: Module identifier used to resolve relative or module-scoped image paths (defaults to `"M0"`).
- `isDark`: Optional boolean override for dark/light mode styling.

# 3. Context & State:

- `useTheme()` provides `globalIsDarkMode`; `activeDark` uses `isDark` when defined and otherwise falls back to `globalIsDarkMode`.
- Local state tracks `lightboxImage` (`{ src, alt } | null)` for the `ImageViewer` modal.
- Memoized values compute `parsedContent` (from `parseContent(content)`), `dynamicComponents` (for custom containers), and `markdownComponents` (for standard Markdown).

# 4. Content Parsing, Callout Containers & Image URLs

- Custom Containers: `CONTAINER_STYLES` defines four callout variants—_summary_ ("What You've Learned"), _tip_ ("Pro Tip"), _warning_ ("Important"), and _note_ ("Note")—each with light/dark background, border, text/title colours, and emoji icon. `CustomContainer` renders matching sections inside a styled callout card with nested _ReactMarkdown_ support and `dynamicComponents`.
- Image URL Processing: `processImageUrl` rewrites `./images/...` paths to _${API_BASE}/curriculum/Module${moduleId}/images/..._, prefixes `/curriculum/...` paths with `API_BASE`, and rewrites production **learningtopy.onrender.com** URLs to `API_BASE` when running against a different backend URL.
- Lightbox & Links: `CustomImage` renders keyboard- and click-accessible images with hover/tap view prompts and opens `ImageViewer` via `lightboxImage`. `CustomLink` uses React Router's _Link_ for internal routes (non-anchor paths starting with `/`) and opens external/anchor links in `<a>` tags (adding `target="_blank"` and `rel="noopener noreferrer"` for non-anchor links).

# 5. Markdown Elements & Code Rendering

- Headings & Text: Generates heading IDs with `slugifyHeading` for `h1`–`h3`, styles lists, `blockquotes`, horizontal rules, and emphasis, and avoids invalid HTML by rendering a `<div>` instead of a `<p>` when a paragraph contains block-level elements or a standalone image.
- Tables & Code: Wraps tables in a scrollable container with region/label attributes and styled headers/cells. `CustomCode` renders inline code spans or delegates fenced code blocks (matching `language-<lang>`) to `CodeBlock`.
