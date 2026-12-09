import {
  ArrowLeft,
  ClipboardList,
  Building2,
  ChevronRight,
} from "lucide-react";

import { Link } from "react-router-dom";
import { AporteEstadoBadge } from "./../../MisAportaciones/AporteEstadoBadge";

export const AporteDetalleHeader = ({ departamento, estado, backPath }) => {
  return (
    <header className="space-y-5">
      {/* Navegación */}
      <nav
        aria-label="Ruta de navegación"
        className="flex flex-wrap items-center gap-2 text-sm"
      >
        <Link
          to={backPath}
          className="group inline-flex items-center gap-2 font-medium text-slate-500 transition-colors hover:text-emerald-700"
        >
          <ArrowLeft
            size={16}
            className="transition-transform group-hover:-translate-x-1"
          />
          Aportaciones
        </Link>

        <ChevronRight size={14} className="text-slate-300" />

        <span aria-current="page" className="font-medium text-slate-800">
          Detalle
        </span>
      </nav>

      {/* Encabezado principal */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-1 bg-emerald-700"
        />

        <div className="flex flex-col gap-5 p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-emerald-50 ring-1 ring-emerald-100 sm:h-16 sm:w-16">
              <ClipboardList
                size={30}
                strokeWidth={1.7}
                className="text-emerald-700"
              />
            </div>

            <div className="min-w-0">
              <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-emerald-700">
                Plan de capacitación
              </p>

              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Detalle de aportación
              </h1>

              <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                <Building2 size={16} className="shrink-0" />

                <span className="capitalize">
                  Departamento de {departamento?.nombre ?? "Sin especificar"}
                </span>
              </div>
            </div>
          </div>

          {/* Estado actual */}
          <div className="flex items-center gap-3 border-t border-slate-100 pt-4 lg:flex-col lg:items-end lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
            <span className="text-xs font-medium text-slate-500">
              Estado de la aportación
            </span>

            <AporteEstadoBadge estado={estado} />
          </div>
        </div>
      </div>
    </header>
  );
};
