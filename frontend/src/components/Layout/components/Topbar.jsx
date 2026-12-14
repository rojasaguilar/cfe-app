import {
  Menu,
  CalendarDays,
  ChevronRight,
  Home,
} from "lucide-react";

import {
  Link,
  useLocation,
} from "react-router-dom";

import {
  RolesLabels,
} from "../constants/navigation.constants.js";

import {
  esRutaActiva,
} from "../utils/navigation.utils.js";

const obtenerUbicacion = (grupos, pathname) => {
  const candidatos = [];

  for (const grupo of grupos) {
    for (const item of grupo.items) {
      if (item.subItems) {
        for (const subItem of item.subItems) {
          if (
            esRutaActiva(
              pathname,
              subItem.href,
              subItem.end,
            )
          ) {
            candidatos.push({
              href: subItem.href,
              label: subItem.label,
              parent: item.label,
            });
          }
        }
      } else if (
        esRutaActiva(
          pathname,
          item.href,
          item.end,
        )
      ) {
        candidatos.push({
          href: item.href,
          label: item.label,
          parent: null,
        });
      }
    }
  }

  return candidatos.sort(
    (a, b) => b.href.length - a.href.length,
  )[0];
};

export const Topbar = ({
  grupos = [],
  nombre,
  iniciales,
  rol,
  onOpenMobile,
  actions,
}) => {
  const { pathname } = useLocation();

  const ubicacion = obtenerUbicacion(
    grupos,
    pathname,
  );

  const fecha = new Date().toLocaleDateString(
    "es-MX",
    {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    },
  );

  return (
    <header className="relative z-20 flex min-h-16 shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          aria-label="Abrir menú de navegación"
          className="rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 lg:hidden"
        >
          <Menu size={22} />
        </button>

        <nav
          aria-label="Ubicación actual"
          className="flex min-w-0 items-center gap-2 text-xs"
        >
          {/* <Link
            to="/home"
            aria-label="Inicio"
            className="shrink-0 text-slate-400 hover:text-emerald-700"
          >
            <Home size={16} />
          </Link> */}

          {ubicacion?.parent && (
            <>
              <ChevronRight
                size={13}
                className="hidden shrink-0 text-slate-300 sm:block"
              />

              <span className="hidden text-slate-500 sm:block">
                {ubicacion.parent}
              </span>
            </>
          )}

          <ChevronRight
            size={13}
            className="shrink-0 text-slate-300"
          />

          <span
            aria-current="page"
            className="truncate font-semibold text-slate-800"
          >
            {ubicacion?.label ?? "Gestión de capacitación"}
          </span>
        </nav>
      </div>

      <div className="flex shrink-0 items-center gap-3 sm:gap-5">
        <div className="hidden items-center gap-2 text-xs capitalize text-slate-500 xl:flex">
          <CalendarDays size={16} />

          {fecha}
        </div>

        {actions && (
          <div className="flex items-center gap-2">
            {actions}
          </div>
        )}

        <div className="hidden h-8 border-l border-slate-200 sm:block" />

        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-xs font-bold text-emerald-800">
            {iniciales}
          </div>

          <div className="hidden max-w-[180px] sm:block">
            <p className="truncate text-xs font-semibold text-slate-800">
              {nombre}
            </p>

            <p className="mt-0.5 truncate text-[10px] text-slate-500">
              {RolesLabels[rol] ?? rol}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
};