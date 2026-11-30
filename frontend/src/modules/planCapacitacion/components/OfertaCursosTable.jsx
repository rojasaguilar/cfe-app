import { useMemo, useState } from "react";
import { normalizeSearch } from "../../../utils/ofertaExcel.utils.js";

const PAGE_SIZE = 15;

export const OfertaCursosTable = ({
  cursos,
  cenacs,
  onViewCurso,
}) => {
  const [search, setSearch] = useState("");
  const [cenac, setCenac] = useState("TODOS");
  const [page, setPage] = useState(1);

  const filteredCursos = useMemo(() => {
    const term = normalizeSearch(search);

    return cursos.filter((curso) => {
      const matchSearch = normalizeSearch(
        `${curso.codigocurso} ${curso.nombrecurso}`,
      ).includes(term);

      const matchCenac =
        cenac === "TODOS" ||
        curso.ofertas.some((oferta) => oferta.cenac === cenac);

      return matchSearch && matchCenac;
    });
  }, [cursos, search, cenac]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCursos.length / PAGE_SIZE),
  );

  const currentPage = Math.min(page, totalPages);

  const visibleCursos = filteredCursos.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

      {/* Encabezado */}
      <header className="border-b border-slate-200 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#006B45]">
              Concentrado anual
            </p>

            <h2 className="mt-1 text-lg font-semibold text-slate-800">
              Cursos ofertados
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Cursos agrupados por clave de capacitación.
            </p>
          </div>

          <span className="rounded-lg bg-emerald-50 px-4 py-2 text-sm font-semibold text-[#006B45]">
            {filteredCursos.length} cursos
          </span>
        </div>

        {/* Filtros */}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <input
            type="search"
            aria-label="Buscar curso"
            placeholder="Buscar por clave o nombre del curso..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-[#006B45] focus:ring-2 focus:ring-emerald-100"
          />

          <select
            aria-label="Filtrar por CENAC"
            value={cenac}
            onChange={(e) => {
              setCenac(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-[#006B45]"
          >
            <option value="TODOS">Todos los CENAC</option>

            {cenacs.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
      </header>

      {/* Tabla */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">

          <thead className="border-b border-slate-200 bg-[#F0F7F4]">
            <tr className="text-xs font-semibold uppercase tracking-wide text-[#006B45]">
              <th className="px-5 py-4">Clave</th>
              <th className="px-5 py-4">Curso</th>
              <th className="px-5 py-4">CENAC</th>
              <th className="px-5 py-4 text-center">Ofertas</th>
              <th className="px-5 py-4 text-right">Programación</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {visibleCursos.map((curso) => {
              const cursoCenacs = [
                ...new Set(
                  curso.ofertas.map((oferta) => oferta.cenac),
                ),
              ];

              return (
                <tr
                  key={curso.codigocurso}
                  className="transition hover:bg-emerald-50/30"
                >
                  <td className="whitespace-nowrap px-5 py-4">
                    <span className="rounded-md bg-emerald-50 px-2.5 py-1.5 font-mono text-xs font-bold text-[#006B45]">
                      {curso.codigocurso}
                    </span>
                  </td>

                  <td className="min-w-[250px] max-w-lg px-5 py-4">
                    <p className="text-xs font-semibold leading-relaxed text-slate-700">
                      {curso.nombrecurso}
                    </p>
                  </td>

                  <td className="min-w-[180px] px-5 py-4">
                    <div className="flex flex-wrap gap-1.5">
                      {cursoCenacs.map((item) => (
                        <span
                          key={item}
                          className="whitespace-nowrap rounded border border-emerald-100 bg-white px-2 py-1 text-[10px] font-semibold text-[#006B45]"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </td>

                  <td className="px-5 py-4 text-center">
                    <span className="inline-flex min-w-8 items-center justify-center rounded-full bg-slate-100 px-2 py-1 text-xs font-bold text-slate-700">
                      {curso.ofertas.length}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => onViewCurso(curso)}
                      className="rounded-lg border border-emerald-200 px-3 py-2 text-xs font-semibold text-[#006B45] transition hover:bg-[#006B45] hover:text-white"
                    >
                      Ver fechas →
                    </button>
                  </td>
                </tr>
              );
            })}

            {visibleCursos.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-6 py-16 text-center"
                >
                  <p className="font-semibold text-slate-700">
                    No se encontraron cursos
                  </p>

                  <p className="mt-2 text-xs text-slate-500">
                    Modifica los filtros o el término de búsqueda.
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setCenac("TODOS");
                      setPage(1);
                    }}
                    className="mt-4 text-sm font-semibold text-[#006B45]"
                  >
                    Limpiar filtros
                  </button>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Paginación */}
      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 bg-slate-50 px-5 py-4">
        <p className="text-xs text-slate-500">
          Mostrando{" "}
          {filteredCursos.length === 0
            ? 0
            : (currentPage - 1) * PAGE_SIZE + 1}
          {" – "}
          {Math.min(
            currentPage * PAGE_SIZE,
            filteredCursos.length,
          )}
          {" de "}
          {filteredCursos.length} cursos
        </p>

        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={() => setPage(currentPage - 1)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40"
          >
            Anterior
          </button>

          <span className="text-xs font-semibold text-[#006B45]">
            {currentPage} / {totalPages}
          </span>

          <button
            type="button"
            disabled={currentPage === totalPages}
            onClick={() => setPage(currentPage + 1)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40"
          >
            Siguiente
          </button>
        </div>
      </footer>
    </section>
  );
};