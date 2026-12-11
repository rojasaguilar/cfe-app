import { useParams } from "react-router-dom";
import { ClipboardList, AlertCircle, RefreshCw } from "lucide-react";

import { useMisAportaciones } from "./../hooks/UseMisAportaciones.js";

import { AporteResumenCard } from "./../components/MisAportaciones/AporteResumeCard";
import { AporteEmptyState } from "./../components/MisAportaciones/AporteEmptyState";
import { MisAportacionesSkeleton } from "./../components/MisAportaciones/MisAportacionesSkeleton";

export const MisAportacionesPage = () => {
  const { planId } = useParams();

  const { aporte, loading, error, refetch } = useMisAportaciones(planId);

  const createPath = `/planes-capacitacion/${planId}/crear-aporte`;

  return (
    <main className="min-h-full bg-slate-50/70">
      <div className="mx-auto max-w-6xl space-y-7 p-4 sm:p-6 lg:p-8">
        {/* Encabezado */}
        <header className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100">
            <ClipboardList size={25} className="text-emerald-700" />
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Mi aportación
            </h1>

            <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
              Gestiona y consulta la aportación de tu departamento al plan de
              capacitación.
            </p>
          </div>
        </header>

        {/* Cargando */}
        {loading && <MisAportacionesSkeleton />}

        {/* Error */}
        {!loading && error && (
          <section
            role="alert"
            className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm"
          >
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
              <AlertCircle size={28} className="text-red-600" />
            </div>

            <h2 className="text-lg font-semibold text-slate-800">
              No se pudo consultar tu aportación
            </h2>

            <p className="mt-2 max-w-md text-sm text-slate-500">{error}</p>

            <button
              type="button"
              onClick={refetch}
              className="mt-6 inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <RefreshCw size={16} />
              Reintentar
            </button>
          </section>
        )}

        {/* No existe aportación */}
        {!loading && !error && !aporte && (
          <AporteEmptyState createPath={createPath} />
        )}

        {/* Existe aportación */}
        {!loading && !error && aporte && <AporteResumenCard aporte={aporte} />}
      </div>
    </main>
  );
};
