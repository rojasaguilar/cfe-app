import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

import { EmptyChart } from "../shared/EmptyChart.jsx";

import {
  formatearNumero,
  formatearPorcentaje,
} from "../../utils/formatearMetricas.js";

export const DistribucionDonut = ({
  data = [],
  configuracion = {},
  centerLabel = "Total",
  valueKey = "total",
  nameKey = "estado",
  formatter = formatearNumero,
}) => {
  const registros = data.map((registro) => ({
    ...registro,

    label:
      configuracion[registro[nameKey]]?.label ??
      registro[nameKey],

    color:
      configuracion[registro[nameKey]]?.color ??
      "#94a3b8",

    valor: registro[valueKey] ?? 0,
  }));

  const total = registros.reduce(
    (sum, registro) => sum + registro.valor,
    0,
  );

  if (total === 0) {
    return <EmptyChart />;
  }

  return (
    <div className="grid items-center gap-5 sm:grid-cols-2">
      <div className="relative h-[210px] min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={registros.filter(
                (registro) => registro.valor > 0,
              )}
              dataKey="valor"
              nameKey="label"
              innerRadius="70%"
              outerRadius="95%"
              paddingAngle={2}
              stroke="none"
            >
              {registros
                .filter((registro) => registro.valor > 0)
                .map((registro) => (
                  <Cell
                    key={registro[nameKey]}
                    fill={registro.color}
                  />
                ))}
            </Pie>

            <Tooltip
              formatter={(value) => formatter(value)}
              contentStyle={{
                borderRadius: 12,
                border: "1px solid #e2e8f0",
                fontSize: 12,
              }}
            />
          </PieChart>
        </ResponsiveContainer>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold tracking-tight tabular-nums text-slate-800">
            {formatter(total)}
          </span>

          <span className="mt-1 text-xs text-slate-500">
            {centerLabel}
          </span>
        </div>
      </div>

      <div className="space-y-4">
        {registros.map((registro) => (
          <div
            key={registro[nameKey]}
            className="flex items-center justify-between gap-3"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: registro.color }}
              />

              <span className="text-xs font-medium text-slate-600">
                {registro.label}
              </span>
            </div>

            <div className="shrink-0 text-right">
              <p className="text-sm font-semibold tabular-nums text-slate-800">
                {formatter(registro.valor)}
              </p>

              <p className="text-[11px] tabular-nums text-slate-400">
                {formatearPorcentaje(
                  (registro.valor / total) * 100,
                )}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};