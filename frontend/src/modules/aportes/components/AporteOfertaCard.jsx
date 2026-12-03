import {
  CalendarDays,
  MapPin,
  ArrowRight,
  UserPlus,
  Trash2,
  X,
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

const AporteOfertaCard = ({
  oferta,
  empleados,
  onEditar,
  onEliminar,
  onEliminarEmpleado,
}) => {
  return (
    <article className="overflow-hidden rounded-xl border border-slate-200
                        bg-white">

      {/* Información de la oferta */}
      <div className="border-b border-slate-100 p-3.5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-sm font-bold leading-snug text-slate-800">
            {oferta.nombrecurso}
          </h3>

          <button
            type="button"
            onClick={onEliminar}
            title="Eliminar oferta"
            aria-label="Eliminar oferta"
            className="shrink-0 rounded-lg p-1.5 text-slate-400
                       transition hover:bg-red-50 hover:text-red-600"
          >
            <Trash2 size={15} />
          </button>
        </div>

        <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
          <MapPin size={13} />
          {oferta.ubicacion}
        </div>

        {/* Periodo */}
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2
                        rounded-lg bg-emerald-50 px-2 py-2.5
                        text-xs font-semibold text-emerald-800">
          <CalendarDays size={14} />

          <span>{formatFecha(oferta.fechainicio)}</span>

          <ArrowRight size={13} />

          <span>{formatFecha(oferta.fechatermino)}</span>
        </div>
      </div>

      {/* Empleados propuestos */}
      <div className="p-3.5">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500">
            Empleados propuestos
          </span>

          <span className="rounded-md bg-slate-100 px-2 py-0.5
                           text-xs font-bold text-slate-600">
            {empleados.length}
          </span>
        </div>

        <div className="space-y-2">
          {empleados.map((empleado) => (
            <div
              key={empleado.empleadoid}
              className="flex items-center gap-2.5 rounded-lg
                         bg-slate-50 p-2"
            >
              <div className="flex h-8 w-8 shrink-0 items-center
                              justify-center rounded-full bg-emerald-100
                              text-[11px] font-bold text-emerald-800">
                {empleado.nombres?.[0]}
                {empleado.apellidos?.[0]}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-slate-700">
                  {empleado.nombres} {empleado.apellidos}
                </p>
              </div>

              <button
                type="button"
                title="Quitar empleado"
                aria-label={`Quitar a ${empleado.nombres} ${empleado.apellidos}`}
                onClick={() =>
                  onEliminarEmpleado(empleado.empleadoid)
                }
                className="rounded-md p-1.5 text-slate-400
                           hover:bg-red-100 hover:text-red-600"
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onEditar}
          className="mt-3 flex w-full items-center justify-center gap-2
                     rounded-lg border border-dashed border-emerald-300
                     px-3 py-2.5 text-xs font-semibold text-emerald-700
                     transition hover:bg-emerald-50"
        >
          <UserPlus size={15} />
          Editar empleados
        </button>
      </div>
    </article>
  );
};

export default AporteOfertaCard;