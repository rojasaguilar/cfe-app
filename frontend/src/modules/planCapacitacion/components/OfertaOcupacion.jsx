import { isOfertaLlena } from "../../../utils/separarOfertas.js";

export const OfertaOcupacion = ({ oferta }) => {
  const { inscritos, capacidad, fechainicio, fechatermino } = oferta;

  const lleno = isOfertaLlena(oferta);

  const tieneDatosOcupacion =
    Number.isFinite(capacidad) && Number.isFinite(inscritos);

  if (lleno && !tieneDatosOcupacion) {
    return (
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">
            Ocupación
          </p>

          <span className="rounded-md bg-amber-100 px-2 py-1 text-[10px] font-bold text-amber-800">
            CUPO LLENO
          </span>
        </div>

        <div className="mt-3 h-2 overflow-hidden rounded-full bg-amber-100">
          <div className="h-full w-full rounded-full bg-amber-500" />
        </div>

        <p className="mt-3 text-sm font-semibold text-amber-800">
          No hay lugares disponibles
        </p>

        <p className="mt-1 text-xs text-amber-700">
          El archivo indica que la oferta está llena, pero no especifica la
          cantidad de inscritos ni su capacidad.
        </p>
      </div>
    );
  }

  if (!tieneDatosOcupacion) {
    return (
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
        <p className="text-xs font-semibold text-slate-600">
          Disponibilidad no especificada
        </p>

        <p className="mt-1 text-xs text-slate-500">
          El archivo no contiene información suficiente sobre el cupo.
        </p>
      </div>
    );
  }

  if (!Number.isFinite(capacidad) || !Number.isFinite(inscritos)) {
    return (
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
        <p className="text-xs font-semibold text-slate-600">
          Disponibilidad no especificada
        </p>

        <p className="mt-1 text-xs text-slate-500">
          El archivo no contiene información suficiente sobre el cupo.
        </p>
      </div>
    );
  }

  const porcentaje =
    capacidad === 0 ? 100 : Math.round((inscritos / capacidad) * 100);

  const lugaresDisponibles = Math.max(0, capacidad - inscritos);

  return (
    <div
      className={`rounded-lg border p-4 ${
        lleno
          ? "border-amber-200 bg-amber-50"
          : "border-emerald-100 bg-emerald-50/50"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
          Ocupación
        </p>

        <span
          className={`rounded-md px-2 py-1 text-[10px] font-bold ${
            lleno
              ? "bg-amber-100 text-amber-800"
              : "bg-emerald-100 text-[#006B45]"
          }`}
        >
          {lleno ? "CUPO LLENO" : "DISPONIBLE"}
        </span>
      </div>

      <div className="mt-3 flex items-end justify-between">
        <p className="text-lg font-bold text-slate-800">
          {inscritos}
          <span className="text-sm font-medium text-slate-400">
            {" / "}
            {capacidad}
          </span>
        </p>

        <span className="text-xs font-semibold text-slate-500">
          {porcentaje}%
        </span>
      </div>

      <div
        role="progressbar"
        aria-label="Ocupación del curso"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.min(100, Math.max(0, porcentaje))}
        className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200"
      >
        <div
          className={`h-full rounded-full transition-all ${
            lleno ? "bg-amber-500" : "bg-[#008653]"
          }`}
          style={{
            width: `${Math.min(100, Math.max(0, porcentaje))}%`,
          }}
        />
      </div>

      <p
        className={`text-xs font-medium ${
          lleno ? "text-amber-700" : "text-emerald-700"
        }`}
      >
        {lleno
          ? "No hay lugares disponibles"
          : `${lugaresDisponibles} lugares disponibles`}
      </p>
    </div>
  );
};
