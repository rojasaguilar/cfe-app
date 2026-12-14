import { ChevronDown } from "lucide-react";

import {
  NavLink,
  useLocation,
} from "react-router-dom";

import {
  esItemActivo,
} from "../utils/navigation.utils.js";

const baseClassName =
  "relative flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500";

const obtenerEstilos = (activo) =>
  activo
    ? "bg-emerald-50 text-emerald-800"
    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900";

export const SidebarItem = ({
  item,
  collapsed = false,
  expanded = false,
  onToggle,
  onNavigate,
  onExpandSidebar,
}) => {
  const { pathname } = useLocation();

  const Icon = item.icon;
  const activo = esItemActivo(item, pathname);

  const tieneSubItems = Boolean(
    item.subItems?.length,
  );

  const handleToggle = () => {
    if (collapsed) {
      onExpandSidebar();
      onToggle(item.id, true);
      return;
    }

    onToggle(item.id);
  };

  if (!tieneSubItems) {
    return (
      <NavLink
        to={item.href}
        end={item.end}
        onClick={onNavigate}
        title={collapsed ? item.label : undefined}
        aria-label={item.label}
        className={({ isActive }) =>
          `${baseClassName} ${obtenerEstilos(isActive)} ${
            collapsed ? "justify-center" : ""
          }`
        }
      >
        {({ isActive }) => (
          <>
            {isActive && (
              <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-emerald-600" />
            )}

            <Icon
              size={20}
              strokeWidth={1.8}
              className="shrink-0"
            />

            {!collapsed && (
              <span className="min-w-0 flex-1 leading-snug">
                {item.label}
              </span>
            )}
          </>
        )}
      </NavLink>
    );
  }

  return (
    <div className="space-y-1">
      <button
        type="button"
        onClick={handleToggle}
        title={collapsed ? item.label : undefined}
        aria-label={item.label}
        aria-expanded={!collapsed && expanded}
        aria-controls={`submenu-${item.id}`}
        className={`${baseClassName} ${obtenerEstilos(activo)} ${
          collapsed ? "justify-center" : ""
        }`}
      >
        {activo && (
          <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-emerald-600" />
        )}

        <Icon
          size={20}
          strokeWidth={1.8}
          className="shrink-0"
        />

        {!collapsed && (
          <>
            <span className="min-w-0 flex-1 leading-snug">
              {item.label}
            </span>

            <ChevronDown
              size={15}
              className={`shrink-0 transition-transform duration-200 ${
                expanded ? "rotate-180" : ""
              }`}
            />
          </>
        )}
      </button>

      <div
        id={`submenu-${item.id}`}
        hidden={collapsed || !expanded}
      >
        <div className="ml-[22px] space-y-1 border-l border-slate-200 pl-3">
          {item.subItems.map((subItem) => {
            const SubIcon = subItem.icon;

            return (
              <NavLink
                key={subItem.id}
                to={subItem.href}
                end={subItem.end}
                onClick={onNavigate}
                className={({ isActive }) =>
                  `flex min-h-10 items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                    isActive
                      ? "bg-emerald-50 font-semibold text-emerald-800"
                      : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                  }`
                }
              >
                {SubIcon && (
                  <SubIcon
                    size={16}
                    strokeWidth={1.8}
                    className="shrink-0"
                  />
                )}

                <span className="leading-relaxed">
                  {subItem.label}
                </span>
              </NavLink>
            );
          })}
        </div>
      </div>
    </div>
  );
};