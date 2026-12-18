// src/components/docs/DocsSidebar.jsx

/**
 * Documentation sidebar — grouped navigation for the docs viewer.
 *
 * Renders DOCS_BY_CATEGORY as a set of titled groups; each doc is a button
 * that selects it. Presentational; the page owns the active slug.
 *
 * @param {Object} props
 * @param {Record<string, Array<{ slug, title, description }>>} props.docsByCategory
 * @param {string} props.activeSlug
 * @param {(slug: string) => void} props.onSelect
 */
const DocsSidebar = ({ docsByCategory, activeSlug, onSelect }) => (
  <nav
    className="rounded-2xl bg-white dark:bg-gray-800 p-4 shadow-md"
    aria-label="Documentation"
  >
    {Object.entries(docsByCategory).map(([category, docs]) => (
      <div key={category} className="mb-6 last:mb-0">
        <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
          {category}
        </h3>
        <ul className="space-y-1">
          {docs.map((doc) => {
            const isActive = doc.slug === activeSlug;
            return (
              <li key={doc.slug}>
                <button
                  onClick={() => onSelect(doc.slug)}
                  aria-current={isActive ? "page" : undefined}
                  className={`w-full rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                    isActive
                      ? "bg-python-blue text-white"
                      : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
                  }`}
                >
                  {doc.title}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    ))}
  </nav>
);

export default DocsSidebar;
