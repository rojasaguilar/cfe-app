import { createPortal } from "react-dom";
import { Loader2, AlertTriangle } from "lucide-react";

const variants = {
  success: {
    icon: "bg-emerald-100 text-emerald-600",
    button: "bg-[#006B45] hover:bg-emerald-800",
  },
  danger: {
    icon: "bg-red-100 text-red-600",
    button: "bg-red-600 hover:bg-red-700",
  },
  warning: {
    icon: "bg-amber-100 text-amber-600",
    button: "bg-amber-600 hover:bg-amber-700",
  },
};

export const ConfirmModal = ({
  title,
  content,
  confirmText = "Confirmar",
  cancelText = "Cancelar",
  type = "warning",
  loading = false,
  confirmDisabled = false,
  onConfirm,
  onClose,
}) => {
  const style = variants[type] ?? variants.warning;

  return createPortal(
    <div className="fixed inset-0 z-100 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
        aria-busy={loading}
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
      >
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-full ${style.icon}`}
        >
          <AlertTriangle size={24} />
        </div>

        <h2
          id="confirm-modal-title"
          className="mt-4 text-lg font-semibold text-slate-900"
        >
          {title}
        </h2>

        <div className="mt-2 text-sm leading-relaxed text-slate-600">
          {content}
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-lg border border-slate-300 px-5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading || confirmDisabled}
            className={`flex items-center justify-center gap-2 rounded-lg px-5 py-2 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${style.button}`}
          >
            {loading && <Loader2 size={16} className="animate-spin" />}

            {loading ? "Procesando..." : confirmText}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};
