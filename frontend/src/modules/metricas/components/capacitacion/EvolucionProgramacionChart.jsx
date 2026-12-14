import { useState } from "react";

import {
  ComposedChart,
  Bar,
  Line,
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
  formatearMes,
  formatearHoras,
  formatearPorcentaje,
} from "../../utils/formatearMetricas.js";

export const EvolucionProgramacionChart = ({
  data = [],
}) => {
  const [vista, setVista] = useState("MENSUAL");

  const acumulado = vista === "ACUMULADO";

  const registros = data.map((registro) => ({
    ...registro,
    mes: `${formatearMes(registro.periodo)} ${registro.periodo.slice(2, 4)}`,
  }));

  const hayDatos = registros.some(
    (registro) => registro.totalInscripciones > 0,
  );

  return (
    <ChartCard
      title="Evolución de la programación"
      description="Comparación de horas programadas y concluidas por mes de inicio."
      action={
        <div className="flex shrink-0 rounded-lg bg-slate-100 p-1">
          {[
            { value: "MENSUAL", label: "Mensual" },
            { value: "ACUMULADO", label: "Acumulado" },
          ].map((opcion) => (
            <button
              key={opcion.value}
              type="button"
              onClick={() => setVista(opcion.value)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                vista === opcion.value
                  ? "bg-white text-emerald-700 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {opcion.label}
            </button>
          ))}
        </div>
      }
      footer="Las horas concluidas corresponden al estado actual de las inscripciones iniciadas en cada mes."
    >
      {!hayDatos ? (
        <EmptyChart
          title="Sin capacitación programada"
          description="No existen inscripciones con fecha de inicio dentro del periodo seleccionado."
        />
      ) : (
        <div className="h-[340px] min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={registros}
              margin={{
                top: 15,
                right: 10,
                left: 0,
                bottom: 5,
              }}
            >
              <CartesianGrid
                stroke="#e2e8f0"
                strokeDasharray="3 3"
                vertical={false}
              />

              <XAxis
                dataKey="mes"
                axisLine={false}
                tickLine={false}
                tick={{
                  fontSize: 11,
                  fill: "#64748b",
                }}
              />

              <YAxis
                yAxisId="horas"
                axisLine={false}
                tickLine={false}
                tick={{
                  fontSize: 11,
                  fill: "#64748b",
                }}
              />

              <YAxis
                yAxisId="porcentaje"
                orientation="right"
                domain={[0, 100]}
                tickFormatter={(value) => `${value}%`}
                axisLine={false}
                tickLine={false}
                tick={{
                  fontSize: 11,
                  fill: "#64748b",
                }}
              />

              <Tooltip
                formatter={(value, name) =>
                  name === "Ejecución"
                    ? formatearPorcentaje(value)
                    : formatearHoras(value)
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
                yAxisId="horas"
                dataKey={
                  acumulado
                    ? "horasProgramadasAcumuladas"
                    : "horasProgramadas"
                }
                name="Horas programadas"
                fill="#cbd5e1"
                radius={[4, 4, 0, 0]}
                maxBarSize={36}
              />

              <Bar
                yAxisId="horas"
                dataKey={
                  acumulado
                    ? "horasConcluidasAcumuladas"
                    : "horasConcluidas"
                }
                name="Horas concluidas"
                fill="#059669"
                radius={[4, 4, 0, 0]}
                maxBarSize={36}
              />

              <Line
                yAxisId="porcentaje"
                dataKey={
                  acumulado
                    ? "porcentajeEjecucionAcumulada"
                    : "porcentajeEjecucion"
                }
                name="Ejecución"
                type="linear"
                stroke="#2563eb"
                strokeWidth={2.5}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
                connectNulls={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}
    </ChartCard>
  );
};