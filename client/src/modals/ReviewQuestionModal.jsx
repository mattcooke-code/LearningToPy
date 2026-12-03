// ReviewQuestionModal.jsx
import BaseModal from "../components/ui/BaseModal";
import MarkdownRenderer from "../components/ui/MarkdownRenderer";

/**
 * Modal for reviewing a single missed quiz question.
 *
 * Renders the question, the user's (incorrect) answer, the correct answer,
 * and the explanation. Intended for use from the module-quiz results view
 * when the learner failed and wants to review what they got wrong.
 *
 * Focus management, Escape handling, backdrop-click-to-close, focus
 * restoration, and body-scroll lock are all delegated to BaseModal.
 *
 * @component
 * @example
 * ```jsx
 * <ReviewQuestionModal
 *   isOpen={!!selectedReviewQuestion}
 *   question={selectedReviewQuestion}
 *   moduleId={moduleId}
 *   onClose={() => setSelectedReviewQuestion(null)}
 * />
 * ```
 *
 * @param {Object} props
 * @param {boolean} props.isOpen - Whether the modal is open.
 * @param {Object|null} props.question - Result object for a single question.
 *   Expected shape: { question, options, userAnswer, correctAnswer, isCorrect, explanation }.
 * @param {string} props.moduleId - Module id, forwarded to MarkdownRenderer.
 * @param {() => void} props.onClose - Called when the modal should close.
 */
const ReviewQuestionModal = ({ isOpen, question, moduleId, onClose }) => {
  // BaseModal already short-circuits when closed, but guarding here keeps the
  // component safe to render with a null question during close transitions.
  if (!question) return null;

  const {
    question: questionText,
    options,
    userAnswer,
    correctAnswer,
    isCorrect,
    explanation,
  } = question;

  // Fall back to "Option X" when options[] is missing/short.
  const optionLabel = (index) => {
    if (index === undefined || index === null) return "—";
    return options?.[index] ?? `Option ${String.fromCharCode(65 + index)}`;
  };

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      title="Question Review"
      size="2xl"
      footer={
        <button
          onClick={onClose}
          className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition"
        >
          Close
        </button>
      }
    >
      <div className="space-y-4">
        {/* Question */}
        <div>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
            Question:
          </p>
          <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
            <MarkdownRenderer content={questionText} moduleId={moduleId} />
          </div>
        </div>

        {/* User's Answer */}
        <div>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
            Your Answer:
          </p>
          <div
            className={`p-4 rounded-lg border-2 ${
              isCorrect
                ? "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-800 dark:text-green-300"
                : "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-800 dark:text-red-300"
            }`}
          >
            {optionLabel(userAnswer)}
          </div>
        </div>

        {/* Correct Answer (only when the user was wrong) */}
        {!isCorrect && (
          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
              Correct Answer:
            </p>
            <div className="p-4 bg-green-50 dark:bg-green-900/20 border-2 border-green-200 dark:border-green-800 rounded-lg text-green-800 dark:text-green-300">
              {optionLabel(correctAnswer)}
            </div>
          </div>
        )}

        {/* Explanation */}
        {explanation && (
          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
              Explanation:
            </p>
            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-blue-800 dark:text-blue-300">
              <MarkdownRenderer content={explanation} moduleId={moduleId} />
            </div>
          </div>
        )}
      </div>
    </BaseModal>
  );
};

export default ReviewQuestionModal;
