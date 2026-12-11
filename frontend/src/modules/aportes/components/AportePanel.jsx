import {
  ClipboardList,
  Users,
  CalendarDays,
  Layers,
  Save,
  Send,
  LoaderCircle,
} from "lucide-react";

import AporteOfertaCard from "./AporteOfertaCard";

const AportePanel = ({
  aportacion,
  ofertas,
  empleados,
  saving,
  success,
  onEditarOferta,
  onEliminarOferta,
  onEliminarEmpleado,
  onGuardar,
  onEnviar,
}) => {
  const totalOfertas = aportacion.length;

  const totalEmpleados = new Set(
    aportacion.flatMap((item) => item.empleados),
  ).size;

  const totalAsignaciones = aportacion.reduce(
    (total, item) => total + item.empleados.length,
    0,
  );

  const metricas = [
    {
      label: "Ofertas",
      value: totalOfertas,
      icon: CalendarDays,
    },
    {
      label: "Empleados",
      value: totalEmpleados,
      icon: Users,
    },
    {
      label: "Asignaciones",
      value: totalAsignaciones,
      icon: Layers,
    },
  ];

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200
                    bg-white shadow-sm">

      {/* Encabezado */}
      <div className="border-b border-slate-100 p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
            <ClipboardList size={22} />
          </div>

          <div>
            <h2 className="font-bold text-slate-800">
              Mi aportación
            </h2>

            <div className="mt-1 flex items-center gap-1.5">
              <span
                className={`h-2 w-2 rounded-full ${
                  success ? "bg-emerald-500" : "bg-amber-400"
                }`}
              />

              <span className="text-xs text-slate-500">
                {success ? "Guardada" : "Sin guardar"}
              </span>
            </div>
          </div>
        </div>

        {/* Métricas */}
        <div className="mt-5 grid grid-cols-3 divide-x divide-slate-200
                        rounded-xl bg-slate-50 py-4">
          {metricas.map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="flex flex-col items-center gap-1"
            >
              <Icon size={15} className="text-slate-400" />

              <span className="text-2xl font-bold tabular-nums text-slate-800">
                {value}
              </span>

              <span className="text-[11px] text-slate-500">
                {label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Ofertas seleccionadas */}
      <div className="max-h-[520px] space-y-3 overflow-y-auto p-4">

        {aportacion.length === 0 ? (
          <div className="flex flex-col items-center px-4 py-12 text-center">
            <div className="mb-4 rounded-full bg-slate-100 p-5">
              <ClipboardList size={32} className="text-slate-400" />
            </div>

            <h3 className="font-semibold text-slate-700">
              Tu aportación está vacía
            </h3>

            <p className="mt-2 max-w-[250px] text-sm leading-relaxed text-slate-400">
              Selecciona una oferta de capacitación y agrega
              a los empleados que deseas proponer.
            </p>
          </div>
        ) : (
          aportacion.map((item) => {
            const oferta = ofertas.find(
              (o) => o.ofertaid === item.ofertaId,
            );

            if (!oferta) {
              return (
                <div
                  key={item.ofertaId}
                  className="rounded-xl bg-amber-50 p-3 text-xs text-amber-700"
                >
                  No se pudo cargar la información de esta oferta.
                  <button
                    type="button"
                    onClick={() => onEliminarOferta(item.ofertaId)}
                    className="ml-2 underline"
                  >
                    Quitar
                  </button>
                </div>
              );
            }

            return (
              <AporteOfertaCard
                key={item.ofertaId}
                oferta={oferta}
                empleados={empleados.filter((e) =>
                  item.empleados.includes(e.empleadoid),
                )}
                onEditar={() => onEditarOferta(oferta)}
                onEliminar={() => onEliminarOferta(item.ofertaId)}
                onEliminarEmpleado={(empleadoId) =>
                  onEliminarEmpleado(item.ofertaId, empleadoId)
                }
              />
            );
          })
        )}
      </div>

      {/* Acciones */}
      <footer className="space-y-3 border-t border-slate-100 bg-slate-50/50 p-4">
{/* 
        <button
          type="button"
          disabled={saving || success}
          onClick={onGuardar}
          className="flex w-full items-center justify-center gap-2
                     rounded-xl border border-slate-300 bg-white px-4 py-3
                     text-sm font-semibold text-slate-700 transition
                     hover:bg-slate-100 disabled:opacity-50"
        >
          <Save size={17} />
          Guardar borrador
        </button> */}

        <button
          type="button"
          disabled={saving || success || totalOfertas === 0}
          onClick={onEnviar}
          className="flex w-full items-center justify-center gap-2
                     rounded-xl bg-emerald-700 px-4 py-3 text-sm
                     font-semibold text-white transition
                     hover:bg-emerald-800 disabled:cursor-not-allowed
                     disabled:opacity-40"
        >
          {saving ? (
            <LoaderCircle size={17} className="animate-spin" />
          ) : (
            <Send size={17} />
          )}

          {saving ? "Guardando..." : "Enviar aportación"}
        </button>

        <p className="text-center text-[11px] leading-relaxed text-slate-400">
          Al enviar la aportación, esta pasará al área de
          capacitación para su revisión.
        </p>
      </footer>
    </div>
  );
};

export default AportePanel;