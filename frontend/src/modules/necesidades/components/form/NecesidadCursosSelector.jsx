import { useState, useMemo } from "react";
import {
  BookOpen,
  Search,
  Plus,
  Check,
  X,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { normalizeSearch } from "./../../utils/normalizeSearch.js";

const PAGE_SIZE = 8;

export const NecesidadCursosSelector = ({
  cursos = [],
  seleccion,
  toggleCurso,
  error,
}) => {
  const [expanded, setExpanded] = useState(seleccion.size > 0);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const cursosSeleccionados = useMemo(
    () => cursos.filter((curso) => seleccion.has(curso.cursoid)),
    [cursos, seleccion],
  );

  const cursosFiltrados = useMemo(() => {
    const term = normalizeSearch(search);

    return cursos.filter((curso) =>
      normalizeSearch(
        `${curso.codigocurso ?? ""} ${curso.nombrecurso ?? curso.nombre ?? ""}`,
      ).includes(term),
    );
  }, [cursos, search]);

  const totalPages = Math.max(1, Math.ceil(cursosFiltrados.length / PAGE_SIZE));

  const currentPage = Math.min(page, totalPages);

  const cursosPaginados = cursosFiltrados.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  return (
    <section
      className={`overflow-hidden rounded-2xl border bg-white shadow-sm ${
        error ? "border-red-300" : "border-slate-200"
      }`}
    >
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full items-center gap-3 p-5 text-left transition hover:bg-slate-50 sm:p-6"
      >
        <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
          <BookOpen size={22} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-semibold text-slate-900">Cursos sugeridos</h2>

            <span className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-semibold uppercase text-slate-500">
              Opcional
            </span>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Sugiere cursos existentes relacionados con la necesidad.
          </p>
        </div>

        <span className="rounded-lg bg-blue-50 px-3 py-1.5 text-sm font-semibold text-blue-700">
          {seleccion.size}
        </span>

        <ChevronDown
          size={18}
          className={`shrink-0 text-slate-400 transition-transform ${
            expanded ? "rotate-180" : ""
          }`}
        />
      </button>

      {expanded && (
        <div className="space-y-4 border-t border-slate-100 p-5 sm:p-6">
          {cursosSeleccionados.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Cursos seleccionados
              </p>

              {cursosSeleccionados.map((curso) => (
                <div
                  key={curso.cursoid}
                  className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3"
                >
                  <Check size={18} className="shrink-0 text-emerald-700" />

                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-emerald-700">
                      {curso.codigocurso}
                    </p>

                    <p className="text-sm font-medium text-slate-800">
                      {curso.nombrecurso ?? curso.nombre}
                    </p>
                  </div>

                  <button
                    type="button"
                    aria-label={`Eliminar ${curso.nombrecurso ?? curso.nombre}`}
                    onClick={() => toggleCurso(curso.cursoid)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-red-100 hover:text-red-600"
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-3 text-slate-400"
            />

            <input
              type="search"
              aria-label="Buscar cursos"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Buscar por nombre o código de curso..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <p className="text-xs text-slate-500">
            {cursosFiltrados.length} cursos encontrados
          </p>

          <div className="space-y-2">
            {cursosPaginados.map((curso) => {
              const selected = seleccion.has(curso.cursoid);

              return (
                <button
                  key={curso.cursoid}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleCurso(curso.cursoid)}
                  className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${
                    selected
                      ? "border-emerald-300 bg-emerald-50"
                      : "border-slate-200 hover:border-emerald-300 hover:bg-slate-50"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <span className="text-xs font-semibold text-slate-500">
                      {curso.codigocurso}
                    </span>

                    <p className="mt-1 text-sm font-medium text-slate-800">
                      {curso.nombrecurso ?? curso.nombre}
                    </p>
                  </div>

                  <div
                    className={`rounded-lg p-2 ${
                      selected
                        ? "bg-[#006B45] text-white"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {selected ? <Check size={16} /> : <Plus size={16} />}
                  </div>
                </button>
              );
            })}

            {cursosPaginados.length === 0 && (
              <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center">
                <BookOpen size={28} className="mx-auto mb-3 text-slate-300" />

                <p className="text-sm text-slate-500">
                  No se encontraron cursos.
                </p>
              </div>
            )}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-100 pt-4">
              <button
                type="button"
                aria-label="Página anterior"
                disabled={currentPage === 1}
                onClick={() => setPage(currentPage - 1)}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
              >
                <ChevronLeft size={18} />
              </button>

              <span className="text-xs font-medium text-slate-500">
                Página {currentPage} de {totalPages}
              </span>

              <button
                type="button"
                aria-label="Página siguiente"
                disabled={currentPage === totalPages}
                onClick={() => setPage(currentPage + 1)}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          )}

          <div className="rounded-lg bg-blue-50 p-3 text-xs leading-relaxed text-blue-700">
            No es obligatorio seleccionar un curso. El área de Capacitación
            podrá asignar posteriormente el curso más adecuado para atender esta
            necesidad.
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="px-6 pb-4 text-sm text-red-600">
          {error}
        </p>
      )}
    </section>
  );
};
