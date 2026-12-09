import { UserCircle, ChevronDown } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { LoggedUser } from "./LoggedUser";

export const Header = () => {
  //   const { user } = useAuth();

  return (
    <header className="h-16 shrink-0 bg-white border-b border-slate-200 shadow-sm flex items-center justify-between px-6 z-20">
      <div className="flex flex-col">
        <h1 className="text-sm font-semibold text-slate-800">
          Sistema de Capacitación
        </h1>

        {/* <span className="text-xs text-slate-400">
          Departamento de Administración
        </span> */}
      </div>

      {/* <div className="flex items-center gap-4"> */}

      {/* Aquí puedes incluir tu nuevo componente */}

      <LoggedUser />

      {/* <div className="h-8 w-px bg-slate-200" />

        <button className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-slate-50 transition-colors">
          <UserCircle
            size={32}
            strokeWidth={1.5}
            className="text-slate-500"
          />

          <div className="text-left">
            <p className="text-sm font-medium text-slate-700">
              {user?.nombres} {user?.apellidos}
            </p>

            <p className="text-[11px] text-slate-500 capitalize">
              {user?.rol?.replaceAll("-", " ")}
            </p>
          </div>

          <ChevronDown size={16} className="text-slate-400" />
        </button>

      </div> */}
    </header>
  );
};
