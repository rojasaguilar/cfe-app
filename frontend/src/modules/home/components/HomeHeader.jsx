import {
  CalendarDays,
  ArrowRight,
  GraduationCap,
} from "lucide-react";

import { Link } from "react-router-dom";

export const HomeHeader = ({
  nombre,
  titulo = "Área de capacitación",
  descripcion,
  etiqueta,
  accion,
}) => {
  const fechaActual = new Date().toLocaleDateString(
    "es-MX",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    },
  );

  return (
    <header className="relative isolate overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-700 px-6 py-8 text-white shadow-sm sm:px-8 sm:py-10">
      <div className="pointer-events-none absolute -right-20 -top-28 -z-10 h-80 w-80 rounded-full border-[45px] border-white/5" />

      <div className="pointer-events-none absolute -bottom-40 right-40 -z-10 h-72 w-72 rounded-full bg-white/5" />

      <GraduationCap
        size={200}
        strokeWidth={0.7}
        className="pointer-events-none absolute -bottom-10 right-12 -z-10 hidden rotate-[-12deg] text-white/5 lg:block"
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-200">
          <GraduationCap size={19} />

          {titulo}
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs capitalize text-emerald-100">
          <CalendarDays size={15} />

          {fechaActual}
        </div>
      </div>

      <div className="mt-9 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          {etiqueta && (
            <span className="mb-3 inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-medium text-emerald-100">
              {etiqueta}
            </span>
          )}

          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Bienvenido{nombre ? `, ${nombre}` : ""}
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-relaxed text-emerald-100/80">
            {descripcion}
          </p>
        </div>

        {accion && (
          <Link
            to={accion.href}
            className="inline-flex shrink-0 items-center justify-center gap-3 self-start rounded-xl bg-white px-5 py-3 text-sm font-semibold text-emerald-800 shadow-sm transition-colors hover:bg-emerald-50 lg:self-auto"
          >
            {accion.label}

            <ArrowRight size={17} />
          </Link>
        )}
      </div>
    </header>
  );
};