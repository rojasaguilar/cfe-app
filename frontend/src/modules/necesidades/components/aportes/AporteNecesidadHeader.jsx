import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  Users,
  UserPlus,
  Pencil,
} from "lucide-react";

export const AporteNecesidadHeader = ({
  necesidad,
  mode,
}) => {
  const isEdit = mode === "edit";

  return (
    <header className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="absolute inset-y-0 left-0 w-1.5 bg-[#006B45]" />

      <div className="p-6 sm:p-8">
        <Link
          to={`/necesidades/${necesidad.necesidadid}`}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-[#006B45]"
        >
          <ArrowLeft size={17} />
          Volver a la necesidad
        </Link>

        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <div className="w-fit rounded-2xl bg-emerald-50 p-4 text-[#006B45]">
            {isEdit ? (
              <Pencil size={30} />
            ) : (
              <UserPlus size={30} />
            )}
          </div>

          <div className="flex-1">
            <span className="text-xs font-bold uppercase tracking-widest text-[#006B45]">
              Participación departamental
            </span>

            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {isEdit
                ? "Editar mi aportación"
                : "Aportar a una necesidad"}
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Selecciona los empleados de tu departamento que
              requieren esta capacitación.
            </p>
          </div>

          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Aportaciones abiertas
          </span>
        </div>

        <div className="mt-7 rounded-xl border border-slate-200 bg-slate-50 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Necesidad de capacitación
          </p>

          <h2 className="mt-2 text-xl font-bold text-slate-800">
            {necesidad.tema}
          </h2>

          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-600">
            <div className="flex items-center gap-2">
              <Building2 size={17} />

              <span>
                Departamento de origen:{" "}
                <strong>
                  {necesidad.departamentoid?.nombre}
                </strong>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Users size={17} />

              <span>
                {necesidad.resumen?.totalempleados ?? 0} empleados
                propuestos en total
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};