import {
  UsersRound,
  ShieldCheck,
  Clock3,
  ClipboardList,
  ShieldAlert,
} from "lucide-react";

import {
  formatearNumero,
} from "../../utils/formatearMetricas.js";

const TarjetaEstado = ({
  label,
  value,
  icon: Icon,
  color,
  seleccionado,
  onClick,
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={seleccionado}
    className={`group rounded-xl border p-4 text-left transition-all ${
      seleccionado
        ? "border-emerald-500 bg-emerald-50 ring-2 ring-emerald-500/10"
        : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm"
    }`}
  >
    <div className="flex items-center justify-between gap-3">
      <div className={`rounded-xl p-2.5 ${color}`}>
        <Icon size={20} strokeWidth={1.8} />
      </div>

      {seleccionado && (
        <span className="h-2 w-2 rounded-full bg-emerald-500" />
      )}
    </div>

    <p className="mt-4 text-3xl font-bold tracking-tight tabular-nums text-slate-800">
      {formatearNumero(value)}
    </p>

    <p className="mt-1 text-xs font-medium text-slate-500">
      {label}
    </p>
  </button>
);

export const ResumenCreditosEmpleados = ({
  empleados = [],
  estadoSeleccionado,
  onSeleccionarEstado,
}) => {
  const conteo = empleados.reduce(
    (resultado, empleado) => {
      if (empleado.estadoBateria in resultado) {
        resultado[empleado.estadoBateria]++;
      }

      return resultado;
    },
    {
      COMPLETA: 0,
      INCOMPLETA: 0,
      BATERIA_VACIA: 0,
      SIN_BATERIA: 0,
    },
  );

  const indicadores = [
    {
      estado: "",
      label: "Trabajadores",
      value: empleados.length,
      icon: UsersRound,
      color: "bg-slate-100 text-slate-600",
    },
    {
      estado: "COMPLETA",
      label: "Baterías completas",
      value: conteo.COMPLETA,
      icon: ShieldCheck,
      color: "bg-emerald-50 text-emerald-700",
    },
    {
      estado: "INCOMPLETA",
      label: "Baterías incompletas",
      value: conteo.INCOMPLETA,
      icon: Clock3,
      color: "bg-amber-50 text-amber-600",
    },
    {
      estado: "BATERIA_VACIA",
      label: "Baterías vacías",
      value: conteo.BATERIA_VACIA,
      icon: ClipboardList,
      color: "bg-blue-50 text-blue-600",
    },
    {
      estado: "SIN_BATERIA",
      label: "Sin batería",
      value: conteo.SIN_BATERIA,
      icon: ShieldAlert,
      color: "bg-red-50 text-red-600",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
      {indicadores.map((indicador) => (
        <TarjetaEstado
          key={indicador.estado}
          {...indicador}
          seleccionado={
            estadoSeleccionado === indicador.estado
          }
          onClick={() =>
            onSeleccionarEstado(indicador.estado)
          }
        />
      ))}
    </div>
  );
};