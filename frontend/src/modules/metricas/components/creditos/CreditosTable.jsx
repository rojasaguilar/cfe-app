import { useMemo, useState } from "react";

import {
  Building2,
  BriefcaseBusiness,
  ArrowDownUp,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Search,
} from "lucide-react";

import { ChartCard } from "../shared/ChartCard.jsx";
import { EmptyChart } from "../shared/EmptyChart.jsx";
import { MetricProgress } from "../shared/MetricProgress.jsx";

import {
  formatearHoras,
  formatearNumero,
} from "../../utils/formatearMetricas.js";

const PAGE_SIZE = 10;

const normalizarBusqueda = (valor) =>
  String(valor ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const columnasMetricas = [
  {
    key: "totalTrabajadores",
    label: "Trabajadores",
    render: formatearNumero,
  },
  {
    key: "trabajadoresConBateria",
    label: "Con batería",
    render: formatearNumero,
  },
  {
    key: "trabajadoresSinBateria",
    label: "Sin batería",
    render: formatearNumero,
  },
  {
    key: "htcp",
    label: "HTCP",
    render: formatearHoras,
  },
  {
    key: "htct",
    label: "HTCT",
    render: formatearHoras,
  },
  {
    key: "horasPendientes",
    label: "Pendientes",
    render: formatearHoras,
  },
  {
    key: "porcentajeCapacitacion",
    label: "Avance",
    render: (value) => (
      <MetricProgress value={value} size="sm" />
    ),
  },
  {
    key: "bateriasCompletas",
    label: "Completas",
    render: formatearNumero,
  },
];

export const CreditosTable = ({
  data = [],
  tipo = "DEPARTAMENTO",
}) => {
  const porPuesto = tipo === "PUESTO";

  const campoNombre = porPuesto
    ? "nombrePuesto"
    : "departamento";

  const Icono = porPuesto
    ? BriefcaseBusiness
    : Building2;

  const [busqueda, setBusqueda] = useState("");
  const [pagina, setPagina] = useState(1);

  const [orden, setOrden] = useState({
    key: campoNombre,
    direccion: "asc",
  });

  const columnas = [
    {
      key: campoNombre,
      label: porPuesto ? "Puesto" : "Departamento",
    },
    ...columnasMetricas,
  ];

  const registros = useMemo(() => {
    const texto = normalizarBusqueda(busqueda);

    return data
      .filter((registro) =>
        normalizarBusqueda(
          `${registro.departamento ?? ""} ${registro.nombrePuesto ?? ""}`,
        ).includes(texto),
      )
      .sort((a, b) => {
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
  }, [data, busqueda, orden]);

  const totalPaginas = Math.max(
    1,
    Math.ceil(registros.length / PAGE_SIZE),
  );

  const paginaActual = Math.min(pagina, totalPaginas);

  const registrosPagina = registros.slice(
    (paginaActual - 1) * PAGE_SIZE,
    paginaActual * PAGE_SIZE,
  );

  const cambiarOrden = (key) => {
    setOrden((prev) => ({
      key,
      direccion:
        prev.key === key && prev.direccion === "asc"
          ? "desc"
          : "asc",
    }));

    setPagina(1);
  };

  return (
    <ChartCard
      title={
        porPuesto
          ? "Créditos por puesto"
          : "Créditos por departamento"
      }
      description={
        porPuesto
          ? "Cumplimiento de capacitación según puesto y departamento."
          : "Comparación del avance y cobertura de baterías."
      }
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:max-w-xs">
          <Search
            size={16}
            className="absolute left-3 top-3 text-slate-400"
          />

          <input
            type="search"
            value={busqueda}
            onChange={(event) => {
              setBusqueda(event.target.value);
              setPagina(1);
            }}
            placeholder={
              porPuesto
                ? "Buscar puesto o departamento..."
                : "Buscar departamento..."
            }
            aria-label={
              porPuesto
                ? "Buscar puesto o departamento"
                : "Buscar departamento"
            }
            className="h-10 w-full rounded-lg border border-slate-200 pl-9 pr-3 text-sm outline-none focus:border-emerald-500"
          />
        </div>

        <span className="text-xs text-slate-500">
          {registros.length} registros
        </span>
      </div>

      {registros.length === 0 ? (
        <EmptyChart
          icon={Icono}
          title="Sin resultados"
          description="No se encontraron registros para la consulta."
        />
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1150px] text-left">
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
                        aria-sort={
                          orden.key === columna.key
                            ? orden.direccion === "asc"
                              ? "ascending"
                              : "descending"
                            : "none"
                        }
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
                {registrosPagina.map((registro) => (
                  <tr
                    key={
                      porPuesto
                        ? `${registro.departamentoId}-${registro.puestoId}`
                        : registro.departamentoId ??
                          "sin-departamento"
                    }
                    className="transition-colors hover:bg-slate-50"
                  >
                    {columnas.map((columna) => (
                      <td
                        key={columna.key}
                        className={`px-3 py-4 text-sm tabular-nums ${
                          columna.key ===
                          "trabajadoresSinBateria" &&
                          registro.trabajadoresSinBateria > 0
                            ? "font-semibold text-amber-600"
                            : columna.key === "htct"
                              ? "font-semibold text-emerald-700"
                              : "text-slate-600"
                        } ${
                          columna.key ===
                          "porcentajeCapacitacion"
                            ? "min-w-[130px]"
                            : ""
                        }`}
                      >
                        {columna.key === campoNombre ? (
                          <div className="flex items-center gap-3">
                            <div className="rounded-lg bg-slate-100 p-2.5 text-slate-500">
                              <Icono size={17} />
                            </div>

                            <div className="min-w-[150px] max-w-[230px]">
                              <p className="text-xs font-semibold leading-relaxed text-slate-800">
                                {registro[campoNombre]}
                              </p>

                              {porPuesto && (
                                <p className="mt-1 text-[11px] text-slate-400">
                                  {registro.departamento}
                                </p>
                              )}
                            </div>
                          </div>
                        ) : (
                          columna.render(
                            registro[columna.key],
                          )
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <p className="text-xs text-slate-500">
              Mostrando{" "}
              {(paginaActual - 1) * PAGE_SIZE + 1}
              {" - "}
              {Math.min(
                paginaActual * PAGE_SIZE,
                registros.length,
              )}{" "}
              de {registros.length} registros
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Página anterior"
                disabled={paginaActual === 1}
                onClick={() =>
                  setPagina(paginaActual - 1)
                }
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft size={16} />
              </button>

              <span className="px-2 text-xs font-medium text-slate-600">
                {paginaActual} / {totalPaginas}
              </span>

              <button
                type="button"
                aria-label="Página siguiente"
                disabled={paginaActual === totalPaginas}
                onClick={() =>
                  setPagina(paginaActual + 1)
                }
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </>
      )}
    </ChartCard>
  );
};