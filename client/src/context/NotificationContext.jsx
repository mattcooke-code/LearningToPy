// NotificationContext.jsx
import {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  useRef,
  useEffect,
} from "react";
import ConfirmationModal from "../components/ui/ConfirmationModal";
import Toast from "../components/ui/Toast";

/**
 * @fileoverview Notification context provider and hook.
 *
 * Provides an app-wide toast notification system and a confirmation-dialog
 * helper. Toasts appear bottom-centre and auto-dismiss (default 5s); the
 * confirmation dialog is a two-button modal (confirm/cancel).
 *
 * The two presentational components used here live in /components/ui/:
 *   - Toast            (toast bar)
 *   - ConfirmationModal (confirm/cancel dialog)
 *
 * @module NotificationContext
 * @requires react
 * @requires ../components/ui/Toast
 * @requires ../components/ui/ConfirmationModal
 */
const NotificationContext = createContext();

// Fallback for environments where crypto.randomUUID is unavailable
// (insecure contexts like http://192.168.x.x, Safari < 15.4).
const generateId = () =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

/**
 * Provider component that manages toast notifications and confirmation
 * modals.
 *
 * **State managed:**
 * - `toasts` — array of active toast objects `{ id, message, type, duration }`
 * - `confirmModal` — configuration object for the current (or last) dialog
 *
 * **Actions exposed via context:**
 * - `showToast(message, type?, duration?)` — display a toast
 * - `showConfirm({ title, message, onConfirm, onCancel?, type?, confirmText?, cancelText? })` — open a confirmation modal
 *
 * @param {{ children: React.ReactNode }} props
 * @returns {JSX.Element}
 */
export const NotificationProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "info",
    onConfirm: () => {},
    onCancel: () => {},
    confirmText: "Confirm",
    cancelText: "Cancel",
  });

  const timersRef = useRef(new Map());

  // Clear all pending toast timers on unmount (prevents setState-after-unmount
  // and leaked closures).
  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const showToast = useCallback((message, type = "info", duration = 5000) => {
    const id = generateId();
    setToasts((prev) => [...prev, { id, message, type, duration }]);

    const timer = setTimeout(() => {
      timersRef.current.delete(id);
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, duration);

    timersRef.current.set(id, timer);
  }, []);

  const removeToast = useCallback((id) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const showConfirm = useCallback(
    ({
      title,
      message,
      onConfirm,
      onCancel,
      type = "info",
      confirmText = "Confirm",
      cancelText = "Cancel",
    }) => {
      setConfirmModal({
        isOpen: true,
        title,
        message,
        type,
        // Wrap the user's callbacks so the modal closes first, then the
        // callback runs. Consumers never manage modal open state.
        onConfirm: () => {
          setConfirmModal((prev) => ({ ...prev, isOpen: false }));
          onConfirm();
        },
        onCancel: () => {
          setConfirmModal((prev) => ({ ...prev, isOpen: false }));
          onCancel?.();
        },
        confirmText,
        cancelText,
      });
    },
    [],
  );

  const value = useMemo(
    () => ({ showToast, showConfirm }),
    [showToast, showConfirm],
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}

      {/* Toast container — fixed bottom-centre, above most content */}
      <aside
        className="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-50 flex flex-col items-center"
        aria-label="Notifications"
        aria-live="polite"
        aria-atomic="false"
      >
        {toasts.map((toast) => (
          <Toast key={toast.id} {...toast} onClose={removeToast} />
        ))}
      </aside>

      {/* Confirmation modal — rendered unconditionally; BaseModal handles
          the isOpen short-circuit */}
      <ConfirmationModal {...confirmModal} />
    </NotificationContext.Provider>
  );
};

/**
 * Access the notification context. Must be called from a component wrapped in
 * `<NotificationProvider>`.
 *
 * @returns {{ showToast: Function, showConfirm: Function }}
 * @throws {Error} If called outside of a NotificationProvider.
 */
export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error("useNotification must be used within NotificationProvider");
  }
  return context;
};
