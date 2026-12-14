import {
  ClipboardList,
  ChevronRight,
  Home,
} from "lucide-react";

import { Link } from "react-router-dom";

export const InscripcionHeader = () => {
  return (
    <header className="space-y-5">
      <nav
        aria-label="Ruta de navegación"
        className="flex flex-wrap items-center gap-2 text-xs text-slate-500"
      >
        <Link
          to="/"
          className="flex items-center gap-1.5 transition hover:text-emerald-700"
        >
          <Home size={14} />
          Inicio
        </Link>

        <ChevronRight size={13} />

        <span>Capacitación</span>

        <ChevronRight size={13} />

        <span className="font-medium text-slate-800">
          Inscripciones
        </span>
      </nav>

      <div className="flex items-start gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-emerald-100 bg-emerald-50 text-emerald-700">
          <ClipboardList size={28} strokeWidth={1.8} />
        </div>

        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Inscripciones por plan de capacitación
          </h1>

          <p className="mt-2 text-sm leading-relaxed text-slate-500">
            Importa, verifica y registra los participantes de
            los cursos programados en el plan de capacitación.
          </p>
        </div>
      </div>
    </header>
  );
};