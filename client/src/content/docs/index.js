// src/content/docs/index.js

/** 1. Automatically import all .md files in the docs directory (and subdirectories)
 * eager: true loads them at build time (no runtime fetch)
 * query: '?raw' tells Vite to return the file as a string
 */
const mdModules = import.meta.glob("./**/*.md", {
  eager: true,
  query: "?raw",
  import: "default",
});

/**
 * 2. Simple frontmatter parser.
 * Extracts the YAML-like block between the first --- and ---.
 * (If you already have a markdown utility, you can reuse it here).
 */
function parseFrontmatter(rawContent) {
  const match = rawContent.match(
    /^---\s*\r?\n([\s\S]*?)\r?\n---\s*\r?\n([\s\S]*)$/,
  );
  if (!match) {
    return { metadata: {}, content: rawContent };
  }

  const metadata = {};
  const lines = match[1].split(/\r?\n/);

  for (const line of lines) {
    const trimmedLine = line.trim();
    if (!trimmedLine) continue;

    const colonIndex = trimmedLine.indexOf(":");
    if (colonIndex !== -1) {
      const key = trimmedLine.slice(0, colonIndex).trim();
      let value = trimmedLine.slice(colonIndex + 1).trim();

      // Remove surrounding quotes if the user added them (e.g., description: "Some text")
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }

      metadata[key] = value;
    }
  }

  return {
    metadata,
    content: match[2].trim(),
  };
}

/**
 * 3. Dynamically build the DOCS array
 */
export const DOCS = Object.entries(mdModules).map(([path, rawContent]) => {
  const { metadata, content } = parseFrontmatter(rawContent);

  // Generate a slug from the filename (e.g., "./pages/Dashboard.md" -> "dashboard")
  const fileName = path.split("/").pop().replace(".md", "");
  const slug = fileName
    .replace(/([A-Z])/g, "-$1")
    .toLowerCase()
    .replace(/^-/, "");

  return {
    slug,
    title: metadata.title || fileName,
    category: metadata.category || "Uncategorized",
    description: metadata.description || "No description provided.",
    content,
  };
});

/** 4. Group by category (same as before, but now automated) */
export const DOCS_BY_CATEGORY = DOCS.reduce((acc, doc) => {
  (acc[doc.category] ||= []).push(doc);
  return acc;
}, {});

export const DEFAULT_SLUG = DOCS[0]?.slug;
