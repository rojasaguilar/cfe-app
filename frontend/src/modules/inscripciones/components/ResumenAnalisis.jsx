import {
  CheckCircle2,
  AlertTriangle,
  ClipboardCheck,
  History,
  Ban,
  Layers,
} from "lucide-react";

import {
  EstadoAnalisisInscripcion as Estado,
} from "../constants/inscripcion.constants.js";

import {
  formatearNumero,
} from "../utils/formatoInscripcion.js";

const indicadores = [
  {
    estado: Estado.VALIDO,
    campo: "validos",
    titulo: "Válidos",
    descripcion: "Listos para inscripción",
    icon: CheckCircle2,
    color: "text-emerald-700",
    fondo: "bg-emerald-50",
    activo: "border-emerald-500 ring-2 ring-emerald-100",
  },
  {
    estado: Estado.NO_PLANIFICADO,
    campo: "noPlanificados",
    titulo: "No planificados",
    descripcion: "Requieren autorización",
    icon: AlertTriangle,
    color: "text-amber-700",
    fondo: "bg-amber-50",
    activo: "border-amber-500 ring-2 ring-amber-100",
  },
  {
    estado: Estado.PENDIENTE_REVISION,
    campo: "pendientesRevision",
    titulo: "Pendientes de revisión",
    descripcion: "Presentan discrepancias",
    icon: ClipboardCheck,
    color: "text-blue-700",
    fondo: "bg-blue-50",
    activo: "border-blue-500 ring-2 ring-blue-100",
  },
  {
    estado: Estado.EXISTENTE,
    campo: "existentes",
    titulo: "Existentes",
    descripcion: "Registrados previamente",
    icon: History,
    color: "text-slate-600",
    fondo: "bg-slate-100",
    activo: "border-slate-500 ring-2 ring-slate-100",
  },
  {
    estado: Estado.NO_ELEGIBLE,
    campo: "noElegibles",
    titulo: "No elegibles",
    descripcion: "No pueden inscribirse",
    icon: Ban,
    color: "text-red-700",
    fondo: "bg-red-50",
    activo: "border-red-500 ring-2 ring-red-100",
  },
];

export const ResumenAnalisis = ({
  resumen,
  filtroEstado,
  onFiltroChange,
}) => {
  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">
            Resultados del análisis
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Se analizaron{" "}
            <strong className="text-slate-700">
              {formatearNumero(resumen.totalInscripciones)}
            </strong>{" "}
            inscripciones correspondientes a{" "}
            <strong className="text-slate-700">
              {formatearNumero(resumen.totalCursos)}
            </strong>{" "}
            cursos.
          </p>
        </div>

        <button
          type="button"
          aria-pressed={filtroEstado === "TODOS"}
          onClick={() => onFiltroChange("TODOS")}
          className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
            filtroEstado === "TODOS"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          }`}
        >
          <Layers size={17} />

          Mostrar todos
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
        {indicadores.map((indicador) => {
          const Icon = indicador.icon;

          const activo =
            filtroEstado === indicador.estado;

          return (
            <button
              key={indicador.estado}
              type="button"
              aria-pressed={activo}
              onClick={() =>
                onFiltroChange(
                  activo ? "TODOS" : indicador.estado,
                )
              }
              className={`rounded-2xl border bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
                activo
                  ? indicador.activo
                  : "border-slate-200"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-semibold text-slate-500">
                  {indicador.titulo}
                </span>

                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${indicador.fondo} ${indicador.color}`}
                >
                  <Icon size={21} strokeWidth={1.8} />
                </div>
              </div>

              <p
                className={`mt-3 text-3xl font-bold tabular-nums ${indicador.color}`}
              >
                {formatearNumero(
                  resumen[indicador.campo],
                )}
              </p>

              <p className="mt-2 text-xs text-slate-500">
                {indicador.descripcion}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
};