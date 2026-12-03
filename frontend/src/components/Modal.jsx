const modalStyles = {
  success: {
    icon: "✓",
    color: "bg-emerald-100 text-emerald-600",
    button: "bg-[#006B45] hover:bg-emerald-800",
  },
  error: {
    icon: "✕",
    color: "bg-red-100 text-red-600",
    button: "bg-red-600 hover:bg-red-700",
  },
  warning: {
    icon: "!",
    color: "bg-amber-100 text-amber-600",
    button: "bg-amber-600 hover:bg-amber-700",
  },
  message: {
    icon: "i",
    color: "bg-blue-100 text-blue-600",
    button: "bg-blue-600 hover:bg-blue-700",
  },
};

export const Modal = ({
  type = "message",
  title,
  content,
  onClose,
}) => {
  const style = modalStyles[type] ?? modalStyles.message;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
      >
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-full text-xl font-bold ${style.color}`}
        >
          {style.icon}
        </div>

        <h2
          id="modal-title"
          className="mt-4 text-lg font-semibold text-slate-900"
        >
          {title}
        </h2>

        <div className="mt-2 text-sm leading-relaxed text-slate-600">
          {content}
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className={`rounded-lg px-5 py-2 text-sm font-medium text-white transition ${style.button}`}
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
};