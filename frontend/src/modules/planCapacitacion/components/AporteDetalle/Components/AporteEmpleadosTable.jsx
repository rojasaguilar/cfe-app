import { Users, UserRound } from "lucide-react";

const getIniciales = (empleado) => {
  return [empleado.nombres, empleado.apellidos]
    .filter(Boolean)
    .map((value) => value.trim().charAt(0))
    .join("")
    .toUpperCase();
};

const EmpleadoAvatar = ({ empleado }) => {
  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-emerald-100 text-sm font-semibold text-emerald-800">
      {empleado.fotourl ? (
        <img
          src={empleado.fotourl}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover"
        />
      ) : (
        getIniciales(empleado) || <UserRound size={18} />
      )}
    </div>
  );
};

const EmpleadoRow = ({ empleado }) => {
  return (
    <tr className="border-b border-slate-100 transition-colors last:border-b-0 hover:bg-slate-50">
      <td className="px-5 py-4">
        <div className="flex items-center gap-3">
          <EmpleadoAvatar empleado={empleado} />

          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-800">
              {empleado.nombres} {empleado.apellidos}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              {empleado.activo === true
                ? "Empleado activo"
                : empleado.activo === false
                  ? "Empleado inactivo"
                  : "Estado no disponible"}
            </p>
          </div>
        </div>
      </td>

      <td className="whitespace-nowrap px-5 py-4 text-sm font-medium text-slate-700">
        {empleado.rpe || "—"}
      </td>

      <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">
        {empleado.rtt || "—"}
      </td>

      <td className="px-5 py-4 text-sm text-slate-700">
        {empleado.puesto?.nombrepuesto || "Sin puesto asignado"}
      </td>

      <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">
        {empleado.plaza?.noplaza || "—"}
      </td>
    </tr>
  );
};

const COLUMNAS = [
  "Empleado",
  "RPE",
  "RTT",
  "Puesto",
  "Plaza",
];

export const AporteEmpleadosTable = ({ empleados = [] }) => {
  if (empleados.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-300 px-4 py-8 text-center">
        <Users size={28} className="mb-3 text-slate-400" />

        <p className="text-sm font-medium text-slate-600">
          No hay empleados propuestos
        </p>

        <p className="mt-1 text-xs text-slate-400">
          Esta oferta no contiene participantes registrados.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px] text-left">
          <caption className="sr-only">
            Empleados propuestos para la oferta de capacitación
          </caption>

          <thead className="border-b border-slate-200 bg-slate-50">
            <tr>
              {COLUMNAS.map((columna) => (
                <th
                  key={columna}
                  scope="col"
                  className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500"
                >
                  {columna}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {empleados.map((empleado) => (
              <EmpleadoRow
                key={empleado.empleadoid}
                empleado={empleado}
              />
            ))}
          </tbody>
        </table>
      </div>

      <div className="border-t border-slate-200 bg-slate-50 px-5 py-3">
        <p className="text-xs font-medium text-slate-500">
          Total de empleados propuestos:{" "}
          <span className="font-semibold text-slate-800">
            {empleados.length}
          </span>
        </p>
      </div>
    </div>
  );
};