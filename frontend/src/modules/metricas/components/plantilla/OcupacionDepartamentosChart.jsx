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
  formatearNumero,
  formatearPorcentaje,
} from "../../utils/formatearMetricas.js";

export const OcupacionDepartamentosChart = ({
  data = [],
}) => {
  const [vista, setVista] = useState("PLAZAS");

  const mostrarPlazas = vista === "PLAZAS";

  const registros = data
    .filter((registro) => registro.plazasAutorizadas > 0)
    .sort((a, b) =>
      mostrarPlazas
        ? b.plazasAutorizadas - a.plazasAutorizadas
        : b.porcentajeOcupacion - a.porcentajeOcupacion,
    );

  const altura = Math.max(
    280,
    registros.length * 55 + 70,
  );

  return (
    <ChartCard
      title="Ocupación por departamento"
      description="Comparativa de plazas ocupadas y vacantes por área de trabajo."
      action={
        <div className="flex shrink-0 rounded-lg bg-slate-100 p-1">
          {[
            { value: "PLAZAS", label: "Plazas" },
            { value: "PORCENTAJE", label: "Porcentaje" },
          ].map((opcion) => (
            <button
              key={opcion.value}
              type="button"
              onClick={() => setVista(opcion.value)}
              aria-pressed={vista === opcion.value}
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
    >
      {registros.length === 0 ? (
        <EmptyChart
          title="Sin plazas registradas"
          description="No existen plazas activas para los filtros seleccionados."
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
                    mostrarPlazas
                      ? [0, "auto"]
                      : [0, 100]
                  }
                  allowDecimals={!mostrarPlazas}
                  tickFormatter={(value) =>
                    mostrarPlazas
                      ? value
                      : `${value}%`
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
                  width={160}
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fontSize: 11,
                    fill: "#475569",
                  }}
                  tickFormatter={(value) =>
                    value?.length > 25
                      ? `${value.slice(0, 25)}…`
                      : value
                  }
                />

                <Tooltip
                  formatter={(value) =>
                    mostrarPlazas
                      ? formatearNumero(value)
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
                    mostrarPlazas
                      ? "plazasOcupadas"
                      : "porcentajeOcupacion"
                  }
                  name="Ocupadas"
                  stackId="plantilla"
                  fill="#059669"
                  maxBarSize={28}
                />

                <Bar
                  dataKey={
                    mostrarPlazas
                      ? "plazasVacantes"
                      : "porcentajeVacantes"
                  }
                  name="Vacantes"
                  stackId="plantilla"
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