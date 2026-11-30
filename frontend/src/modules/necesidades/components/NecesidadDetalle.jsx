import { EstadoBadge, formatDate } from "./NecesidadCard.jsx";

export const NecesidadDetalle = ({ necesidad }) => {
  const {
    tema,
    estado,
    departamentoid,
    propuestapor,
    fechapropuesta,
    fechaenvio,
    fecharesolucion,
    visibilidad,
    aceptaaportes,
    motivorechazo,
    cursos = [],
    empleados = [],
  } = necesidad;

  return (
    <div className="space-y-5">

      {/* Información principal */}
      <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-5">

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-bold uppercase tracking-wider text-[#006B45]">
            {departamentoid?.nombre}
          </p>

          <EstadoBadge estado={estado} />
        </div>

        <h3 className="mt-3 text-xl font-bold uppercase text-slate-800">
          {tema}
        </h3>

        <div className="mt-5 grid grid-cols-2 gap-4">

          <InfoItem
            label="Propuesta por"
            value={`${propuestapor?.nombres ?? ""} ${propuestapor?.apellidos ?? ""}`}
          />

          <InfoItem
            label="Fecha de propuesta"
            value={formatDate(fechapropuesta)}
          />

          <InfoItem
            label="Fecha de envío"
            value={formatDate(fechaenvio)}
          />

          <InfoItem
            label="Fecha de resolución"
            value={formatDate(fecharesolucion)}
          />

          <InfoItem
            label="Visibilidad"
            value={visibilidad}
          />

          <InfoItem
            label="Recepción de aportes"
            value={aceptaaportes ? "Habilitada" : "Deshabilitada"}
          />

        </div>
      </div>

      {/* Cursos */}
      <section>
        <SectionTitle
          title="Cursos sugeridos"
          count={cursos.length}
        />

        {cursos.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 p-4 text-center text-xs text-slate-500">
            No se han sugerido cursos para esta necesidad.
          </div>
        ) : (
          <div className="space-y-2">
            {cursos.map((curso) => (
              <div
                key={curso.cursoid}
                className="flex items-center gap-3 rounded-lg border border-slate-200 p-3"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-[#006B45]">
                  <svg
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.5}
                  >
                    <path d="M4 5h6a2 2 0 0 1 2 2v14a3 3 0 0 0-3-3H4z" />
                    <path d="M20 5h-6a2 2 0 0 0-2 2v14a3 3 0 0 1 3-3h5z" />
                  </svg>
                </div>

                <div>
                  <p className="text-[11px] font-semibold text-[#006B45]">
                    {curso.codigocurso}
                  </p>

                  <p className="mt-0.5 text-sm font-semibold text-slate-700">
                    {curso.nombrecurso}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Personal propuesto */}
      <section>
        <SectionTitle
          title="Personal propuesto"
          count={empleados.length}
        />

        {empleados.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-300 p-4 text-center text-xs text-slate-500">
            No hay empleados propuestos.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-slate-200">

            <table className="w-full text-left text-xs">

              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">RPE</th>
                  <th className="px-4 py-3 font-semibold">Empleado</th>
                  <th className="px-4 py-3 font-semibold">Puesto</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {empleados.map((empleado) => (
                  <tr
                    key={empleado.empleadoid}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="whitespace-nowrap px-4 py-3 font-mono font-semibold text-[#006B45]">
                      {empleado.rpe ?? empleado.rtt ?? "—"}
                    </td>

                    <td className="px-4 py-3 font-medium text-slate-700">
                      {empleado.nombres} {empleado.apellidos}
                    </td>

                    <td className="px-4 py-3 text-slate-500">
                      {empleado.puesto ?? "Sin asignar"}
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}
      </section>

      {motivorechazo && (
        <section className="rounded-lg border border-red-200 bg-red-50 p-4">
          <h4 className="text-xs font-semibold uppercase text-red-700">
            Motivo de rechazo
          </h4>

          <p className="mt-2 text-sm text-red-600">
            {motivorechazo}
          </p>
        </section>
      )}

    </div>
  );
};

const InfoItem = ({ label, value }) => (
  <div>
    <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
      {label}
    </p>

    <p className="mt-1 wrap-break-word text-xs font-semibold capitalize text-slate-700">
      {value || "Sin registrar"}
    </p>
  </div>
);

const SectionTitle = ({ title, count }) => (
  <div className="mb-3 flex items-center justify-between">
    <h4 className="text-sm font-semibold text-slate-800">
      {title}
    </h4>

    <span className="rounded-md bg-emerald-50 px-2 py-1 text-xs font-bold text-[#006B45]">
      {count}
    </span>
  </div>
);