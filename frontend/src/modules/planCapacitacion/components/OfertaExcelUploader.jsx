import { useRef, useState } from "react";

export const OfertaExcelUploader = ({
  onFileSelected,
  loading = false,
  fileName,
}) => {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);

    if (loading) return;

    const file = e.dataTransfer.files?.[0];

    if (file) onFileSelected(file);
  };

  return (
    <section
      onDragOver={(e) => {
        e.preventDefault();
        if (!loading) setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={`rounded-2xl border-2 border-dashed p-8 text-center transition ${
        dragging
          ? "border-[#006B45] bg-emerald-100"
          : "border-emerald-200 bg-emerald-50/40"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".xls,.xlsx"
        disabled={loading}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];

          if (file) onFileSelected(file);

          e.target.value = "";
        }}
      />

      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#006B45] text-white shadow-sm">
        <svg
          className="h-8 w-8"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <path d="M14 2v6h6M8 12h8M8 16h8M12 12v8" />
        </svg>
      </div>

      <h3 className="mt-4 text-lg font-semibold text-slate-800">
        {loading
          ? "Procesando oferta de capacitación..."
          : "Importar oferta anual"}
      </h3>

      <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
        Selecciona el concentrado de cursos de los centros de
        capacitación o arrástralo a esta área.
      </p>

      {fileName && (
        <div className="mx-auto mt-4 max-w-lg break-all rounded-lg border border-emerald-200 bg-white px-4 py-3 text-sm font-medium text-[#006B45]">
          {fileName}
        </div>
      )}

      <button
        type="button"
        disabled={loading}
        onClick={() => inputRef.current?.click()}
        className="mt-5 rounded-lg bg-[#006B45] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#005537] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading
          ? "Procesando..."
          : fileName
            ? "Cambiar archivo"
            : "Seleccionar archivo"}
      </button>

      <p className="mt-3 text-xs text-slate-400">
        Formatos admitidos: XLS y XLSX
      </p>
    </section>
  );
};