import { useEffect, useRef } from "react";
import { X } from "lucide-react";

export const InscripcionDialog = ({
  title,
  children,
  footer,
  onClose,
  disabled = false,
}) => {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog?.open) {
        dialog.close();
      }
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();

        if (!disabled) onClose();
      }}
      className="fixed inset-0 m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-3xl overflow-hidden rounded-2xl border-0 bg-white p-0 shadow-2xl backdrop:bg-slate-900/60"
    >
      <div className="flex max-h-[90vh] flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-slate-100 px-6 py-5">
          <h2 className="text-lg font-bold text-slate-900">
            {title}
          </h2>

          <button
            type="button"
            aria-label="Cerrar"
            onClick={onClose}
            disabled={disabled}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 disabled:opacity-40"
          >
            <X size={21} />
          </button>
        </header>

        <div className="overflow-y-auto p-6">
          {children}
        </div>

        {footer && (
          <footer className="border-t border-slate-100 bg-slate-50 px-6 py-4">
            {footer}
          </footer>
        )}
      </div>
    </dialog>
  );
};