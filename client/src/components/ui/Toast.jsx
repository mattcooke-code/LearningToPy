// components/ui/Toast.jsx

/**
 * Individual toast notification bar.
 *
 * Renders a coloured, animated bar with a message and a close button.
 * Colours are determined by the `type` prop. Presentational only — the
 * parent owns the toast list, timers, and dismissal.
 *
 * @component
 * @param {Object} props
 * @param {string} props.id - Unique toast id (used by onClose)
 * @param {string} props.message - Text to display
 * @param {'info'|'success'|'error'|'warning'} props.type - Semantic type controlling colour
 * @param {(id: string) => void} props.onClose - Called when the close button is clicked
 * @returns {JSX.Element}
 */
const Toast = ({ id, message, type, onClose }) => {
  const typeStyles = {
    info: "bg-blue-600 border-blue-700",
    success: "bg-green-600 border-green-700",
    error: "bg-red-600 border-red-700",
    warning: "bg-yellow-500 border-yellow-600 text-gray-900",
  };

  const textColor = type === "warning" ? "text-gray-900" : "text-white";
  const closeButtonColor =
    type === "warning"
      ? "text-gray-700 hover:text-gray-900"
      : "text-white hover:text-gray-200";

  const role = type === "error" || type === "warning" ? "alert" : "status";

  return (
    <div
      role={role}
      className={`flex items-center justify-between p-4 mb-2 rounded-lg border-l-4 shadow-lg transform transition-all duration-300 animate-in slide-in-from-bottom-8 ${typeStyles[type]} min-w-75 max-w-md`}
    >
      <span className={`flex-1 font-medium ${textColor}`}>{message}</span>
      <button
        onClick={() => onClose(id)}
        className={`ml-4 transition-colors text-lg font-bold ${closeButtonColor}`}
        aria-label="Close notification"
      >
        ×
      </button>
    </div>
  );
};

export default Toast;
