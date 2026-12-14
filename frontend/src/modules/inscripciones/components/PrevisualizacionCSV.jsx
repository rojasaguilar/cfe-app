import {
  FileSpreadsheet,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Loader2,
  MapPin,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";

import {
  ResumenProcesamientoCSV,
} from "./ResumenProcesamientoCSV.jsx";

import {
  ProgramacionesCSVTable,
} from "./ProgramacionesCSVTable.jsx";

import {
  RegistrosInvalidosCSV,
} from "./RegistrosInvalidosCSV.jsx";

import {
  formatearTamano,
  formatearNumero,
} from "../utils/formatoInscripcion.js";

export const PrevisualizacionCSV = ({
  previsualizacion,
  nombreArea,
  loading = false,
  analizando = false,
  puedeAnalizar = false,
  onRegresar,
  onAnalizar,
}) => {
  if (!previsualizacion) return null;

  const {
    archivo,
    areaId,
    resumen,
    cursos,
    registrosInvalidos,
  } = previsualizacion;

  const hayRegistros = resumen.registrosValidos > 0;

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div className="flex min-w-0 items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
              <FileSpreadsheet size={28} strokeWidth={1.8} />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold text-slate-800">
                  Archivo procesado
                </h2>

                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 size={14} />
                  Lectura completada
                </span>
              </div>

              <p className="mt-1 break-all text-sm font-medium text-slate-600">
                {archivo.nombre}
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Archivo CSV · {formatearTamano(archivo.size)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <MapPin size={20} className="text-emerald-600" />

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Área seleccionada
              </p>

              <p className="mt-1 text-sm font-semibold text-slate-700">
                {nombreArea || `Área ${areaId}`}
              </p>
            </div>
          </div>
        </div>
      </section>

      <ResumenProcesamientoCSV resumen={resumen} />

      {!hayRegistros && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-5"
        >
          <AlertCircle
            size={21}
            className="mt-0.5 shrink-0 text-amber-600"
          />

          <div>
            <h3 className="text-sm font-semibold text-amber-900">
              No existen registros para analizar
            </h3>

            <p className="mt-1 text-sm leading-relaxed text-amber-700">
              Verifica que el archivo contenga participantes
              correspondientes al área seleccionada y que sus
              datos tengan el formato requerido.
            </p>
          </div>
        </div>
      )}

      <RegistrosInvalidosCSV
        registros={registrosInvalidos}
      />

      <ProgramacionesCSVTable cursos={cursos} />

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <button
            type="button"
            disabled={loading}
            onClick={onRegresar}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeft size={18} />

            Regresar
          </button>

          <div className="flex flex-wrap items-center gap-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <ShieldCheck size={21} />
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-700">
                  {formatearNumero(resumen.registrosValidos)}{" "}
                  registros listos
                </p>

                <p className="mt-0.5 text-xs text-slate-400">
                  Aún no se registrarán inscripciones
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={!puedeAnalizar || loading}
              onClick={onAnalizar}
              className="flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {analizando ? (
                <>
                  <Loader2
                    size={18}
                    className="animate-spin"
                  />

                  Analizando registros...
                </>
              ) : (
                <>
                  Analizar registros

                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};