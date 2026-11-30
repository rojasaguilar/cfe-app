import { formatDate } from "../../../utils/ofertaExcel.utils.js";
import { OfertaOcupacion } from "./OfertaOcupacion.jsx";

export const OfertaCursoDetalle = ({ curso }) => {
  const ofertasPorCenac = curso.ofertas.reduce((acc, oferta) => {
    if (!acc[oferta.cenac]) {
      acc[oferta.cenac] = [];
    }

    acc[oferta.cenac].push(oferta);

    return acc;
  }, {});

  return (
    <div className="space-y-5">
      {/* Información del curso */}
      <header className="rounded-xl border border-emerald-100 bg-emerald-50 p-5">
        <span className="rounded-md bg-[#006B45] px-2.5 py-1 font-mono text-xs font-bold text-white">
          {curso.codigocurso}
        </span>

        <h3 className="mt-3 text-lg font-bold text-slate-800">
          {curso.nombrecurso}
        </h3>

        <div className="mt-4 flex flex-wrap gap-3">
          <span className="rounded-md bg-white px-3 py-1.5 text-xs font-medium text-[#006B45]">
            {curso.ofertas.length} ofertas
          </span>

          <span className="rounded-md bg-white px-3 py-1.5 text-xs font-medium text-[#006B45]">
            {Object.keys(ofertasPorCenac).length} centros
          </span>
        </div>
      </header>

      {/* Ofertas agrupadas por CENAC */}
      {Object.entries(ofertasPorCenac).map(([cenac, ofertas]) => (
        <section
          key={cenac}
          className="overflow-hidden rounded-xl border border-slate-200"
        >
          <header className="flex items-center justify-between bg-[#006B45] px-4 py-3 text-white">
            <h4 className="text-sm font-semibold">{cenac}</h4>

            <span className="rounded bg-white/20 px-2 py-1 text-xs">
              {ofertas.length} fechas
            </span>
          </header>

          <div className="divide-y divide-slate-100">
            {ofertas.map((oferta) => (
              <OfertaOcupacion oferta={oferta} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
};

const InfoItem = ({ label, value }) => (
  <div>
    <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
      {label}
    </p>

    <p className="mt-1 text-xs font-medium text-slate-700">
      {value ?? "No especificado"}
    </p>
  </div>
);
