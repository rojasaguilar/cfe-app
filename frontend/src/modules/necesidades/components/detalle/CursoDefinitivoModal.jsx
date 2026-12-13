import { useEffect, useMemo, useState } from "react";

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";

import {
  GraduationCap,
  BookOpen,
  Search,
  CheckCircle2,
  X,
  ChevronLeft,
  ChevronRight,
  Loader2,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import { normalizeSearch } from "./../../utils/normalizeSearch.js";
import { getNombreCurso } from "./../../utils/necesidadDetalle.utils.js";

const PAGE_SIZE = 7;

export const CursoDefinitivoModal = ({
  cursosSugeridos = [],
  onClose,
  onSelect,
}) => {
  const [tab, setTab] = useState(
    cursosSugeridos.length > 0 ? "SUGERIDOS" : "CATALOGO",
  );

  const [catalogo, setCatalogo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [reload, setReload] = useState(0);

  const [seleccionado, setSeleccionado] = useState(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (tab !== "CATALOGO" || catalogo !== null) return;

    let active = true;

    const fetchCursos = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await getCursos();
        const data = response.data ?? response;

        if (!Array.isArray(data)) {
          throw new Error("Formato de catálogo inválido");
        }

        if (active) {
          setCatalogo(data.filter((curso) => curso.activo !== false));
        }
      } catch (error) {
        if (active) {
          setError(error.message || "No se pudo consultar el catálogo");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchCursos();

    return () => {
      active = false;
    };
  }, [tab, catalogo, reload]);

  const sugeridosIds = useMemo(
    () => new Set(cursosSugeridos.map((curso) => curso.cursoid)),
    [cursosSugeridos],
  );

  const cursosFiltrados = useMemo(() => {
    const source = tab === "SUGERIDOS" ? cursosSugeridos : (catalogo ?? []);

    const term = normalizeSearch(search);

    return source.filter((curso) =>
      normalizeSearch(
        `${curso.codigocurso ?? ""} ${getNombreCurso(curso)}`,
      ).includes(term),
    );
  }, [tab, catalogo, cursosSugeridos, search]);

  const totalPages = Math.max(1, Math.ceil(cursosFiltrados.length / PAGE_SIZE));

  const currentPage = Math.min(page, totalPages);

  const cursosVisibles = cursosFiltrados.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const handleTabChange = (value) => {
    setTab(value);
    setSearch("");
    setPage(1);
  };

  const isCatalogoLoading = tab === "CATALOGO" && loading;

  const isCatalogoError = tab === "CATALOGO" && Boolean(error);

  return (
    <Dialog
      open
      onClose={onClose}
      maxWidth="md"
      fullWidth
      aria-labelledby="curso-definitivo-title"
      slotProps={{
        paper: {
          sx: {
            borderRadius: "16px",
          },
        },
      }}
    >
      <DialogTitle>
        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
            <GraduationCap size={27} />
          </div>

          <div className="flex-1">
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
              Resolución de necesidad
            </p>

            <h2
              id="curso-definitivo-title"
              className="mt-1 text-xl font-bold text-slate-900"
            >
              Seleccionar curso definitivo
            </h2>

            <p className="mt-1 text-sm font-normal text-slate-500">
              Selecciona el curso que atenderá esta necesidad.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar selector"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
          >
            <X size={21} />
          </button>
        </div>
      </DialogTitle>

      <DialogContent dividers>
        <div className="space-y-5">
          <div className="flex gap-2 rounded-xl bg-slate-100 p-1.5">
            {[
              {
                id: "SUGERIDOS",
                label: `Sugeridos (${cursosSugeridos.length})`,
              },
              {
                id: "CATALOGO",
                label: "Catálogo completo",
              },
            ].map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-pressed={tab === id}
                onClick={() => handleTabChange(id)}
                className={`flex-1 rounded-lg px-3 py-3 text-sm font-semibold transition ${
                  tab === id
                    ? "bg-white text-emerald-700 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {seleccionado && (
            <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
              <CheckCircle2 size={22} className="shrink-0 text-emerald-600" />

              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-emerald-700">
                  Curso seleccionado
                </p>

                <p className="mt-1 text-sm font-semibold text-emerald-900">
                  {getNombreCurso(seleccionado)}
                </p>

                <p className="mt-1 text-xs text-emerald-700">
                  {seleccionado.codigocurso}
                </p>
              </div>

              <button
                type="button"
                aria-label="Quitar selección"
                onClick={() => setSeleccionado(null)}
                className="rounded-lg p-1 text-emerald-700 hover:bg-emerald-100"
              >
                <X size={17} />
              </button>
            </div>
          )}

          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-3 text-slate-400"
            />

            <input
              type="search"
              aria-label="Buscar curso definitivo"
              placeholder="Buscar por nombre o código de curso..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          {isCatalogoLoading ? (
            <div className="flex min-h-52 flex-col items-center justify-center gap-3">
              <Loader2 size={30} className="animate-spin text-emerald-700" />

              <p className="text-sm text-slate-500">
                Consultando catálogo de cursos...
              </p>
            </div>
          ) : isCatalogoError ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
              <AlertCircle size={25} className="mx-auto mb-3 text-red-600" />

              <p className="text-sm text-red-700">{error}</p>

              <button
                type="button"
                onClick={() => setReload((prev) => prev + 1)}
                className="mx-auto mt-4 flex items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-700"
              >
                <RefreshCw size={16} />
                Reintentar
              </button>
            </div>
          ) : (
            <>
              <p className="text-xs text-slate-500">
                {cursosFiltrados.length} cursos encontrados
              </p>

              <div
                role="radiogroup"
                aria-label="Curso definitivo"
                className="space-y-2"
              >
                {cursosVisibles.map((curso) => {
                  const checked = seleccionado?.cursoid === curso.cursoid;

                  return (
                    <label
                      key={curso.cursoid}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                        checked
                          ? "border-emerald-400 bg-emerald-50 ring-1 ring-emerald-200"
                          : "border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="curso-definitivo"
                        checked={checked}
                        onChange={() => setSeleccionado(curso)}
                        className="h-4 w-4 shrink-0 accent-[#006B45]"
                      />

                      <div className="rounded-lg bg-slate-100 p-2.5 text-slate-500">
                        <BookOpen size={20} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold text-slate-500">
                            {curso.codigocurso}
                          </span>

                          {sugeridosIds.has(curso.cursoid) && (
                            <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                              Sugerido
                            </span>
                          )}
                        </div>

                        <p className="mt-1 text-sm font-semibold text-slate-800">
                          {getNombreCurso(curso)}
                        </p>
                      </div>

                      {checked && (
                        <CheckCircle2
                          size={20}
                          className="shrink-0 text-emerald-600"
                        />
                      )}
                    </label>
                  );
                })}

                {cursosVisibles.length === 0 && (
                  <div className="rounded-xl border border-dashed border-slate-200 p-10 text-center">
                    <BookOpen
                      size={30}
                      className="mx-auto mb-3 text-slate-300"
                    />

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
                    className="rounded-lg border border-slate-200 p-2 disabled:opacity-30"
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
                    className="rounded-lg border border-slate-200 p-2 disabled:opacity-30"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </DialogContent>

      <DialogActions sx={{ padding: "16px 24px" }}>
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50"
        >
          Cancelar
        </button>

        <button
          type="button"
          disabled={!seleccionado}
          onClick={() => onSelect(seleccionado)}
          className="flex items-center gap-2 rounded-xl bg-[#006B45] px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <CheckCircle2 size={18} />
          Continuar con aprobación
        </button>
      </DialogActions>
    </Dialog>
  );
};
