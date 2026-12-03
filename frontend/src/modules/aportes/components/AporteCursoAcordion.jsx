import {
  ChevronDown,
  CalendarDays,
  Users,
  CheckCircle2,
} from "lucide-react";

import AportePeriodoCard from "./AportePeriodoCard";

const AporteCursoAccordion = ({
  curso,
  expanded,
  onToggle,
  onSeleccionarOferta,
  getEmpleadosPropuestos,
}) => {
  const empleadosPropuestos = new Set(
    curso.ofertas.flatMap((oferta) =>
      getEmpleadosPropuestos(oferta.ofertaid),
    ),
  );

  const totalPeriodosPropuestos = curso.ofertas.filter(
    (oferta) =>
      getEmpleadosPropuestos(oferta.ofertaid).length > 0,
  ).length;

  const tienePropuesta = totalPeriodosPropuestos > 0;

  return (
    <article
      className={`overflow-hidden rounded-xl border bg-white
                  transition ${
        tienePropuesta
          ? "border-emerald-300"
          : "border-slate-200"
      }`}
    >
      {/* Encabezado expandible */}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        className={`flex w-full items-center gap-4 p-4
                    text-left transition ${
          tienePropuesta
            ? "bg-emerald-50/50 hover:bg-emerald-50"
            : "hover:bg-slate-50"
        }`}
      >
        <div className="min-w-0 flex-1">

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-emerald-50 px-2 py-1
                             font-mono text-[11px] font-bold
                             text-[#006B45]">
              {curso.codigocurso}
            </span>

            {tienePropuesta && (
              <span className="flex items-center gap-1
                               text-[10px] font-semibold
                               text-emerald-700">
                <CheckCircle2 size={13} />
                Con propuesta
              </span>
            )}
          </div>

          <h3 className="mt-2 text-sm font-bold
                         leading-relaxed text-slate-800">
            {curso.nombrecurso}
          </h3>

          <div className="mt-2 flex flex-wrap items-center gap-4">

            <span className="flex items-center gap-1.5
                             text-xs text-slate-500">
              <CalendarDays size={14} />
              {curso.ofertas.length} periodos
            </span>

            {tienePropuesta && (
              <span className="flex items-center gap-1.5
                               text-xs font-medium text-emerald-700">
                <Users size={14} />
                {empleadosPropuestos.size} empleados
              </span>
            )}

          </div>
        </div>

        <ChevronDown
          size={20}
          className={`shrink-0 text-slate-400 transition-transform
                      duration-200 ${
            expanded ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Periodos del curso */}
      {expanded && (
        <div className="border-t border-slate-100 bg-slate-50/70 p-3">

          <p className="mb-3 px-1 text-[11px] font-semibold
                        uppercase tracking-wider text-slate-500">
            Programación disponible
          </p>

          <div className="grid gap-3 2xl:grid-cols-2">
            {curso.ofertas.map((oferta) => (
              <AportePeriodoCard
                key={oferta.ofertaid}
                oferta={oferta}
                totalPropuestos={
                  getEmpleadosPropuestos(oferta.ofertaid).length
                }
                onSeleccionar={() =>
                  onSeleccionarOferta({
                    ...oferta,
                    cursoid: curso.cursoid,
                    codigocurso: curso.codigocurso,
                    nombrecurso: curso.nombrecurso,
                    ubicacion: oferta.ubicacion ?? oferta.cenac,
                  })
                }
              />
            ))}
          </div>
        </div>
      )}
    </article>
  );
};

export default AporteCursoAccordion;