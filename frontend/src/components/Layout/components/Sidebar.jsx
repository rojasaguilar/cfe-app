import { useState } from "react";

import {
  GraduationCap,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from "lucide-react";

import {
  Link,
  useLocation,
} from "react-router-dom";

import { SidebarItem } from "./SidebarItem.jsx";

import {
  RolesLabels,
} from "../constants/navigation.constants.js";

import {
  esItemActivo,
} from "../utils/navigation.utils.js";

export const Sidebar = ({
  grupos = [],
  collapsed = false,
  onToggleCollapsed,
  onExpandSidebar,
  mobile = false,
  onCloseMobile,
  nombre,
  iniciales,
  rol,
}) => {
  const { pathname } = useLocation();

  const [openMenus, setOpenMenus] = useState({});

  const toggleMenu = (menuId, force) => {
    setOpenMenus((prev) => {
      const item = grupos
        .flatMap((grupo) => grupo.items)
        .find((registro) => registro.id === menuId);

      const activo = item
        ? esItemActivo(item, pathname)
        : false;

      const estadoActual = prev[menuId] ?? activo;

      return {
        ...prev,
        [menuId]: force ?? !estadoActual,
      };
    });
  };

  return (
    <aside
      className={`flex h-full shrink-0 flex-col border-r border-slate-200 bg-white transition-[width] duration-200 ${
        collapsed ? "w-20" : "w-64"
      }`}
    >
      <header
        className={`flex min-h-20 items-center gap-3 border-b border-slate-100 ${
          collapsed
            ? "justify-center px-3"
            : "px-5"
        }`}
      >
        <Link
          to="/home"
          onClick={onCloseMobile}
          aria-label="Ir a inicio"
          className="flex min-w-0 flex-1 items-center gap-3"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-800 text-white shadow-sm">
            <GraduationCap
              size={25}
              strokeWidth={1.7}
            />
          </div>

          {!collapsed && (
            <div className="min-w-0">
              <p className="text-base font-bold tracking-tight text-emerald-900">
                CFE
              </p>

              <p className="text-[10px] font-medium text-slate-500">
                Gestión de capacitación
              </p>
            </div>
          )}
        </Link>

        {mobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Cerrar menú"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        )}
      </header>

      {!mobile && (
        <div
          className={`flex px-3 pt-4 ${
            collapsed
              ? "justify-center"
              : "justify-end"
          }`}
        >
          <button
            type="button"
            onClick={onToggleCollapsed}
            title={
              collapsed
                ? "Expandir menú"
                : "Contraer menú"
            }
            aria-label={
              collapsed
                ? "Expandir menú"
                : "Contraer menú"
            }
            className="rounded-lg border border-slate-200 p-2 text-slate-500 transition-colors hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
          >
            {collapsed ? (
              <PanelLeftOpen size={18} />
            ) : (
              <PanelLeftClose size={18} />
            )}
          </button>
        </div>
      )}

      <nav
        aria-label="Navegación principal"
        className="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain px-3 py-5"
      >
        {grupos.map((grupo, index) => (
          <section
            key={grupo.id}
            className="space-y-1"
          >
            {!collapsed ? (
              <h2 className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {grupo.label}
              </h2>
            ) : (
              index > 0 && (
                <div className="mx-3 mb-3 border-t border-slate-200" />
              )
            )}

            {grupo.items.map((item) => {
              const activo = esItemActivo(
                item,
                pathname,
              );

              const expanded =
                activo ||
                (openMenus[item.id] ?? false);

              return (
                <SidebarItem
                  key={item.id}
                  item={item}
                  collapsed={collapsed}
                  expanded={expanded}
                  onToggle={toggleMenu}
                  onNavigate={onCloseMobile}
                  onExpandSidebar={onExpandSidebar}
                />
              );
            })}
          </section>
        ))}
      </nav>

      <footer
        className={`border-t border-slate-100 p-3 ${
          collapsed ? "flex justify-center" : ""
        }`}
      >
        <div
          title={
            collapsed
              ? `${nombre} · ${RolesLabels[rol] ?? rol}`
              : undefined
          }
          className={`flex items-center gap-3 rounded-xl bg-slate-50 ${
            collapsed ? "p-1.5" : "p-3"
          }`}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-sm font-bold text-emerald-800">
            {iniciales}
          </div>

          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-slate-800">
                {nombre}
              </p>

              <p className="mt-1 truncate text-[10px] text-slate-500">
                {RolesLabels[rol] ?? rol}
              </p>
            </div>
          )}
        </div>

        {!collapsed && (
          <p className="mt-3 text-center text-[10px] text-slate-400">
            Sistema de gestión de capacitación
          </p>
        )}
      </footer>
    </aside>
  );
};