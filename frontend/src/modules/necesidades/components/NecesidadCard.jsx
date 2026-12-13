export const estadoStyles = {
  PENDIENTE: {
    label: "Pendiente de revisión",
    badge: "bg-amber-50 text-amber-700 ring-amber-200",
    dot: "bg-amber-500",
    border: "border-l-amber-400",
  },

  APROBADA: {
    label: "Aprobada",
    badge: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dot: "bg-emerald-500",
    border: "border-l-emerald-500",
  },

  RECHAZADA: {
    label: "Rechazada",
    badge: "bg-red-50 text-red-700 ring-red-200",
    dot: "bg-red-500",
    border: "border-l-red-400",
  },

  BORRADOR: {
    label: "Borrador",
    badge: "bg-slate-100 text-slate-600 ring-slate-200",
    dot: "bg-slate-400",
    border: "border-l-slate-400",
  },
};

export const formatDate = (date) => {
  if (!date) return "Sin registrar";

  return new Intl.DateTimeFormat("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
};

export const EstadoBadge = ({ estado }) => {
  const style = estadoStyles[estado] ?? {
    ...estadoStyles.BORRADOR,
    label: estado,
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${style.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />

      {style.label}
    </span>
  );
};
import { useNavigate } from "react-router-dom";

export const NecesidadCard = ({ necesidad, onView }) => {
  const {
    tema,
    estado,
    visibilidad,
    aceptaaportes,
    fechapropuesta,
    departamentoid,
    propuestapor,
    cursos = [],
    empleados = [],
    motivorechazo,
  } = necesidad;

  const style = estadoStyles[estado] ?? estadoStyles.BORRADOR;
  const navigate = useNavigate();

  return (
    <article
      className={`overflow-hidden rounded-xl border border-l-4 border-slate-200 bg-white shadow-sm transition hover:shadow-md ${style.border}`}
    >
      <div className="p-5 md:p-6">
        {/* Encabezado */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#006B45]">
                {departamentoid?.nombre ?? "Sin departamento"}
              </span>

              <span className="text-slate-300">/</span>

              <span className="text-xs text-slate-500">
                {formatDate(fechapropuesta)}
              </span>
            </div>

            <h3 className="mt-2 text-lg font-bold uppercase tracking-tight text-slate-800">
              {tema}
            </h3>
          </div>

          <EstadoBadge estado={estado} />
        </div>

        {/* Responsable */}
        <div className="mt-3 flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-xs font-bold uppercase text-[#006B45]">
            {propuestapor?.nombres?.[0]}
            {propuestapor?.apellidos?.[0]}
          </div>

          <div>
            <p className="text-[11px] text-slate-400">Propuesta por</p>

            <p className="text-xs font-semibold capitalize text-slate-700">
              {propuestapor?.nombres} {propuestapor?.apellidos}
            </p>
          </div>
        </div>

        {/* Resumen de la necesidad */}
        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
          {/* Cursos propuestos */}
          <div className="rounded-lg border border-slate-100 bg-slate-50 p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Cursos sugeridos
              </p>

              <span className="rounded-md bg-white px-2 py-1 text-xs font-bold text-[#006B45] shadow-sm">
                {cursos.length}
              </span>
            </div>

            {cursos.length > 0 ? (
              <div className="mt-3 space-y-2">
                {cursos.slice(0, 2).map((curso) => (
                  <div
                    key={curso.cursoid}
                    className="flex flex-wrap items-center gap-2"
                  >
                    <span className="rounded border border-emerald-100 bg-emerald-50 px-2 py-1 font-mono text-[11px] font-semibold text-[#006B45]">
                      {curso.codigocurso}
                    </span>

                    <span className="text-xs font-medium text-slate-700">
                      {curso.nombrecurso}
                    </span>
                  </div>
                ))}

                {cursos.length > 2 && (
                  <p className="text-xs font-medium text-[#006B45]">
                    +{cursos.length - 2} cursos adicionales
                  </p>
                )}
              </div>
            ) : (
              <p className="mt-3 text-xs italic text-slate-500">
                Sin cursos sugeridos
              </p>
            )}
          </div>

          {/* Empleados propuestos */}
          <div className="rounded-lg border border-slate-100 bg-slate-50 p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Personal propuesto
              </p>

              <span className="rounded-md bg-white px-2 py-1 text-xs font-bold text-[#006B45] shadow-sm">
                {empleados.length}
              </span>
            </div>

            <div className="mt-3 flex items-center gap-3">
              {/* Avatares con iniciales */}
              <div className="flex -space-x-2">
                {empleados.slice(0, 4).map((empleado) => (
                  <div
                    key={empleado.empleadoid}
                    title={`${empleado.nombres} ${empleado.apellidos}`}
                    className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-emerald-100 text-[10px] font-bold uppercase text-[#006B45]"
                  >
                    {empleado.nombres?.[0]}
                    {empleado.apellidos?.[0]}
                  </div>
                ))}

                {empleados.length > 4 && (
                  <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-[#006B45] text-xs font-bold text-white">
                    +{empleados.length - 4}
                  </div>
                )}
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-700">
                  {empleados.length}{" "}
                  {empleados.length === 1 ? "empleado" : "empleados"}
                </p>

                <p className="text-[11px] text-slate-500">
                  Propuestos para capacitación
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Motivo de rechazo */}
        {estado === "RECHAZADA" && motivorechazo && (
          <div className="mt-4 rounded-lg border border-red-100 bg-red-50 p-3">
            <p className="text-xs font-semibold text-red-700">
              Motivo de rechazo
            </p>

            <p className="mt-1 text-sm text-red-600">{motivorechazo}</p>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 md:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium ${
              visibilidad === "PUBLICA"
                ? "bg-emerald-50 text-emerald-700"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            <svg
              className="h-3.5 w-3.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.8}
            >
              {visibilidad === "PUBLICA" ? (
                <>
                  <circle cx="12" cy="12" r="9" />
                  <ellipse cx="12" cy="12" rx="4" ry="9" />
                  <path d="M3 12h18" />
                </>
              ) : (
                <>
                  <rect x="5" y="10" width="14" height="11" rx="2" />
                  <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                </>
              )}
            </svg>

            {visibilidad === "PUBLICA" ? "Pública" : "Privada"}
          </span>

          <span
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium ${
              aceptaaportes
                ? "bg-emerald-50 text-emerald-700"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                aceptaaportes ? "bg-emerald-500" : "bg-slate-400"
              }`}
            />

            {aceptaaportes ? "Acepta aportes" : "Aportes cerrados"}
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            navigate(`${necesidad.necesidadid}`);
          }}
          className="group flex items-center gap-2 rounded-lg border border-emerald-200 px-4 py-2 text-xs font-semibold text-[#006B45] transition hover:border-[#006B45] hover:bg-[#006B45] hover:text-white"
        >
          Ver detalle
          <span className="transition-transform group-hover:translate-x-1">
            →
          </span>
        </button>
      </footer>
    </article>
  );
};
