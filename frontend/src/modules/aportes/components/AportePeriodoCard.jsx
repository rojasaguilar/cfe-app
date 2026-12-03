import {
  CalendarDays,
  ArrowRight,
  MapPin,
  Clock3,
  Users,
  UserPlus,
  CheckCircle2,
  Monitor,
} from "lucide-react";

const formatFecha = (fecha) => {
  if (!fecha) return "Sin definir";

  return new Date(fecha).toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
};

const AportePeriodoCard = ({
  oferta,
  totalPropuestos = 0,
  onSeleccionar,
}) => {
  const tienePropuesta = totalPropuestos > 0;

  const tieneCapacidad =
    oferta.capacidad != null &&
    oferta.inscritos != null &&
    Number(oferta.capacidad) > 0;

  const disponibles = tieneCapacidad
    ? Math.max(
        0,
        Number(oferta.capacidad) - Number(oferta.inscritos),
      )
    : null;

  const porcentaje = tieneCapacidad
    ? Math.min(
        100,
        Math.max(
          0,
          (Number(oferta.inscritos) /
            Number(oferta.capacidad)) * 100,
        ),
      )
    : 0;

  const lleno = tieneCapacidad && disponibles === 0;

  const excedeDisponibilidad =
    tieneCapacidad && totalPropuestos > disponibles;

  return (
    <article
      className={`overflow-hidden rounded-xl border bg-white
                  transition ${
        tienePropuesta
          ? "border-emerald-400 ring-1 ring-emerald-100"
          : "border-slate-200"
      }`}
    >
      <div className="space-y-4 p-4">

        {/* Ubicación */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-emerald-50 p-2
                            text-[#006B45]">
              <MapPin size={17} />
            </div>

            <div>
              <h4 className="text-xs font-bold text-slate-800">
                {oferta.cenac ?? oferta.ubicacion}
              </h4>

              <p className="mt-0.5 text-[10px] text-slate-400">
                Oferta #{oferta.consecutivo ?? "—"}
              </p>
            </div>
          </div>

          {tienePropuesta && (
            <CheckCircle2
              size={19}
              className="shrink-0 text-emerald-600"
            />
          )}
        </div>

        {/* Fechas */}
        <div className="rounded-xl border border-emerald-100
                        bg-emerald-50/60 p-3">

          <div className="mb-3 flex items-center gap-1.5
                          text-[10px] font-semibold uppercase
                          tracking-wider text-emerald-700">
            <CalendarDays size={13} />
            Periodo de capacitación
          </div>

          <div className="flex items-center justify-between gap-2">

            <div>
              <p className="text-[10px] text-slate-500">
                Inicio
              </p>

              <p className="mt-1 text-xs font-bold text-slate-800">
                {formatFecha(oferta.fechainicio)}
              </p>
            </div>

            <ArrowRight
              size={16}
              className="shrink-0 text-emerald-500"
            />

            <div className="text-right">
              <p className="text-[10px] text-slate-500">
                Término
              </p>

              <p className="mt-1 text-xs font-bold text-slate-800">
                {formatFecha(oferta.fechatermino)}
              </p>
            </div>
          </div>
        </div>

        {/* Modalidad y duración */}
        <div className="flex flex-wrap items-center gap-3
                        text-[11px] text-slate-500">

          <span className="flex items-center gap-1.5">
            <Monitor size={14} />
            {oferta.modalidad ?? "Sin definir"}
          </span>

          <span className="flex items-center gap-1.5">
            <Clock3 size={14} />
            {oferta.duracion != null
              ? `${oferta.duracion} horas`
              : "Sin definir"}
          </span>
        </div>

        {/* Disponibilidad */}
        <div className="space-y-2">

          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5
                             text-xs text-slate-500">
              <Users size={14} />
              Disponibilidad
            </span>

            <span
              className={`text-xs font-semibold ${
                lleno
                  ? "text-red-600"
                  : "text-emerald-700"
              }`}
            >
              {disponibles === null
                ? "Sin información"
                : lleno
                  ? "Sin lugares"
                  : `${disponibles} lugares`}
            </span>
          </div>

          {tieneCapacidad && (
            <>
              <div className="h-1.5 overflow-hidden rounded-full
                              bg-slate-100">
                <div
                  className={`h-full rounded-full ${
                    porcentaje >= 90
                      ? "bg-red-400"
                      : porcentaje >= 70
                        ? "bg-amber-400"
                        : "bg-emerald-500"
                  }`}
                  style={{ width: `${porcentaje}%` }}
                />
              </div>

              <p className="text-right text-[10px] text-slate-400">
                {oferta.inscritos} / {oferta.capacidad} inscritos
              </p>
            </>
          )}
        </div>

        {excedeDisponibilidad && (
          <p className="rounded-lg bg-amber-50 p-2
                        text-[11px] text-amber-700">
            La propuesta supera los lugares disponibles.
          </p>
        )}

      </div>

      {/* Acción principal */}
      <div className="border-t border-slate-100 p-3">
        <button
          type="button"
          onClick={onSeleccionar}
          disabled={lleno && !tienePropuesta}
          className={`flex w-full items-center justify-center
                      gap-2 rounded-lg border px-3 py-3
                      text-xs font-semibold transition
                      disabled:cursor-not-allowed
                      disabled:opacity-40 ${
            tienePropuesta
              ? "border-emerald-300 bg-emerald-50 text-[#006B45] hover:bg-emerald-100"
              : "border-transparent bg-[#006B45] text-white hover:bg-emerald-800"
          }`}
        >
          {tienePropuesta ? (
            <>
              <CheckCircle2 size={16} />
              {totalPropuestos} empleados propuestos
            </>
          ) : (
            <>
              <UserPlus size={16} />
              Proponer empleados
            </>
          )}
        </button>
      </div>
    </article>
  );
};

export default AportePeriodoCard;