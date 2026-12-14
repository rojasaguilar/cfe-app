import {
  useMemo,
  useState,
} from "react";

import {
  ArrowDownUp,
  Building2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

import { ChartCard } from "../shared/ChartCard.jsx";
import { MetricProgress } from "../shared/MetricProgress.jsx";
import { EmptyChart } from "../shared/EmptyChart.jsx";

import {
  formatearNumero,
  formatearDAC,
  formatearHoras,
  formatearPorcentaje,
} from "../../utils/formatearMetricas.js";

const columnas = [
  {
    key: "departamento",
    label: "Departamento",
    accessor: (row) => row.departamento,
  },
  {
    key: "trabajadores",
    label: "Trabajadores",
    accessor: (row) =>
      row.capacitacion?.totalTrabajadores,
  },
  {
    key: "inscripciones",
    label: "Inscripciones",
    accessor: (row) =>
      row.programacion?.totalInscripciones,
  },
  {
    key: "horasProgramadas",
    label: "Horas prog.",
    accessor: (row) =>
      row.programacion?.horasProgramadas,
  },
  {
    key: "dac",
    label: "DAC",
    accessor: (row) =>
      row.capacitacion?.dacReal,
  },
  {
    key: "htcp",
    label: "HTCP",
    accessor: (row) => row.creditos?.htcp,
  },
  {
    key: "htct",
    label: "HTCT",
    accessor: (row) => row.creditos?.htct,
  },
  {
    key: "avance",
    label: "Avance",
    accessor: (row) =>
      row.creditos?.porcentajeCapacitacion,
  },
  {
    key: "cobertura",
    label: "Cobertura prog.",
    accessor: (row) =>
      row.programacion?.porcentajeCoberturaProgramada,
  },
];

export const ComparativaDepartamental = ({
  departamentos = [],
}) => {
  const [orden, setOrden] = useState({
    key: "departamento",
    direccion: "asc",
  });

  const cambiarOrden = (key) => {
    setOrden((prev) => ({
      key,
      direccion:
        prev.key === key && prev.direccion === "asc"
          ? "desc"
          : "asc",
    }));
  };

  const registros = useMemo(() => {
    const columna = columnas.find(
      (columna) => columna.key === orden.key,
    );

    return [...departamentos].sort((a, b) => {
      const valorA = columna.accessor(a);
      const valorB = columna.accessor(b);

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
  }, [departamentos, orden]);

  return (
    <ChartCard
      title="Comparativa departamental"
      description="Consolidado de los principales indicadores por departamento."
      footer="Selecciona el encabezado de una columna para ordenar los resultados. Los indicadores no calculables se representan con —."
    >
      {registros.length === 0 ? (
        <EmptyChart
          icon={Building2}
          title="Sin departamentos para mostrar"
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left">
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
                  key={registro.departamentoId ?? "sin-departamento"}
                  className="transition-colors hover:bg-slate-50/80"
                >
                  <td className="px-3 py-4">
                    <div className="flex items-center gap-2.5">
                      <div className="rounded-lg bg-slate-100 p-2 text-slate-500">
                        <Building2 size={15} />
                      </div>

                      <span className="max-w-[220px] text-xs font-semibold leading-relaxed text-slate-700">
                        {registro.departamento}
                      </span>
                    </div>
                  </td>

                  <td className="px-3 py-4 text-sm tabular-nums text-slate-600">
                    {formatearNumero(
                      registro.capacitacion?.totalTrabajadores,
                    )}
                  </td>

                  <td className="px-3 py-4 text-sm font-semibold tabular-nums text-slate-700">
                    {formatearNumero(
                      registro.programacion?.totalInscripciones,
                    )}
                  </td>

                  <td className="px-3 py-4 text-sm tabular-nums text-slate-600">
                    {formatearHoras(
                      registro.programacion?.horasProgramadas,
                    )}
                  </td>

                  <td className="px-3 py-4 text-sm font-semibold tabular-nums text-emerald-700">
                    {formatearDAC(
                      registro.capacitacion?.dacReal,
                    )}
                  </td>

                  <td className="px-3 py-4 text-sm tabular-nums text-slate-600">
                    {formatearHoras(
                      registro.creditos?.htcp,
                    )}
                  </td>

                  <td className="px-3 py-4 text-sm tabular-nums text-slate-600">
                    {formatearHoras(
                      registro.creditos?.htct,
                    )}
                  </td>

                  <td className="min-w-[115px] px-3 py-4">
                    <MetricProgress
                      value={
                        registro.creditos?.porcentajeCapacitacion
                      }
                      size="sm"
                    />
                  </td>

                  <td className="px-3 py-4">
                    <span className="rounded-md bg-emerald-50 px-2 py-1 text-xs font-semibold tabular-nums text-emerald-700">
                      {formatearPorcentaje(
                        registro.programacion
                          ?.porcentajeCoberturaProgramada,
                      )}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </ChartCard>
  );
};