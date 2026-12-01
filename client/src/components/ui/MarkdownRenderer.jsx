// components/ui/MarkdownRenderer.jsx
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useState, useMemo, useCallback } from "react";
import { Link } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";
import CodeBlock from "../lesson/CodeBlock";
import ImageViewer from "./ImageViewer";
import { slugifyHeading, parseContent } from "../../utils/markdownUtils";

// ── Static configuration ────────────────────────────────────────
const CONTAINER_STYLES = {
  summary: {
    light: {
      bg: "bg-blue-50",
      border: "border-l-4 border-blue-500",
      text: "text-blue-900",
      title: "text-blue-900",
      emoji: "📝",
    },
    dark: {
      bg: "bg-blue-900/20",
      border: "border-l-4 border-blue-400",
      text: "text-blue-200",
      title: "text-blue-200",
      emoji: "📝",
    },
    title: "What You've Learned",
  },
  tip: {
    light: {
      bg: "bg-yellow-50",
      border: "border-l-4 border-yellow-500",
      text: "text-yellow-900",
      title: "text-yellow-900",
      emoji: "💡",
    },
    dark: {
      bg: "bg-yellow-900/20",
      border: "border-l-4 border-yellow-400",
      text: "text-yellow-200",
      title: "text-yellow-200",
      emoji: "💡",
    },
    title: "Pro Tip",
  },
  warning: {
    light: {
      bg: "bg-red-50",
      border: "border-l-4 border-red-500",
      text: "text-red-900",
      title: "text-red-900",
      emoji: "⚠️",
    },
    dark: {
      bg: "bg-red-900/20",
      border: "border-l-4 border-red-400",
      text: "text-red-200",
      title: "text-red-200",
      emoji: "⚠️",
    },
    title: "Important",
  },
  note: {
    light: {
      bg: "bg-emerald-50",
      border: "border-l-4 border-emerald-500",
      text: "text-emerald-900",
      title: "text-emerald-900",
      emoji: "📌",
    },
    dark: {
      bg: "bg-emerald-900/20",
      border: "border-l-4 border-emerald-400",
      text: "text-emerald-200",
      title: "text-emerald-200",
      emoji: "📌",
    },
    title: "Note",
  },
};

// ── Shared Helpers ──────────────────────────────────────────

/**
 * Processes image URLs to handle local dev vs production environments.
 */
const processImageUrl = (src, moduleId) => {
  if (!src) return src;
  const API_BASE = import.meta.env.VITE_BACKEND_URL;

  if (src.startsWith("./images/")) {
    return `${API_BASE}/curriculum/Module${moduleId}/images/${src.replace("./images/", "")}`;
  }
  if (src.startsWith("/curriculum/")) {
    return `${API_BASE}${src}`;
  }
  // Dev environment workaround: replace production URL with local backend
  if (
    src.includes("learningtopy.onrender.com") &&
    API_BASE !== "https://learningtopy.onrender.com"
  ) {
    return src.replace("https://learningtopy.onrender.com", API_BASE);
  }
  return src;
};

/**
 * Shared Image component with Lightbox support.
 * Used in both standard markdown and custom containers.
 */
const CustomImage = ({ src, alt, title, moduleId, isDark, onImageClick }) => {
  const imageSrc = processImageUrl(src, moduleId);

  return (
    <figure className="my-4 md:my-8 text-center">
      <div
        className="relative inline-block max-w-full group cursor-pointer"
        onClick={() => onImageClick({ src: imageSrc, alt })}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ")
            onImageClick({ src: imageSrc, alt });
        }}
        aria-label={`View larger image: ${alt || "Lesson image"}`}
      >
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity bg-black/20 rounded-xl flex items-center justify-center pointer-events-none">
          <div className="bg-black/60 text-white px-3 py-1.5 rounded-full text-sm flex items-center gap-1.5">
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7"
              />
            </svg>
            View
          </div>
        </div>
        <img
          src={imageSrc}
          alt={alt || "Lesson image"}
          title={title}
          className={`rounded-xl border shadow-lg w-full max-w-full h-auto min-h-20 md:min-h-25 ${isDark ? "border-gray-700" : "border-gray-300"} transition-transform duration-200 group-hover:scale-[1.01]`}
          loading="lazy"
        />
      </div>
      {alt && (
        <figcaption
          className={`text-xs md:text-sm mt-2 italic px-2 ${isDark ? "text-gray-300" : "text-gray-700"}`}
        >
          {alt}
          <span className="hidden md:inline"> — Click to view</span>
          <span className="md:hidden"> — Tap to view</span>
        </figcaption>
      )}
    </figure>
  );
};

/**
 * Shared Link component.
 */
const CustomLink = ({ href, children, isDark, isInsideContainer = false }) => {
  const isAnchor = href?.startsWith("#");
  const isInternal = href?.startsWith("/") && !isAnchor;

  // Base styles, slightly adjusted if inside a colored container
  const linkClass = isInsideContainer
    ? `font-medium underline ${isDark ? "text-inherit hover:opacity-80" : "text-inherit hover:opacity-80"}`
    : `font-medium underline decoration-2 underline-offset-4 transition-colors ${isDark ? "text-blue-400 hover:text-blue-300 decoration-blue-800" : "text-blue-600 hover:text-blue-800 decoration-blue-200"}`;

  if (isInternal) {
    return (
      <Link to={href} className={linkClass}>
        {children}
      </Link>
    );
  }

  return (
    <a
      href={href}
      className={linkClass}
      {...(!isAnchor && { target: "_blank", rel: "noopener noreferrer" })}
    >
      {children}
    </a>
  );
};

/**
 * Shared Code component.
 */
const CustomCode = ({ children, className, inline }) => {
  const match = /language-(\w+)/.exec(className || "");
  const isInlineCode = inline || !className || !match;

  if (isInlineCode) {
    return (
      <code className="px-1.5 py-0.5 rounded border text-[0.9em] font-mono bg-gray-200 text-red-700 dark:bg-gray-300 border-gray-300 shadow-sm">
        {children}
      </code>
    );
  }

  return (
    <CodeBlock code={String(children).replace(/\n$/, "")} language={match[1]} />
  );
};

// ── Main Component ──────────────────────────────────────────────

const MarkdownRenderer = ({ content, moduleId = "M0", isDark }) => {
  const { isDarkMode: globalIsDarkMode } = useTheme();
  const activeDark = isDark !== undefined ? isDark : globalIsDarkMode;

  const [lightboxImage, setLightboxImage] = useState(null);

  // Memoize parsed content
  const parsedContent = useMemo(() => parseContent(content), [content]);

  // Callback for image clicks
  const handleImageClick = useCallback((imgData) => {
    setLightboxImage(imgData);
  }, []);

  // ── Container sub-components ──────────────────────────────────
  const dynamicComponents = useMemo(() => {
    return (containerType) => {
      const style = CONTAINER_STYLES[containerType] || CONTAINER_STYLES.summary;
      const colors = activeDark ? style.dark : style.light;
      const textColor = colors.text;

      return {
        h1: ({ children }) => (
          <h1
            id={slugifyHeading(children)}
            className={`text-xl font-semibold mb-3 mt-2 ${textColor}`}
          >
            {children}
          </h1>
        ),
        h2: ({ children }) => (
          <h2
            id={slugifyHeading(children)}
            className={`text-lg font-semibold mb-2 mt-2 ${textColor}`}
          >
            {children}
          </h2>
        ),
        h3: ({ children }) => (
          <h3
            id={slugifyHeading(children)}
            className={`font-semibold mb-1 mt-2 ${textColor}`}
          >
            {children}
          </h3>
        ),
        p: ({ children }) => (
          <p className={`mb-2 leading-relaxed ${textColor}`}>{children}</p>
        ),
        ul: ({ children }) => (
          <ul className={`list-disc ml-6 mb-3 space-y-1 ${textColor}`}>
            {children}
          </ul>
        ),
        ol: ({ children }) => (
          <ol className={`list-decimal ml-6 mb-3 space-y-1 ${textColor}`}>
            {children}
          </ol>
        ),
        li: ({ children }) => <li className="pl-2 mb-1">{children}</li>,
        strong: ({ children }) => (
          <strong className={`font-bold ${textColor}`}>{children}</strong>
        ),
        em: ({ children }) => (
          <em className={`italic ${textColor}`}>{children}</em>
        ),

        // Use shared components
        img: ({ src, alt, title }) => (
          <CustomImage
            src={src}
            alt={alt}
            title={title}
            moduleId={moduleId}
            isDark={activeDark}
            onImageClick={handleImageClick}
          />
        ),
        a: ({ href, children }) => (
          <CustomLink href={href} isDark={activeDark} isInsideContainer={true}>
            {children}
          </CustomLink>
        ),
        code: ({ children, className, inline }) => (
          <CustomCode className={className} inline={inline}>
            {children}
          </CustomCode>
        ),
      };
    };
  }, [activeDark, moduleId, handleImageClick]);

  const CustomContainer = useMemo(() => {
    return ({ type, children }) => {
      const style = CONTAINER_STYLES[type] || CONTAINER_STYLES.summary;
      const colors = activeDark ? style.dark : style.light;
      const containerComponents = dynamicComponents(type);

      return (
        <div className={`my-6 p-4 rounded-r-lg ${colors.bg} ${colors.border}`}>
          <div className="flex items-start">
            <span className="mr-2 text-xl">{colors.emoji}</span>
            <div className="flex-1">
              <strong
                className={`block mb-3 text-lg font-semibold ${colors.title}`}
              >
                {style.title}
              </strong>
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={containerComponents}
              >
                {children}
              </ReactMarkdown>
            </div>
          </div>
        </div>
      );
    };
  }, [activeDark, dynamicComponents]);

  // ── Main markdown components ──────────────────────────────────
  const markdownComponents = useMemo(
    () => ({
      h1: ({ children }) => (
        <h1
          id={slugifyHeading(children)}
          className={`text-2xl font-bold mb-4 mt-6 ${activeDark ? "text-white" : "text-gray-800"}`}
        >
          {children}
        </h1>
      ),
      h2: ({ children }) => (
        <h2
          id={slugifyHeading(children)}
          className={`text-xl font-semibold mb-3 mt-6 ${activeDark ? "text-gray-100" : "text-gray-800"}`}
        >
          {children}
        </h2>
      ),
      h3: ({ children }) => (
        <h3
          id={slugifyHeading(children)}
          className={`text-lg font-semibold mb-2 mt-4 ${activeDark ? "text-gray-200" : "text-gray-800"}`}
        >
          {children}
        </h3>
      ),

      p: ({ children, node }) => {
        // Prevent <p> from wrapping block-level elements (invalid HTML)
        if (
          node?.children?.length === 1 &&
          node.children[0].type === "element" &&
          node.children[0].tagName === "img"
        ) {
          return <>{children}</>;
        }
        const hasBlockElement = node?.children?.some((child) => {
          if (child.type !== "element") return false;
          return [
            "div",
            "p",
            "table",
            "ul",
            "ol",
            "blockquote",
            "pre",
            "hr",
            "img",
            "figure",
          ].includes(child.tagName);
        });
        const Tag = hasBlockElement ? "div" : "p";
        return (
          <Tag
            className={`mb-4 leading-relaxed last:mb-0 ${activeDark ? "text-gray-200" : "text-gray-800"}`}
          >
            {children}
          </Tag>
        );
      },

      ul: ({ children }) => (
        <ul
          className={`list-disc ml-6 mb-4 space-y-1 ${activeDark ? "text-gray-300" : "text-gray-700"}`}
        >
          {children}
        </ul>
      ),
      ol: ({ children }) => (
        <ol
          className={`list-decimal ml-6 mb-4 space-y-1 ${activeDark ? "text-gray-300" : "text-gray-700"}`}
        >
          {children}
        </ol>
      ),
      li: ({ children }) => <li className="pl-2 mb-1">{children}</li>,
      strong: ({ children }) => (
        <strong
          className={`font-bold ${activeDark ? "text-white" : "text-gray-900"}`}
        >
          {children}
        </strong>
      ),
      em: ({ children }) => (
        <em
          className={`italic ${activeDark ? "text-gray-200" : "text-gray-800"}`}
        >
          {children}
        </em>
      ),
      hr: () => (
        <hr
          className={`my-8 border-t ${activeDark ? "border-gray-700" : "border-gray-300"}`}
        />
      ),
      blockquote: ({ children }) => (
        <blockquote
          className={`border-l-4 pl-4 italic my-4 ${activeDark ? "border-blue-800 text-gray-300" : "border-blue-500 text-gray-700"}`}
        >
          {children}
        </blockquote>
      ),

      th: ({ children }) => (
        <th
          className={`px-6 py-4 text-left text-sm font-semibold uppercase border-b ${activeDark ? "text-gray-200 bg-gray-900/50 border-gray-700" : "text-gray-900 bg-gray-100 border-gray-300"}`}
        >
          {children || <span className="sr-only">Column</span>}
        </th>
      ),
      td: ({ children }) => (
        <td
          className={`px-6 py-4 text-sm border-b ${activeDark ? "text-gray-300 border-gray-700 bg-gray-800/30" : "text-gray-700 border-gray-300"}`}
        >
          {children}
        </td>
      ),

      table: ({ children }) => (
        <div
          className="overflow-x-auto my-8"
          tabIndex={0}
          role="region"
          aria-label="Lesson Data Table"
        >
          <table
            className={`min-w-full divide-y border rounded-lg shadow-sm ${activeDark ? "divide-gray-700 border-gray-700" : "divide-gray-200 border-gray-300"}`}
          >
            {children}
          </table>
        </div>
      ),

      // Use shared components
      img: ({ src, alt, title }) => (
        <CustomImage
          src={src}
          alt={alt}
          title={title}
          moduleId={moduleId}
          isDark={activeDark}
          onImageClick={handleImageClick}
        />
      ),
      a: ({ href, children }) => (
        <CustomLink href={href} isDark={activeDark}>
          {children}
        </CustomLink>
      ),
      code: ({ children, className, inline }) => (
        <CustomCode className={className} inline={inline}>
          {children}
        </CustomCode>
      ),
    }),
    [activeDark, moduleId, handleImageClick],
  );

  // ── Render ────────────────────────────────────────────────────
  return (
    <div>
      {parsedContent.map((section, index) => {
        if (section.type === "container") {
          return (
            <CustomContainer key={index} type={section.containerType}>
              {section.content}
            </CustomContainer>
          );
        }
        return (
          <ReactMarkdown
            key={index}
            remarkPlugins={[remarkGfm]}
            components={markdownComponents}
          >
            {section.content}
          </ReactMarkdown>
        );
      })}

      {lightboxImage && (
        <ImageViewer
          src={lightboxImage.src}
          alt={lightboxImage.alt}
          isOpen={!!lightboxImage}
          onClose={() => setLightboxImage(null)}
        />
      )}
    </div>
  );
};

export default MarkdownRenderer;
