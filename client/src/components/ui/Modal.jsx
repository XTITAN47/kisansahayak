import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { FaTimes } from "react-icons/fa";

/**
 * Accessible modal: a bottom sheet on phones, a centred dialog on larger
 * screens. Closes on Escape / backdrop click, locks page scroll while open
 * and returns focus to whatever opened it.
 */
const Modal = ({ open, onClose, title, description, children, footer, size = "md", dismissible = true }) => {
  const panelRef = useRef(null);
  const lastFocused = useRef(null);
  // Keep the latest onClose without re-running the open/close effect
  // (re-running it would steal focus from inputs on every render).
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return undefined;
    lastFocused.current = document.activeElement;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";

    const onKey = (e) => {
      if (e.key === "Escape" && dismissible) onCloseRef.current?.();
    };
    document.addEventListener("keydown", onKey);

    // Focus the first focusable element in the panel
    requestAnimationFrame(() => {
      const focusable = panelRef.current?.querySelector(
        "input, select, textarea, button:not([data-close]), [href], [tabindex]:not([tabindex='-1'])"
      );
      (focusable || panelRef.current)?.focus();
    });

    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
      lastFocused.current?.focus?.();
    };
  }, [open, dismissible]);

  if (!open) return null;

  const widths = { sm: "sm:max-w-sm", md: "sm:max-w-md", lg: "sm:max-w-lg", xl: "sm:max-w-2xl" };

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-4">
      <div
        className="absolute inset-0 animate-fade-in bg-gray-900/60 backdrop-blur-sm"
        onClick={() => dismissible && onClose?.()}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={`relative flex max-h-[92dvh] w-full flex-col rounded-t-3xl bg-white shadow-2xl outline-none animate-sheet-up dark:bg-gray-900 sm:animate-scale-in sm:rounded-2xl ${widths[size]}`}
      >
        {/* Grab handle (phones) */}
        <div className="mx-auto mt-3 h-1.5 w-10 rounded-full bg-gray-300 dark:bg-gray-700 sm:hidden" />
        {(title || dismissible) && (
          <div className="flex items-start justify-between gap-4 px-5 pb-2 pt-4 sm:px-6 sm:pt-6">
            <div>
              {title && <h2 className="text-lg font-bold text-gray-900 dark:text-white">{title}</h2>}
              {description && (
                <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">{description}</p>
              )}
            </div>
            {dismissible && (
              <button
                type="button"
                data-close
                onClick={onClose}
                className="btn-icon -mr-2 -mt-1 shrink-0 text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800 dark:hover:text-gray-200"
                aria-label="Close"
              >
                <FaTimes />
              </button>
            )}
          </div>
        )}
        <div className="overflow-y-auto px-5 pb-4 sm:px-6">{children}</div>
        {footer && (
          <div className="border-t border-gray-100 px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] dark:border-gray-800 sm:px-6">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};

export default Modal;
