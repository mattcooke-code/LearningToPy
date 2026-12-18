// src/pages/DocsPage.jsx
import { useState } from "react";
import DocsSidebar from "../components/docs/DocsSidebar";
import DocsViewer from "../components/docs/DocsViewer";
import { DOCS, DOCS_BY_CATEGORY, DEFAULT_SLUG } from "../content/docs/index";

/**
 * Developer documentation viewer.
 *
 * Reachable at /docs — unlisted (no public nav link) but available in
 * production so reviewers can read the project's notes without cloning the
 * repo. Also linked from the admin sidebar for convenience.
 */
const DocsPage = () => {
  const [activeSlug, setActiveSlug] = useState(DEFAULT_SLUG);
  const activeDoc = DOCS.find((d) => d.slug === activeSlug) ?? DOCS[0];

  if (!activeDoc) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p className="text-gray-600 dark:text-gray-400">
          No documentation available.
        </p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-python-blue dark:text-python-yellow">
          Developer Documentation
        </h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Architecture notes and per-file documentation for this project.
          Intended for reviewers and contributors — not end users.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
        <DocsSidebar
          docsByCategory={DOCS_BY_CATEGORY}
          activeSlug={activeSlug}
          onSelect={setActiveSlug}
        />
        <DocsViewer doc={activeDoc} />
      </div>
    </div>
  );
};

export default DocsPage;
