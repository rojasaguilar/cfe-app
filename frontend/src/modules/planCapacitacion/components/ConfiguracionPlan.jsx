import { CalendarDays, Clock, Info } from "lucide-react";

export const ConfiguracionPlan = ({
  validoHasta,
  onChange,
  disabled = false,
}) => {
  const now = new Date();

  const minDate = new Date(
    now.getTime() - now.getTimezoneOffset() * 60000,
  )
    .toISOString()
    .slice(0, 16);

  const fechaValida =
    Boolean(validoHasta) &&
    new Date(validoHasta).getTime() > Date.now();

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">

      {/* Encabezado */}
      <div className="flex items-center gap-4 border-b border-slate-100 p-6">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
          <CalendarDays size={24} strokeWidth={1.8} />
        </div>

        <div>
          <h2 className="text-lg font-semibold text-slate-800">
            Configuración del plan
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Define el periodo de vigencia del nuevo plan de capacitación.
          </p>
        </div>
      </div>

      <div className="space-y-6 p-6">

        <div className="grid gap-5 md:grid-cols-2">

          {/* Fecha de apertura */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">
              Fecha de apertura
            </label>

            <div className="flex min-h-12 items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 text-sm text-slate-500">
              <Clock size={18} />

              Al momento de crear el plan
            </div>

            <p className="text-xs text-slate-400">
              Asignada automáticamente por el sistema.
            </p>
          </div>

          {/* Fecha de vigencia */}
          <div className="space-y-2">
            <label
              htmlFor="validoHasta"
              className="text-sm font-semibold text-slate-700"
            >
              Válido hasta
              <span className="ml-1 text-rose-500">*</span>
            </label>

            <input
              id="validoHasta"
              type="datetime-local"
              min={minDate}
              value={validoHasta}
              disabled={disabled}
              onChange={(e) => onChange(e.target.value)}
              className={`
                min-h-12 w-full rounded-lg border bg-white
                px-4 text-sm text-slate-800 outline-none
                transition-all focus:ring-2
                disabled:cursor-not-allowed disabled:bg-slate-50
                ${
                  validoHasta && !fechaValida
                    ? "border-rose-400 focus:ring-rose-100"
                    : "border-slate-300 focus:border-emerald-600 focus:ring-emerald-100"
                }
              `}
            />

            {validoHasta && !fechaValida ? (
              <p className="text-xs font-medium text-rose-600">
                La fecha debe ser posterior a la fecha actual.
              </p>
            ) : (
              <p className="text-xs text-slate-400">
                Fecha y hora límite de vigencia del plan.
              </p>
            )}
          </div>
        </div>

        {/* Información */}
        <div className="flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50/70 p-4">
          <Info
            size={19}
            className="mt-0.5 shrink-0 text-emerald-700"
          />

          <p className="text-sm leading-relaxed text-emerald-800">
            El plan se registrará inicialmente con estado{" "}
            <strong>ABIERTO</strong>, permitiendo a los departamentos
            realizar sus aportaciones de capacitación.
          </p>
        </div>

      </div>
    </section>
  );
};