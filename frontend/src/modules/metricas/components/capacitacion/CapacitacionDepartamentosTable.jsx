import { useMemo, useState } from "react";

import {
  Building2,
  ArrowDownUp,
  ChevronUp,
  ChevronDown,
} from "lucide-react";

import { ChartCard } from "../shared/ChartCard.jsx";
import { EmptyChart } from "../shared/EmptyChart.jsx";
import { MetricProgress } from "../shared/MetricProgress.jsx";

import {
  formatearNumero,
  formatearHoras,
  formatearDAC,
} from "../../utils/formatearMetricas.js";

const columnas = [
  {
    key: "departamento",
    label: "Departamento",
    render: (value) => value,
  },
  {
    key: "trabajadores",
    label: "Trabajadores",
    render: formatearNumero,
  },
  {
    key: "inscripciones",
    label: "Inscripciones",
    render: formatearNumero,
  },
  {
    key: "horasProgramadas",
    label: "Horas prog.",
    render: formatearHoras,
  },
  {
    key: "horasEjecutadas",
    label: "Horas ejec.",
    render: formatearHoras,
  },
  {
    key: "dac",
    label: "DAC",
    render: formatearDAC,
  },
  {
    key: "cobertura",
    label: "Cobertura real",
    render: (value) => (
      <MetricProgress value={value} size="sm" />
    ),
  },
  {
    key: "ejecucion",
    label: "Ejecución",
    render: (value) => (
      <MetricProgress
        value={value}
        color="blue"
        size="sm"
      />
    ),
  },
];

export const CapacitacionDepartamentosTable = ({
  capacitacion = [],
  programacion = [],
}) => {
  const [orden, setOrden] = useState({
    key: "departamento",
    direccion: "asc",
  });

  const registros = useMemo(() => {
    const departamentos = new Map();

    for (const registro of capacitacion) {
      departamentos.set(registro.departamentoId, {
        departamentoId: registro.departamentoId,
        departamento: registro.departamento,
        trabajadores: registro.totalTrabajadores,
        horasEjecutadas: registro.horasEjecutadas,
        dac: registro.dacReal,
        cobertura: registro.porcentajeCobertura,
      });
    }

    for (const registro of programacion) {
      const anterior =
        departamentos.get(registro.departamentoId) ?? {};

      departamentos.set(registro.departamentoId, {
        ...anterior,
        departamentoId: registro.departamentoId,
        departamento: registro.departamento,
        trabajadores: registro.totalTrabajadores,
        inscripciones: registro.totalInscripciones,
        horasProgramadas: registro.horasProgramadas,
        ejecucion: registro.porcentajeEjecucion,
      });
    }

    return [...departamentos.values()].sort((a, b) => {
      const valorA = a[orden.key];
      const valorB = b[orden.key];

      if (valorA == null && valorB == null) return 0;
      if (valorA == null) return 1;
      if (valorB == null) return -1;

      const comparacion =
        typeof valorA === "string"
          ? valorA.localeCompare(valorB, "es-MX")
          : valorA - valorB;

      return orden.direccion === "asc"
        ? comparacion
        : -comparacion;
    });
  }, [capacitacion, programacion, orden]);

  const cambiarOrden = (key) => {
    setOrden((prev) => ({
      key,
      direccion:
        prev.key === key && prev.direccion === "asc"
          ? "desc"
          : "asc",
    }));
  };

  return (
    <ChartCard
      title="Resultados por departamento"
      description="Comparación de la programación, ejecución y cobertura de capacitación."
      footer="Las horas programadas se agrupan por fecha de inicio y las ejecutadas por fecha real de término."
    >
      {registros.length === 0 ? (
        <EmptyChart
          icon={Building2}
          title="Sin departamentos para mostrar"
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left">
            <thead>
              <tr className="border-y border-slate-100 bg-slate-50">
                {columnas.map((columna) => {
                  const Icon =
                    orden.key !== columna.key
                      ? ArrowDownUp
                      : orden.direccion === "asc"
                        ? ChevronUp
                        : ChevronDown;

                  return (
                    <th
                      key={columna.key}
                      className="whitespace-nowrap px-3 py-3"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          cambiarOrden(columna.key)
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-emerald-700"
                      >
                        {columna.label}

                        <Icon
                          size={13}
                          className={
                            orden.key === columna.key
                              ? "text-emerald-600"
                              : "text-slate-300"
                          }
                        />
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {registros.map((registro) => (
                <tr
                  key={
                    registro.departamentoId ??
                    "sin-departamento"
                  }
                  className="hover:bg-slate-50/80"
                >
                  {columnas.map((columna) => (
                    <td
                      key={columna.key}
                      className={`px-3 py-4 text-sm tabular-nums text-slate-600 ${
                        columna.key === "cobertura" ||
                        columna.key === "ejecucion"
                          ? "min-w-[130px]"
                          : ""
                      }`}
                    >
                      {columna.key === "departamento" ? (
                        <div className="flex items-center gap-2.5">
                          <div className="rounded-lg bg-slate-100 p-2 text-slate-500">
                            <Building2 size={15} />
                          </div>

                          <span className="max-w-[220px] text-xs font-semibold leading-relaxed text-slate-700">
                            {registro.departamento}
                          </span>
                        </div>
                      ) : (
                        columna.render(registro[columna.key])
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </ChartCard>
  );
};