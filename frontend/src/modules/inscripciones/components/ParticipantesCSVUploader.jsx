import { useId, useRef, useState } from "react";

import {
  UploadCloud,
  FileSpreadsheet,
  X,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";

const formatearTamano = (bytes) => {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

export const ParticipantesCSVUploader = ({
  archivo,
  onChange,
  disabled = false,
}) => {
  const inputRef = useRef(null);
  const inputId = useId();

  const [arrastrando, setArrastrando] = useState(false);
  const [error, setError] = useState(null);

  const seleccionarArchivo = (nuevoArchivo) => {
    if (disabled || !nuevoArchivo) return;

    if (!nuevoArchivo.name.toLowerCase().endsWith(".csv")) {
      setError("Únicamente se permiten archivos con formato CSV.");
      return;
    }

    if (nuevoArchivo.size === 0) {
      setError("El archivo seleccionado está vacío.");
      return;
    }

    setError(null);
    onChange(nuevoArchivo);
  };

  const abrirExplorador = () => {
    if (!disabled) {
      inputRef.current?.click();
    }
  };

  const eliminarArchivo = () => {
    if (disabled) return;

    setError(null);
    onChange(null);

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setArrastrando(false);

    if (disabled) return;

    seleccionarArchivo(event.dataTransfer.files?.[0]);
  };

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept=".csv,text/csv"
        disabled={disabled}
        className="hidden"
        onChange={(event) => {
          seleccionarArchivo(event.target.files?.[0]);
          event.target.value = "";
        }}
      />

      {!archivo ? (
        <button
          type="button"
          disabled={disabled}
          onClick={abrirExplorador}
          onDragOver={(event) => {
            event.preventDefault();

            if (!disabled) {
              setArrastrando(true);
            }
          }}
          onDragLeave={() => setArrastrando(false)}
          onDrop={handleDrop}
          className={`
            group flex min-h-60 w-full flex-col items-center
            justify-center rounded-2xl border-2 border-dashed
            px-6 py-10 text-center transition-all
            ${
              arrastrando
                ? "border-emerald-500 bg-emerald-50"
                : "border-slate-300 bg-slate-50 hover:border-emerald-400 hover:bg-emerald-50/40"
            }
            disabled:cursor-not-allowed disabled:opacity-50
          `}
        >
          <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-100 bg-emerald-50 text-emerald-600">
            <UploadCloud size={30} strokeWidth={1.7} />
          </div>

          <span className="font-semibold text-slate-800">
            Arrastra tu archivo de participantes aquí
          </span>

          <span className="mt-2 text-sm text-slate-500">
            o haz clic para seleccionar un archivo
          </span>

          <span className="mt-5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-500">
            Formato admitido: CSV
          </span>
        </button>
      ) : (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <FileSpreadsheet size={28} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-slate-800">
                {archivo.name}
              </p>

              <p className="mt-1 text-sm text-slate-500">
                {formatearTamano(archivo.size)}
                {" · Archivo CSV"}
              </p>
            </div>

            <button
              type="button"
              onClick={eliminarArchivo}
              disabled={disabled}
              title="Eliminar archivo"
              aria-label="Eliminar archivo"
              className="rounded-lg p-2 text-slate-400 transition hover:bg-red-100 hover:text-red-600 disabled:opacity-40"
            >
              <X size={20} />
            </button>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-emerald-100 pt-4">
            <span className="flex items-center gap-2 text-sm font-medium text-emerald-700">
              <CheckCircle2 size={17} />
              Archivo seleccionado
            </span>

            <button
              type="button"
              onClick={abrirExplorador}
              disabled={disabled}
              className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-white px-3 py-2 text-sm font-medium text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-40"
            >
              <RefreshCw size={14} />
              Reemplazar
            </button>
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          <AlertCircle size={17} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}
    </div>
  );
};