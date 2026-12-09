import { useState, useMemo } from "react";

import {
  Search,
  SlidersHorizontal,
  X,
  BookOpen,
  SearchX,
  MapPin,
} from "lucide-react";

import { AporteOfertaCard } from "./AporteOfertaCard";
import { AporteOfertasPagination } from "./AporteOfertasPagination";

import { normalizeText } from "./../../../utils/aporteDetalle.utils.js";

const PAGE_SIZE = 10;

const INITIAL_FILTERS = {
  search: "",
  modalidad: "",
  ubicacion: "",
};

const selectStyles = `
  w-full rounded-xl border border-slate-200
  bg-white py-2.5 pl-10 pr-4
  text-sm text-slate-700
  outline-none transition-colors
  focus:border-emerald-500
  focus:ring-2 focus:ring-emerald-100
`;

const getUniqueOptions = (ofertas, key) => {
  return [...new Set(ofertas.map((oferta) => oferta[key]).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, "es"));
};

export const AporteOfertas = ({ ofertas = [] }) => {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [page, setPage] = useState(1);

  const modalidades = useMemo(
    () => getUniqueOptions(ofertas, "modalidad"),
    [ofertas],
  );

  const ubicaciones = useMemo(
    () => getUniqueOptions(ofertas, "ubicacion"),
    [ofertas],
  );

  const filteredOfertas = useMemo(() => {
    const search = normalizeText(filters.search);

    return ofertas.filter((oferta) => {
      const searchableText = normalizeText(
        [
          oferta.curso?.codigocurso,
          oferta.curso?.nombrecurso,
          oferta.ubicacion,
        ].join(" "),
      );

      const matchesSearch =
        !search || searchableText.includes(search);

      const matchesModalidad =
        !filters.modalidad ||
        oferta.modalidad === filters.modalidad;

      const matchesUbicacion =
        !filters.ubicacion ||
        oferta.ubicacion === filters.ubicacion;

      return (
        matchesSearch &&
        matchesModalidad &&
        matchesUbicacion
      );
    });
  }, [ofertas, filters]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredOfertas.length / PAGE_SIZE),
  );

  const currentPage = Math.min(page, totalPages);

  const paginatedOfertas = filteredOfertas.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const hasFilters = Object.values(filters).some(Boolean);

  const updateFilter = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }));

    setPage(1);
  };

  const clearFilters = () => {
    setFilters(INITIAL_FILTERS);
    setPage(1);
  };

  return (
    <section
      aria-labelledby="aporte-ofertas-title"
      className="space-y-5"
    >
      {/* Encabezado */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100">
            <BookOpen size={22} className="text-emerald-700" />
          </div>

          <div>
            <h2
              id="aporte-ofertas-title"
              className="text-xl font-bold text-slate-900"
            >
              Ofertas propuestas
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Consulta los cursos seleccionados y sus
              respectivos participantes.
            </p>
          </div>
        </div>

        <span className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-600">
          {ofertas.length}{" "}
          {ofertas.length === 1 ? "oferta" : "ofertas"}
        </span>
      </div>

      {ofertas.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <BookOpen size={34} className="mb-4 text-slate-400" />

          <h3 className="font-semibold text-slate-800">
            No hay ofertas propuestas
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            Esta aportación todavía no contiene cursos seleccionados.
          </p>
        </div>
      ) : (
        <>
          {/* Barra de búsqueda y filtros */}
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-5">
              {/* Búsqueda */}
              <div className="relative lg:col-span-3">
                <Search
                  size={19}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="search"
                  aria-label="Buscar ofertas"
                  placeholder="Buscar por código, curso o ubicación..."
                  value={filters.search}
                  onChange={(event) =>
                    updateFilter("search", event.target.value)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-4 text-sm text-slate-800 outline-none transition-colors placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              {/* Modalidad */}
              <div className="relative">
                <SlidersHorizontal
                  size={17}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <select
                  aria-label="Filtrar por modalidad"
                  value={filters.modalidad}
                  onChange={(event) =>
                    updateFilter("modalidad", event.target.value)
                  }
                  className={selectStyles}
                >
                  <option value="">Modalidades</option>

                  {modalidades.map((modalidad) => (
                    <option key={modalidad} value={modalidad}>
                      {modalidad}
                    </option>
                  ))}
                </select>
              </div>

              {/* Ubicación */}
              <div className="relative">
                <MapPin
                  size={17}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <select
                  aria-label="Filtrar por ubicación"
                  value={filters.ubicacion}
                  onChange={(event) =>
                    updateFilter("ubicacion", event.target.value)
                  }
                  className={selectStyles}
                >
                  <option value="">Ubicaciones</option>

                  {ubicaciones.map((ubicacion) => (
                    <option key={ubicacion} value={ubicacion}>
                      {ubicacion}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Resultados y limpieza */}
            <div className="flex min-h-6 flex-wrap items-center justify-between gap-3">
              <p
                aria-live="polite"
                className="text-xs text-slate-500"
              >
                <span className="font-semibold text-slate-700">
                  {filteredOfertas.length}
                </span>{" "}
                de {ofertas.length} ofertas
              </p>

              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-900"
                >
                  <X size={15} />
                  Limpiar filtros
                </button>
              )}
            </div>
          </div>

          {/* Resultados */}
          {filteredOfertas.length > 0 ? (
            <div className="space-y-4">
              {paginatedOfertas.map((oferta) => (
                <AporteOfertaCard
                  key={oferta.ofertaid}
                  oferta={oferta}
                />
              ))}

              {filteredOfertas.length > PAGE_SIZE && (
                <AporteOfertasPagination
                  page={currentPage}
                  pageSize={PAGE_SIZE}
                  totalItems={filteredOfertas.length}
                  onPageChange={setPage}
                />
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100">
                <SearchX size={27} className="text-slate-400" />
              </div>

              <h3 className="font-semibold text-slate-800">
                No se encontraron resultados
              </h3>

              <p className="mt-2 max-w-sm text-sm text-slate-500">
                Intenta modificar los términos de búsqueda o
                seleccionar otros filtros.
              </p>

              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                Limpiar filtros
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
};