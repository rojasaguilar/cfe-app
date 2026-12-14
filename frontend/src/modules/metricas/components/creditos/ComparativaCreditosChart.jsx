import { useState } from "react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import { ChartCard } from "../shared/ChartCard.jsx";
import { EmptyChart } from "../shared/EmptyChart.jsx";

import {
  formatearHoras,
  formatearPorcentaje,
} from "../../utils/formatearMetricas.js";

export const ComparativaCreditosChart = ({
  data = [],
}) => {
  const [vista, setVista] = useState("HORAS");

  const mostrarHoras = vista === "HORAS";

  const registros = data
    .filter((registro) => registro.htcp > 0)
    .map((registro) => ({
      ...registro,
      porcentajePendiente:
        registro.porcentajeCapacitacion == null
          ? null
          : 100 - registro.porcentajeCapacitacion,
    }))
    .sort((a, b) =>
      mostrarHoras
        ? b.htcp - a.htcp
        : b.porcentajeCapacitacion -
          a.porcentajeCapacitacion,
    );

  const altura = Math.max(
    280,
    registros.length * 55 + 70,
  );

  return (
    <ChartCard
      title="Comparativa de créditos por departamento"
      description="Relación entre los créditos acreditados y los requisitos pendientes."
      action={
        <div className="flex shrink-0 rounded-lg bg-slate-100 p-1">
          {[
            { value: "HORAS", label: "Horas" },
            { value: "PORCENTAJE", label: "Avance" },
          ].map((opcion) => (
            <button
              key={opcion.value}
              type="button"
              onClick={() => setVista(opcion.value)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                vista === opcion.value
                  ? "bg-white text-emerald-700 shadow-sm"
                  : "text-slate-500"
              }`}
            >
              {opcion.label}
            </button>
          ))}
        </div>
      }
      footer="Los departamentos sin horas requeridas no se representan en la gráfica. Sus datos permanecen disponibles en la tabla."
    >
      {registros.length === 0 ? (
        <EmptyChart
          title="Sin créditos de capacitación registrados"
          description="No existen departamentos con horas requeridas para los filtros seleccionados."
        />
      ) : (
        <div className="max-h-[600px] overflow-y-auto">
          <div style={{ height: altura }}>
            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <BarChart
                data={registros}
                layout="vertical"
                margin={{
                  top: 10,
                  right: 20,
                  bottom: 10,
                  left: 0,
                }}
              >
                <CartesianGrid
                  horizontal={false}
                  stroke="#e2e8f0"
                  strokeDasharray="3 3"
                />

                <XAxis
                  type="number"
                  domain={
                    mostrarHoras
                      ? [0, "auto"]
                      : [0, 100]
                  }
                  tickFormatter={(value) =>
                    mostrarHoras ? value : `${value}%`
                  }
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fontSize: 11,
                    fill: "#64748b",
                  }}
                />

                <YAxis
                  type="category"
                  dataKey="departamento"
                  width={155}
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fontSize: 11,
                    fill: "#475569",
                  }}
                  tickFormatter={(value) =>
                    value.length > 24
                      ? `${value.slice(0, 24)}…`
                      : value
                  }
                />

                <Tooltip
                  formatter={(value) =>
                    mostrarHoras
                      ? formatearHoras(value)
                      : formatearPorcentaje(value)
                  }
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #e2e8f0",
                    fontSize: 12,
                  }}
                  cursor={{ fill: "#f8fafc" }}
                />

                <Legend
                  iconType="circle"
                  wrapperStyle={{ fontSize: 12 }}
                />

                <Bar
                  dataKey={
                    mostrarHoras
                      ? "htct"
                      : "porcentajeCapacitacion"
                  }
                  name="Acreditadas"
                  stackId="creditos"
                  fill="#059669"
                  maxBarSize={28}
                />

                <Bar
                  dataKey={
                    mostrarHoras
                      ? "horasPendientes"
                      : "porcentajePendiente"
                  }
                  name="Pendientes"
                  stackId="creditos"
                  fill="#cbd5e1"
                  maxBarSize={28}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </ChartCard>
  );
};