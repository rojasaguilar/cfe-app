import { useEffect, useMemo, useState } from "react";

import { Outlet, useLocation } from "react-router-dom";

import { LoaderCircle, ShieldAlert } from "lucide-react";

import { useAuth } from "./../../context/AuthContext.jsx";

import { Sidebar } from "./components/Sidebar.jsx";
import { Topbar } from "./components/Topbar.jsx";

import { navItems, Roles } from "./constants/navigation.constants.js";

import { filtrarNavegacion } from "./utils/navigation.utils.js";

const STORAGE_KEY = "cfe-sidebar-collapsed";

const obtenerPreferenciaSidebar = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) === "true";
  } catch {
    return false;
  }
};

const obtenerNombreUsuario = (user) => {
  const nombres =
    user?.user?.empleado?.nombres ??
    user?.user?.nombres ??
    user?.user?.nombre ??
    "";

  const apellidos =
    user?.user?.empleado?.apellidos ?? user?.user?.apellidos ?? "";

  const nombreCompleto = [nombres, apellidos].filter(Boolean).join(" ").trim();

  if (!nombreCompleto) return "Usuario";

  return nombreCompleto
    .toLocaleLowerCase("es-MX")
    .split(/\s+/)
    .map(
      (palabra) =>
        palabra.charAt(0).toLocaleUpperCase("es-MX") + palabra.slice(1),
    )
    .join(" ");
};

const obtenerIniciales = (nombre) => {
  const palabras = nombre.trim().split(/\s+/).filter(Boolean);

  if (palabras.length === 0) return "U";

  if (palabras.length === 1) {
    return palabras[0].slice(0, 2).toUpperCase();
  }

  return (palabras[0][0] + palabras[palabras.length - 1][0]).toUpperCase();
};

const LayoutLoading = () => (
  <div
    role="status"
    className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50"
  >
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <LoaderCircle size={32} className="animate-spin text-emerald-700" />
    </div>

    <p className="text-sm font-medium text-slate-500">
      Cargando sistema de capacitación...
    </p>
  </div>
);

const LayoutNoDisponible = () => (
  <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-50 p-6 text-center">
    <div className="rounded-2xl bg-amber-50 p-4 text-amber-600">
      <ShieldAlert size={32} />
    </div>

    <h1 className="font-semibold text-slate-800">Sesión no disponible</h1>

    <p className="text-sm text-slate-500">
      No fue posible identificar el perfil del usuario.
    </p>
  </div>
);

export const Layout = ({ topbarActions }) => {
  const { user, isLoading } = useAuth();

  const { pathname } = useLocation();

  const [collapsed, setCollapsed] = useState(obtenerPreferenciaSidebar);

  const [mobileOpen, setMobileOpen] = useState(false);

  const rol = user?.user?.rol;

  const nombre = obtenerNombreUsuario(user);
  const iniciales = obtenerIniciales(nombre);

  const grupos = useMemo(() => filtrarNavegacion(navItems, rol), [rol]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, String(collapsed));
    } catch {
      return;
    }
  }, [collapsed]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };

    const mediaQuery = window.matchMedia("(min-width: 1024px)");

    const handleResize = (event) => {
      if (event.matches) {
        setMobileOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    mediaQuery.addEventListener("change", handleResize);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);

      mediaQuery.removeEventListener("change", handleResize);
    };
  }, [mobileOpen]);

  if (isLoading) {
    return <LayoutLoading />;
  }

  if (!user || !Object.values(Roles).includes(rol)) {
    return <LayoutNoDisponible />;
  }

  const sidebarProps = {
    grupos,
    nombre,
    iniciales,
    rol,
  };

  return (
    <div className="flex h-dvh overflow-hidden bg-slate-50 font-sans text-slate-800">
      <a
        href="#main-content"
        className="fixed left-4 top-4 z-[100] -translate-y-24 rounded-lg bg-emerald-800 px-4 py-3 text-sm font-medium text-white focus:translate-y-0"
      >
        Ir al contenido principal
      </a>

      <div className="hidden h-full shrink-0 lg:block">
        <Sidebar
          {...sidebarProps}
          collapsed={collapsed}
          onToggleCollapsed={() => setCollapsed((prev) => !prev)}
          onExpandSidebar={() => setCollapsed(false)}
        />
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Cerrar menú de navegación"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-slate-950/40 backdrop-blur-[2px]"
          />

          <div
            role="dialog"
            aria-label="Menú de navegación"
            className="relative h-full w-64 shadow-2xl"
          >
            <Sidebar
              {...sidebarProps}
              mobile
              collapsed={false}
              onCloseMobile={() => setMobileOpen(false)}
            />
          </div>
        </div>
      )}

      <div
        className="flex min-h-0 min-w-0 flex-1 flex-col"
        inert={mobileOpen ? true : undefined}
      >
        <Topbar
          grupos={grupos}
          nombre={nombre}
          iniciales={iniciales}
          rol={rol}
          onOpenMobile={() => setMobileOpen(true)}
          actions={topbarActions}
        />

        <main
          id="main-content"
          tabIndex={-1}
          className="relative min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain bg-slate-50 outline-none"
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
};
