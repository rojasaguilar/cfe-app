import { useState } from "react";

import {
  AlertTriangle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const PAGE_SIZE = 10;

export const RegistrosInvalidosCSV = ({
  registros = [],
}) => {
  const [expandido, setExpandido] = useState(false);
  const [pagina, setPagina] = useState(1);

  if (!registros.length) return null;

  const totalPaginas = Math.max(
    1,
    Math.ceil(registros.length / PAGE_SIZE),
  );

  const paginaActual = Math.min(pagina, totalPaginas);

  const inicio = (paginaActual - 1) * PAGE_SIZE;

  const registrosPaginados = registros.slice(
    inicio,
    inicio + PAGE_SIZE,
  );

  return (
    <section className="overflow-hidden rounded-2xl border border-amber-200 bg-white">
      <button
        type="button"
        aria-expanded={expandido}
        onClick={() => setExpandido((prev) => !prev)}
        className="flex w-full items-center gap-4 bg-amber-50 px-5 py-5 text-left transition hover:bg-amber-100/70"
      >
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
          <AlertTriangle size={22} />
        </div>

        <div className="flex-1">
          <h3 className="text-sm font-semibold text-amber-900">
            {registros.length} registros excluidos por errores
          </h3>

          <p className="mt-1 text-xs leading-relaxed text-amber-700">
            Estos registros no serán enviados al análisis.
            Puedes consultar el motivo de su exclusión.
          </p>
        </div>

        <ChevronDown
          size={20}
          className={`shrink-0 text-amber-700 transition-transform ${
            expandido ? "rotate-180" : ""
          }`}
        />
      </button>

      {expandido && (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead className="border-b border-amber-100 bg-amber-50/30">
                <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th scope="col" className="px-5 py-3">
                    Registro
                  </th>

                  <th scope="col" className="px-5 py-3">
                    RPE
                  </th>

                  <th scope="col" className="px-5 py-3">
                    Código
                  </th>

                  <th scope="col" className="px-5 py-3">
                    Motivo
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {registrosPaginados.map((registro) => (
                  <tr
                    key={registro.registro}
                    className="align-top text-sm"
                  >
                    <td className="px-5 py-4 font-medium tabular-nums text-slate-600">
                      #{registro.registro}
                    </td>

                    <td className="px-5 py-4 font-mono text-xs font-semibold text-slate-700">
                      {registro.rpe || "Sin RPE"}
                    </td>

                    <td className="px-5 py-4 font-mono text-xs font-semibold text-slate-700">
                      {registro.codigoCurso || "Sin código"}
                    </td>

                    <td className="px-5 py-4">
                      <div className="space-y-2">
                        {registro.errores.map(
                          (error, index) => (
                            <div
                              key={`${error}-${index}`}
                              className="flex items-start gap-2 text-xs text-amber-800"
                            >
                              <AlertTriangle
                                size={14}
                                className="mt-0.5 shrink-0"
                              />

                              {error}
                            </div>
                          ),
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4">
            <span className="text-xs text-slate-500">
              Mostrando {inicio + 1} –{" "}
              {Math.min(
                inicio + PAGE_SIZE,
                registros.length,
              )}{" "}
              de {registros.length} registros
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Página anterior de errores"
                disabled={paginaActual <= 1}
                onClick={() => setPagina(paginaActual - 1)}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
              >
                <ChevronLeft size={16} />
              </button>

              <span className="text-xs text-slate-600">
                {paginaActual} de {totalPaginas}
              </span>

              <button
                type="button"
                aria-label="Página siguiente de errores"
                disabled={paginaActual >= totalPaginas}
                onClick={() => setPagina(paginaActual + 1)}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </footer>
        </>
      )}
    </section>
  );
};