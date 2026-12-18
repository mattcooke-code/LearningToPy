# 1. High-Level Overview

App-wide toast notification and confirmation-dialog system. Wraps the router
(app root) and exposes two actions via context: `showToast(message, type?,
duration?)` and `showConfirm({ title, message, onConfirm, onCancel?, type?,
confirmText?, cancelText? })`. No prop drilling required.

# 2. Context API

- _NotificationContext_ — React context, value is `{ showToast, showConfirm }`.
- `useNotification()` — consumer hook. Throws if called outside the provider
  (no silent failure).

# 3. Toast System

- State: `toasts` array of `{ id, message, type, duration }`.
- `showToast` appends a toast with a generated id and sets a `setTimeout` to auto-remove it after `duration` (default 5000ms).
- `removeToast` cancels the timer and removes immediately (used by the toast's close button).
- `timersRef` (Map<id, timeout>) tracks pending timers. A `useEffect` cleanup clears all timers on unmount — prevents _setState-after-unmount_ and leaks.
- `ids` use `crypto.randomUUID()` with a `Math.random()` fallback for insecure contexts (_http LAN IP_) and _Safari < 15.4_.
- Toast colours: `info=blue`, `success=green`, `error=red`, `warning=yellow` (dark text). Errors/warnings get `role="alert"`; info/success get `role="status"`.
- Container `<aside aria-label="Notifications" aria-live="polite" aria-atomic="false">` so screen readers announce new toasts.

# 4. Confirmation Modal

- State: `confirmModal` object `{ isOpen, title, message, type, onConfirm, onCancel, confirmText, cancelText }`.
- `showConfirm()` sets `isOpen:true` with the user's callbacks _WRAPPED_: each wrapped callback first closes the modal (`setConfirmModal({isOpen:false})`) then invokes the user's callback. So consumers don't manage modal open state — they just call `showConfirm` and handle `onConfirm`/`onCancel`.
- `onCancel` is optional (wrapped with `?.()`); _BaseModal_'s own close button (backdrop, Escape, X) all route through `onCancel`.
- Type-based styling: `danger=red`, `warning=yellow`, `info=blue` (default).
- Uses shared _BaseModal_ for overlay, focus trap, Escape, and `aria-labelledby`. The title is rendered once (in BaseModal's header via `aria-labelledby`); the body has only the pulse icon, message, and buttons.

# 5. Provider Wiring

- `<NotificationContext.Provider value={value}>` wraps children + the toast container + the confirmation modal.
- `value` is `useMemo`'d on `[showToast, showConfirm]`; both are `useCallback` with empty deps, so the context value is stable after first render. Consumers do not re-render on toast/confirm state changes.

# 6. Internal Components

- Toast — presentational; extracted to /components/ui/Toast.jsx.
- ConfirmationModal — presentational, composes BaseModal; extracted to
  /components/ui/ConfirmationModal.jsx.

# 7. Known Limitations / Follow-ups

- Extract Toast and ConfirmationModal to /components/ui/ (the @todo
  comments already flag this). Each is a pure presentational component;
  keeping them in the context file couples UI to state management.
- Toast animation classes (animate-in slide-in-from-bottom-8) require
  tailwindcss-animate / tw-animate-css. If the plugin is removed, toasts
  still render (just without slide-in). Verify plugin is installed.
- Toasts are z-50; BaseModal is z-9998/z-9999. A toast fired while a
  confirmation modal is open is visually behind the modal (correct
  precedence, but worth knowing).
- removeToast + the setTimeout callback both attempt removal; if the timer
  is already queued when removeToast runs, the callback finds the id
  already deleted from the map and the filter is a no-op. Harmless.

# 8. One-Sentence Summary

App-wide toast + confirmation-modal context built on _BaseModal_, with a
timer-map pattern that cleans up on unmount, a stable memoised context
value (consumers don't re-render on toast/confirm changes), and wrappers
that close the modal before invoking user callbacks so consumers never
manage modal open state themselves.
