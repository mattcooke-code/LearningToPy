// src/components/docs/DocsViewer.jsx
import MarkdownRenderer from "../ui/MarkdownRenderer";

/**
 * Documentation content pane — renders the selected doc's markdown.
 *
 * Wraps MarkdownRenderer in a readable card with the doc's title,
 * description, and a typographic `prose`-style layout.
 *
 * @param {Object} props
 * @param {Object} props.doc - { slug, title, category, description, content }
 */
const DocsViewer = ({ doc }) => {
  // Safe fallback in case a doc is somehow undefined
  if (!doc) {
    return (
      <article className="rounded-2xl bg-white dark:bg-gray-800 p-6 shadow-md">
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Documentation Not Found
          </h2>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Please select a document from the sidebar.
          </p>
        </div>
      </article>
    );
  }

  return (
    <article className="rounded-2xl bg-white dark:bg-gray-800 p-6 shadow-md">
      <header className="mb-6 border-b border-gray-200 pb-4 dark:border-gray-700">
        <p className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
          {doc.category}
        </p>
        <h1 className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
          {doc.title}
        </h1>
        {doc.description && (
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            {doc.description}
          </p>
        )}
      </header>

      <div className="prose prose-sm max-w-none dark:prose-invert">
        <MarkdownRenderer content={doc.content} />
      </div>
    </article>
  );
};

export default DocsViewer;
