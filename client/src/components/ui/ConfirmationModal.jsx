// components/ui/ConfirmationModal.jsx
import BaseModal from "./BaseModal";

/**
 * Confirmation dialog with a title, message, and confirm/cancel buttons.
 *
 * Composes BaseModal for the overlay, focus trap, Escape handling, and
 * accessible name (the title is rendered once, in BaseModal's header, via
 * aria-labelledby). Type-based styling: info (blue), warning (yellow),
 * danger (red).
 *
 * Presentational only — the parent owns open state and callbacks. The
 * wrapped onConfirm/onCancel that close the modal before invoking the
 * user's callback live in NotificationContext.
 *
 * @component
 * @param {Object} props
 * @param {boolean} props.isOpen
 * @param {string} props.title
 * @param {string} props.message
 * @param {() => void} props.onConfirm
 * @param {() => void} props.onCancel
 * @param {string} [props.confirmText="Confirm"]
 * @param {string} [props.cancelText="Cancel"]
 * @param {'info'|'warning'|'danger'} [props.type="info"]
 * @returns {JSX.Element}
 */
const ConfirmationModal = ({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = "Confirm",
  cancelText = "Cancel",
  type = "info",
}) => {
  const styles = {
    danger: {
      bg: "bg-red-50 dark:bg-red-900/20",
      btn: "bg-red-600 hover:bg-red-700 shadow-red-500/20",
    },
    warning: {
      bg: "bg-yellow-50 dark:bg-yellow-900/20",
      btn: "bg-yellow-600 hover:bg-yellow-700 shadow-yellow-500/20",
    },
    info: {
      bg: "bg-blue-50 dark:bg-blue-900/20",
      btn: "bg-blue-600 hover:bg-blue-700 shadow-blue-500/20",
    },
  }[type] || { bg: "bg-gray-50", btn: "bg-gray-900" };

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onCancel}
      title={title}
      size="md"
      description={message}
    >
      <div className="flex flex-col items-center text-center p-2">
        <div
          className={`w-16 h-16 rounded-full ${styles.bg} flex items-center justify-center mb-4`}
          aria-hidden="true"
        >
          <div
            className={`w-3 h-3 rounded-full animate-pulse ${
              type === "danger" ? "bg-red-500" : "bg-blue-500"
            }`}
          />
        </div>

        <p className="text-sm font-medium text-gray-700 dark:text-gray-200 mb-8 max-w-70 leading-relaxed">
          {message}
        </p>

        <div className="grid grid-cols-2 gap-3 w-full">
          <button
            onClick={onCancel}
            className="px-6 py-3 text-xs font-black uppercase tracking-widest text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100 transition-colors"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className={`px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest text-white shadow-lg transition-all active:scale-95 ${styles.btn}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </BaseModal>
  );
};

export default ConfirmationModal;
