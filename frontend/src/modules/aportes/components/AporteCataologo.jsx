import { useMemo, useState } from "react";
import {
  Search,
  GraduationCap,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { normalizeSearch } from "./../../../utils/ofertaExcel.utils.js";
import AporteCursoAccordion from "./AporteCursoAcordion.jsx";

const PAGE_SIZE = 10;

const AporteCatalogo = ({
  cursos = [],
  cenacs = [],
  onSeleccionarOferta,
  getEmpleadosPropuestos,
}) => {
  const [search, setSearch] = useState("");
  const [cenac, setCenac] = useState("TODOS");
  const [page, setPage] = useState(1);
  const [soloPropuestos, setSoloPropuestos] = useState(false);
  const [cursoExpandido, setCursoExpandido] = useState(null);

  const filteredCursos = useMemo(() => {
    const term = normalizeSearch(search);

    return cursos
      .filter((curso) =>
        normalizeSearch(`${curso.codigocurso} ${curso.nombrecurso}`).includes(
          term,
        ),
      )
      .map((curso) => ({
        ...curso,
        ofertas: curso.ofertas.filter((oferta) => {
          const matchCenac = cenac === "TODOS" || oferta.cenac === cenac;

          const matchPropuesta =
            !soloPropuestos ||
            getEmpleadosPropuestos(oferta.ofertaid).length > 0;

          return matchCenac && matchPropuesta;
        }),
      }))
      .filter((curso) => curso.ofertas.length > 0);
  }, [cursos, search, cenac, soloPropuestos, getEmpleadosPropuestos]);

  const totalPages = Math.max(1, Math.ceil(filteredCursos.length / PAGE_SIZE));

  const currentPage = Math.min(page, totalPages);

  const visibleCursos = filteredCursos.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const totalOfertas = filteredCursos.reduce(
    (total, curso) => total + curso.ofertas.length,
    0,
  );

  const handleExpandir = (codigoCurso) => {
    setCursoExpandido((prev) => (prev === codigoCurso ? null : codigoCurso));
  };

  const limpiarFiltros = () => {
    setSearch("");
    setCenac("TODOS");
    setSoloPropuestos(false);
    setPage(1);
  };

  return (
    <section className="space-y-4">
      {/* Encabezado del catálogo */}
      <header className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-emerald-50 p-3 text-[#006B45]">
            <GraduationCap size={24} />
          </div>

          <div>
            <h2 className="font-bold text-slate-800">
              Catálogo de capacitación
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Selecciona los periodos para tu departamento.
            </p>
          </div>
        </div>

        {/* Buscador */}
        <div className="relative mt-5">
          <Search
            size={18}
            className="absolute left-3 top-1/2
                       -translate-y-1/2 text-slate-400"
          />

          <input
            type="search"
            aria-label="Buscar curso"
            placeholder="Buscar por clave o nombre..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-xl border border-slate-200
                       bg-slate-50 py-3 pl-10 pr-4 text-sm
                       outline-none focus:border-[#006B45]
                       focus:ring-2 focus:ring-emerald-100"
          />
        </div>

        {/* Filtros */}
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <select
            aria-label="Filtrar por CENAC"
            value={cenac}
            onChange={(e) => {
              setCenac(e.target.value);
              setPage(1);
            }}
            className="flex-1 rounded-lg border border-slate-200
                       bg-white px-3 py-2.5 text-xs text-slate-700"
          >
            <option value="TODOS">Todos los CENAC</option>

            {cenacs.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <button
            type="button"
            aria-pressed={soloPropuestos}
            onClick={() => {
              setSoloPropuestos((prev) => !prev);
              setPage(1);
            }}
            className={`flex items-center gap-2 rounded-lg border
                        px-3 py-2.5 text-xs font-semibold transition ${
                          soloPropuestos
                            ? "border-emerald-300 bg-emerald-50 text-[#006B45]"
                            : "border-slate-200 text-slate-500 hover:bg-slate-50"
                        }`}
          >
            <SlidersHorizontal size={14} />
            Solo propuestos
          </button>
        </div>
      </header>

      {/* Resultados */}
      <div className="flex items-center justify-between px-1">
        <p className="text-xs text-slate-500">
          <span className="font-semibold text-slate-700">
            {filteredCursos.length} cursos
          </span>
          {" · "}
          {totalOfertas} periodos
        </p>

        <button
          type="button"
          onClick={limpiarFiltros}
          className="text-xs font-medium text-[#006B45]"
        >
          Limpiar filtros
        </button>
      </div>

      {/* Cursos */}
      <div className="space-y-3">
        {visibleCursos.map((curso) => (
          <AporteCursoAccordion
            key={curso.codigocurso}
            curso={curso}
            expanded={cursoExpandido === curso.codigocurso}
            onToggle={() => handleExpandir(curso.codigocurso)}
            onSeleccionarOferta={onSeleccionarOferta}
            getEmpleadosPropuestos={getEmpleadosPropuestos}
          />
        ))}
      </div>

      {/* Estado vacío */}
      {visibleCursos.length === 0 && (
        <div
          className="rounded-2xl border border-dashed
                        border-slate-300 bg-white py-14 text-center"
        >
          <GraduationCap size={36} className="mx-auto mb-3 text-slate-300" />

          <p className="font-semibold text-slate-700">
            No se encontraron cursos
          </p>

          <p className="mt-2 text-xs text-slate-400">
            Intenta modificar los filtros de búsqueda.
          </p>
        </div>
      )}

      {/* Paginación */}
      <footer
        className="flex items-center justify-between
                         rounded-xl border border-slate-200
                         bg-white p-3"
      >
        <button
          type="button"
          disabled={currentPage === 1}
          onClick={() => setPage(currentPage - 1)}
          className="flex items-center gap-1 rounded-lg
                     px-3 py-2 text-xs font-medium text-slate-600
                     hover:bg-slate-100 disabled:opacity-30"
        >
          <ChevronLeft size={16} />
          Anterior
        </button>

        <span className="text-xs font-semibold text-[#006B45]">
          {currentPage} de {totalPages}
        </span>

        <button
          type="button"
          disabled={currentPage === totalPages}
          onClick={() => setPage(currentPage + 1)}
          className="flex items-center gap-1 rounded-lg
                     px-3 py-2 text-xs font-medium text-slate-600
                     hover:bg-slate-100 disabled:opacity-30"
        >
          Siguiente
          <ChevronRight size={16} />
        </button>
      </footer>
    </section>
  );
};

export default AporteCatalogo;
