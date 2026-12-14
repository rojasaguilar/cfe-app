import { LoaderCircle, ShieldAlert } from "lucide-react";

import { useAuth } from "../../../context/AuthContext.jsx";

import { AdminHomePage } from "./AdminHomePage.jsx";
import { JefeDepartamentoHomePage } from "./JefeDepartamentoHomePage.jsx";
import { EmpleadoHomePage } from "./EmpleadoHomePage.jsx";

const HomeLoading = () => (
  <div
    role="status"
    className="flex min-h-[60vh] flex-col items-center justify-center gap-3"
  >
    <LoaderCircle size={32} className="animate-spin text-emerald-700" />

    <p className="text-sm text-slate-500">Cargando página de inicio...</p>
  </div>
);

const HomeNoDisponible = () => (
  <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
    <div className="rounded-2xl bg-amber-50 p-4 text-amber-600">
      <ShieldAlert size={32} />
    </div>

    <h2 className="font-semibold text-slate-700">
      Página de inicio no disponible
    </h2>

    <p className="text-sm text-slate-500">
      No fue posible identificar el perfil del usuario.
    </p>
  </div>
);

export const HomePage = ({ planContent }) => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <HomeLoading />;
  }

  if (!user) {
    return <HomeNoDisponible />;
  }

  const rol = user.user.rol;

  const nombreCompleto =
    user.user.empleado?.nombres ?? user.user.nombres ?? user.user.nombre ?? "";

  const nombre = nombreCompleto
    .trim()
    .split(/\s+/)[0]
    .toLocaleLowerCase("es-MX");

  const nombreFormateado = nombre
    ? nombre.charAt(0).toLocaleUpperCase("es-MX") + nombre.slice(1)
    : "";

  const vistas = {
    administrador: AdminHomePage,
    "jefe-departamento": JefeDepartamentoHomePage,
    empleado: EmpleadoHomePage,
  };

  const Vista = vistas[rol];

  if (!Vista) {
    return <HomeNoDisponible />;
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-[1600px] p-4 sm:p-6 xl:p-8">
        <Vista nombre={nombreFormateado} planContent={planContent} />
      </div>
    </main>
  );
};
