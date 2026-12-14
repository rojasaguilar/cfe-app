import { useState } from "react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { ChartCard } from "../shared/ChartCard.jsx";
import { EmptyChart } from "../shared/EmptyChart.jsx";

import {
  formatearHoras,
  formatearNumero,
} from "../../utils/formatearMetricas.js";

export const DistribucionHorasChart = ({
  title,
  description,
  data = [],
  nameKey,
  color = "#059669",
}) => {
  const [vista, setVista] = useState("horasEjecutadas");

  const mostrarHoras = vista === "horasEjecutadas";

  const registros = data
    .map((registro) => ({
      ...registro,
      label: registro[nameKey] || "No especificada",
    }))
    .sort((a, b) => b[vista] - a[vista]);

  const hayDatos = registros.some(
    (registro) => registro[vista] > 0,
  );

  const altura = Math.max(
    260,
    registros.length * 42 + 40,
  );

  return (
    <ChartCard
      title={title}
      description={description}
      action={
        <select
          value={vista}
          onChange={(event) => setVista(event.target.value)}
          className="max-w-[140px] rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-600 outline-none focus:border-emerald-500"
        >
          <option value="horasEjecutadas">
            Horas
          </option>

          <option value="totalParticipaciones">
            Participaciones
          </option>
        </select>
      }
    >
      {!hayDatos ? (
        <EmptyChart
          title="Sin actividad registrada"
          description="No existen valores positivos para el indicador seleccionado."
        />
      ) : (
        <div className="max-h-[450px] overflow-y-auto">
          <div style={{ height: altura }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={registros}
                layout="vertical"
                margin={{
                  top: 5,
                  right: 20,
                  left: 0,
                  bottom: 5,
                }}
              >
                <CartesianGrid
                  horizontal={false}
                  stroke="#e2e8f0"
                  strokeDasharray="3 3"
                />

                <XAxis
                  type="number"
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fontSize: 11,
                    fill: "#64748b",
                  }}
                />

                <YAxis
                  type="category"
                  dataKey="label"
                  width={135}
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fontSize: 10,
                    fill: "#475569",
                  }}
                  tickFormatter={(value) =>
                    value.length > 22
                      ? `${value.slice(0, 22)}…`
                      : value
                  }
                />

                <Tooltip
                  formatter={(value) =>
                    mostrarHoras
                      ? formatearHoras(value)
                      : formatearNumero(value)
                  }
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #e2e8f0",
                    fontSize: 12,
                  }}
                  cursor={{ fill: "#f8fafc" }}
                />

                <Bar
                  dataKey={vista}
                  name={
                    mostrarHoras
                      ? "Horas ejecutadas"
                      : "Participaciones"
                  }
                  fill={color}
                  radius={[0, 5, 5, 0]}
                  maxBarSize={24}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </ChartCard>
  );
};