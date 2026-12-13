import {
  Users,
  UserPlus,
  UserMinus,
  ClipboardCheck,
  Info,
} from "lucide-react";

export const AporteNecesidadResumen = ({
  empleados,
  seleccion,
  initialSeleccion,
  mode,
}) => {
  const isEdit = mode === "edit";

  const seleccionados = empleados.filter((empleado) =>
    seleccion.has(empleado.empleadoid),
  );

  const agregados = [...seleccion].filter(
    (id) => !initialSeleccion.has(id),
  ).length;

  const eliminados = [...initialSeleccion].filter(
    (id) => !seleccion.has(id),
  ).length;

  return (
    <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2 text-slate-800">
            <ClipboardCheck
              size={20}
              className="text-[#006B45]"
            />

            <h2 className="font-semibold">
              Resumen de aportación
            </h2>
          </div>
        </div>

        <div className="p-5">
          <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-5">
            <div className="flex items-center justify-between">
              <Users size={23} className="text-[#006B45]" />

              <span className="text-xs font-semibold text-emerald-700">
                SELECCIÓN ACTUAL
              </span>
            </div>

            <p className="mt-3 text-4xl font-bold text-[#006B45]">
              {seleccion.size}
            </p>

            <p className="mt-1 text-sm text-emerald-800">
              Empleados propuestos
            </p>
          </div>

          {isEdit && (
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 p-3">
                <UserPlus
                  size={18}
                  className="text-emerald-600"
                />

                <p className="mt-2 text-2xl font-bold text-slate-800">
                  {agregados}
                </p>

                <p className="text-xs text-slate-500">
                  Agregados
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 p-3">
                <UserMinus
                  size={18}
                  className="text-rose-600"
                />

                <p className="mt-2 text-2xl font-bold text-slate-800">
                  {eliminados}
                </p>

                <p className="text-xs text-slate-500">
                  Retirados
                </p>
              </div>
            </div>
          )}

          <div className="mt-6">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Empleados seleccionados
            </h3>

            {seleccionados.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-5 text-center text-sm text-slate-400">
                Aún no has seleccionado empleados.
              </div>
            ) : (
              <div className="max-h-72 space-y-2 overflow-y-auto">
                {seleccionados.map((empleado) => (
                  <div
                    key={empleado.empleadoid}
                    className="flex items-center gap-3 rounded-lg bg-slate-50 p-3"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-xs font-bold text-emerald-700">
                      {empleado.nombres?.charAt(0)}
                      {empleado.apellidos?.charAt(0)}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-700">
                        {empleado.nombres} {empleado.apellidos}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {empleado.rpe ?? empleado.rtt ?? "—"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
        <Info
          size={19}
          className="mt-0.5 shrink-0 text-blue-600"
        />

        <p className="text-xs leading-relaxed text-blue-800">
          Tu aportación únicamente incorpora empleados a esta
          necesidad. El área de capacitación será responsable
          de determinar el curso definitivo.
        </p>
      </div>
    </aside>
  );
};