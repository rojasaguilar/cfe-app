import {
  CalendarDays,
  MapPin,
  FileSpreadsheet,
  ArrowRight,
  ShieldCheck,
  Info,
  Loader2,
  ClipboardCheck,
  ListChecks,
  Database,
} from "lucide-react";

import { ParticipantesCSVUploader } from "./ParticipantesCSVUploader.jsx";

const formatearFecha = (fecha) => {
  if (!fecha) return "Sin fecha";

  const date = new Date(fecha);

  if (Number.isNaN(date.getTime())) {
    return "Fecha no disponible";
  }

  return new Intl.DateTimeFormat("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
};

const etapas = [
  {
    icon: FileSpreadsheet,
    titulo: "Procesamiento del archivo",
    descripcion:
      "Se identificarán los participantes correspondientes al área seleccionada.",
  },
  {
    icon: ClipboardCheck,
    titulo: "Análisis de inscripciones",
    descripcion:
      "Se verificarán los empleados, cursos y ofertas del plan de capacitación.",
  },
  {
    icon: ListChecks,
    titulo: "Revisión de participantes",
    descripcion:
      "Podrás resolver incidencias y elegir qué empleados deseas inscribir.",
  },
  {
    icon: Database,
    titulo: "Registro en kardex",
    descripcion:
      "Únicamente se registrarán las inscripciones que hayas confirmado.",
  },
];

export const ConfiguracionImportacion = ({
  planes = [],
  areas = [],
  loadingPlanes = false,
  planId,
  areaId,
  archivo,
  loading,
  procesandoCSV,
  puedeProcesar,
  onPlanChange,
  onAreaChange,
  onArchivoChange,
  onProcesar,
}) => {
  const planesDisponibles = planes.filter((plan) =>
    ["ABIERTO", "CERRADO"].includes(plan.estado),
  );

  const planSeleccionado = planesDisponibles.find(
    (plan) => plan.planid === planId,
  );

  console.log(planSeleccionado);

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <header className="border-b border-slate-100 px-6 py-5">
          <h2 className="text-lg font-semibold text-slate-800">
            Configurar importación
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Selecciona el plan de capacitación y el archivo de participantes que
            deseas importar.
          </p>
        </header>

        <div className="space-y-7 p-6">
          <div>
            <label
              htmlFor="plan-importacion"
              className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"
            >
              <CalendarDays size={17} className="text-slate-400" />
              Plan de capacitación
              <span className="text-red-500">*</span>
            </label>

            <select
              id="plan-importacion"
              value={planId}
              disabled={loading || loadingPlanes}
              onChange={(event) => onPlanChange(event.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 disabled:bg-slate-100"
            >
              <option value="">
                {loadingPlanes
                  ? "Cargando planes..."
                  : "Selecciona un plan de capacitación"}
              </option>

              {planesDisponibles.map((plan) => (
                <option key={plan.planid} value={plan.planid}>
                  {formatearFecha(plan.fechaapertura)}
                  {" — "}
                  {formatearFecha(plan.validohasta)}
                  {" | "}
                  {plan.estado}
                </option>
              ))}
            </select>

            {planSeleccionado && (
              <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Plan seleccionado
                  </span>

                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      planSeleccionado.estado === "ABIERTO"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {planSeleccionado.estado}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-slate-500">Cursos disponibles</p>

                    <p className="mt-1 text-xl font-bold text-slate-800">
                      {planSeleccionado.resumen?.totalCursos ?? "—"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">
                      Ofertas registradas
                    </p>

                    <p className="mt-1 text-xl font-bold text-slate-800">
                      {planSeleccionado.resumen?.totalOfertas ?? "—"}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div>
            <label
              htmlFor="area-importacion"
              className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"
            >
              <MapPin size={17} className="text-slate-400" />
              Área de capacitación
              <span className="text-red-500">*</span>
            </label>

            <select
              id="area-importacion"
              value={areaId}
              disabled={loading}
              onChange={(event) => onAreaChange(event.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 disabled:bg-slate-100"
            >
              <option value="">Selecciona un área</option>

              {areas.map((area) => (
                <option key={area.id} value={area.id}>
                  {area.nombre}
                </option>
              ))}
            </select>

            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              Los participantes de otras áreas serán excluidos automáticamente
              durante el procesamiento.
            </p>
          </div>

          <div>
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
              <FileSpreadsheet size={17} className="text-slate-400" />
              Archivo de participantes
              <span className="text-red-500">*</span>
            </div>

            <ParticipantesCSVUploader
              archivo={archivo}
              onChange={onArchivoChange}
              disabled={loading}
            />
          </div>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 bg-slate-50/70 px-6 py-5">
          <span className="flex items-center gap-2 text-xs text-slate-500">
            <ShieldCheck size={17} className="text-emerald-600" />
            El procesamiento no modifica la base de datos.
          </span>

          <button
            type="button"
            disabled={!puedeProcesar}
            onClick={onProcesar}
            className="flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {procesandoCSV ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Procesando archivo...
              </>
            ) : (
              <>
                Procesar archivo
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </footer>
      </section>

      <aside className="space-y-5">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="font-semibold text-slate-800">
            ¿Cómo funciona la importación?
          </h3>

          <p className="mt-2 text-sm leading-relaxed text-slate-500">
            El asistente te guiará durante todo el proceso de registro de
            participantes.
          </p>

          <div className="mt-6 space-y-6">
            {etapas.map((etapa, index) => {
              const Icon = etapa.icon;

              return (
                <div
                  key={etapa.titulo}
                  className="relative flex items-start gap-3"
                >
                  {index < etapas.length - 1 && (
                    <div className="absolute left-5 top-11 h-full w-px bg-slate-200" />
                  )}

                  <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                    <Icon size={19} />
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-slate-700">
                      {etapa.titulo}
                    </h4>

                    <p className="mt-1 text-xs leading-relaxed text-slate-500">
                      {etapa.descripcion}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5">
          <div className="flex items-start gap-3">
            <Info size={20} className="shrink-0 text-blue-600" />

            <div>
              <h4 className="text-sm font-semibold text-blue-900">
                Antes de comenzar
              </h4>

              <p className="mt-2 text-xs leading-relaxed text-blue-800">
                Verifica que el archivo de participantes corresponda al periodo
                del plan seleccionado. Las diferencias de programación deberán
                revisarse antes de confirmar las inscripciones.
              </p>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
};
