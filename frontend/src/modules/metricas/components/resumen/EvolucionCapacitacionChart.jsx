import { useState } from "react";

import {
  BarChart,
  Bar,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import { ChartCard } from "../shared/ChartCard.jsx";
import { EmptyChart } from "../shared/EmptyChart.jsx";

import {
  formatearHoras,
  formatearDAC,
  formatearMes,
} from "../../utils/formatearMetricas.js";

const tooltipStyle = {
  borderRadius: 12,
  border: "1px solid #e2e8f0",
  boxShadow: "0 4px 12px rgb(0 0 0 / 0.05)",
  fontSize: 12,
};

export const EvolucionCapacitacionChart = ({
  data = [],
}) => {
  const [vista, setVista] = useState("HORAS");

  const registros = data.map((registro) => ({
    ...registro,
    mes: `${formatearMes(registro.periodo)} ${registro.periodo.slice(2, 4)}`,
  }));

  const hayActividad = registros.some(
    (registro) => registro.horasEjecutadas > 0,
  );

  return (
    <ChartCard
      title="Evolución de capacitación ejecutada"
      description="Comportamiento mensual de los indicadores durante el periodo."
      action={
        <div className="flex shrink-0 rounded-lg bg-slate-100 p-1">
          {[
            { value: "HORAS", label: "Horas" },
            { value: "DAC", label: "DAC" },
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
      footer="Se consideran únicamente participaciones concluidas, agrupadas por fecha real de término."
    >
      {!hayActividad ? (
        <EmptyChart
          title="Todavía no hay horas ejecutadas"
          description="Las métricas se actualizarán conforme se registren las conclusiones de los cursos."
          className="min-h-[300px]"
        />
      ) : (
        <div className="h-[300px] min-w-0">
          <ResponsiveContainer
            width="100%"
            height="100%"
          >
            {vista === "HORAS" ? (
              <BarChart
                data={registros}
                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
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
                  tick={{ fontSize: 11, fill: "#64748b" }}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "#64748b" }}
                />

                <Tooltip
                  formatter={(value) => formatearHoras(value)}
                  contentStyle={tooltipStyle}
                  cursor={{ fill: "#f8fafc" }}
                />

                <Legend
                  iconType="circle"
                  wrapperStyle={{ fontSize: 12 }}
                />

                <Bar
                  dataKey="horasDentroPrograma"
                  name="Dentro del programa"
                  stackId="horas"
                  fill="#059669"
                  maxBarSize={42}
                />

                <Bar
                  dataKey="horasFueraPrograma"
                  name="Fuera del programa"
                  stackId="horas"
                  fill="#38bdf8"
                  maxBarSize={42}
                />
              </BarChart>
            ) : (
              <LineChart data={registros}>
                <CartesianGrid
                  stroke="#e2e8f0"
                  strokeDasharray="3 3"
                  vertical={false}
                />

                <XAxis
                  dataKey="mes"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "#64748b" }}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "#64748b" }}
                />

                <Tooltip
                  formatter={(value) => formatearDAC(value)}
                  contentStyle={tooltipStyle}
                />

                <Legend
                  iconType="circle"
                  wrapperStyle={{ fontSize: 12 }}
                />

                <Line
                  type="monotone"
                  dataKey="dacAcumulado"
                  name="DAC acumulado"
                  stroke="#047857"
                  strokeWidth={3}
                  dot={{ r: 3 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            )}
          </ResponsiveContainer>
        </div>
      )}
    </ChartCard>
  );
};