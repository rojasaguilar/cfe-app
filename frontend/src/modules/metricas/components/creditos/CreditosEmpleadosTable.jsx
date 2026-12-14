import { useMemo, useState } from "react";

import {
  Search,
  UsersRound,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  ArrowDownUp,
  ExternalLink,
  X,
} from "lucide-react";

import { ChartCard } from "../shared/ChartCard.jsx";
import { EmptyChart } from "../shared/EmptyChart.jsx";
import { MetricProgress } from "../shared/MetricProgress.jsx";

import { EstadoBateriaBadge } from "./EstadoBateriaBadge.jsx";

import {
  formatearNumero,
  formatearHoras,
} from "../../utils/formatearMetricas.js";

const normalizarBusqueda = (valor) =>
  String(valor ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const obtenerNombreCompleto = (empleado) =>
  [empleado.nombres, empleado.apellidos]
    .filter(Boolean)
    .join(" ");

const obtenerIniciales = (empleado) =>
  [
    empleado.nombres?.trim()[0],
    empleado.apellidos?.trim()[0],
  ]
    .filter(Boolean)
    .join("")
    .toUpperCase();

const columnas = [
  {
    key: "nombreCompleto",
    label: "Trabajador",
  },
  {
    key: "departamento",
    label: "Departamento / Puesto",
  },
  {
    key: "estadoBateria",
    label: "Estado de batería",
  },
  {
    key: "htcp",
    label: "HTCP",
  },
  {
    key: "htct",
    label: "HTCT",
  },
  {
    key: "horasPendientes",
    label: "Pendientes",
  },
  {
    key: "cursosAcreditados",
    label: "Cursos",
  },
  {
    key: "porcentajeCapacitacion",
    label: "Avance",
  },
];

const obtenerValorOrden = (empleado, key) => {
  if (key === "nombreCompleto") {
    return obtenerNombreCompleto(empleado);
  }

  return empleado[key];
};

export const CreditosEmpleadosTable = ({
  empleados = [],
  estadoBateria = "",
  onVerKardex,
}) => {
  const [busqueda, setBusqueda] = useState("");
  const [pagina, setPagina] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  const [orden, setOrden] = useState({
    key: "nombreCompleto",
    direccion: "asc",
  });

  const registros = useMemo(() => {
    const terminos = normalizarBusqueda(busqueda)
      .split(/\s+/)
      .filter(Boolean);

    return empleados
      .filter((empleado) => {
        if (
          estadoBateria &&
          empleado.estadoBateria !== estadoBateria
        ) {
          return false;
        }

        const texto = normalizarBusqueda(
          [
            empleado.nombres,
            empleado.apellidos,
            empleado.rpe,
            empleado.rtt,
            empleado.departamento,
            empleado.nombrePuesto,
          ]
            .filter(Boolean)
            .join(" "),
        );

        return terminos.every((termino) =>
          texto.includes(termino),
        );
      })
      .sort((a, b) => {
        const valorA = obtenerValorOrden(a, orden.key);
        const valorB = obtenerValorOrden(b, orden.key);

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
  }, [empleados, estadoBateria, busqueda, orden]);

  const totalPaginas = Math.max(
    1,
    Math.ceil(registros.length / pageSize),
  );

  const paginaActual = Math.min(pagina, totalPaginas);

  const registrosPagina = registros.slice(
    (paginaActual - 1) * pageSize,
    paginaActual * pageSize,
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
      title="Avance individual de capacitación"
      description="Consulta de créditos y cumplimiento de requisitos por trabajador."
      footer="Los trabajadores sin batería o con batería vacía no tienen un porcentaje de avance calculable."
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div className="relative w-full sm:max-w-md">
          <Search
            size={18}
            className="absolute left-3 top-3 text-slate-400"
          />

          <input
            type="search"
            value={busqueda}
            onChange={(event) => {
              setBusqueda(event.target.value);
              setPagina(1);
            }}
            placeholder="Buscar nombre, RPE, RTT o puesto..."
            aria-label="Buscar trabajador"
            className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-10 text-sm text-slate-700 outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10"
          />

          {busqueda && (
            <button
              type="button"
              onClick={() => {
                setBusqueda("");
                setPagina(1);
              }}
              aria-label="Limpiar búsqueda"
              className="absolute right-3 top-3 text-slate-400 hover:text-slate-700"
            >
              <X size={17} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2">
          <UsersRound
            size={16}
            className="text-slate-500"
          />

          <span className="text-xs font-medium text-slate-600">
            {formatearNumero(registros.length)} de{" "}
            {formatearNumero(empleados.length)} trabajadores
          </span>
        </div>
      </div>

      {registros.length === 0 ? (
        <EmptyChart
          icon={UsersRound}
          title="No se encontraron trabajadores"
          description="Modifica los filtros o el término de búsqueda para consultar otros registros."
        />
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full min-w-[1350px] text-left">
              <thead className="bg-slate-50">
                <tr className="border-b border-slate-200">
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
                        className="whitespace-nowrap px-4 py-3.5"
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

                  {onVerKardex && (
                    <th className="px-4 py-3.5 text-center text-xs font-semibold text-slate-600">
                      Kardex
                    </th>
                  )}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 bg-white">
                {registrosPagina.map((empleado) => (
                  <tr
                    key={empleado.empleadoId}
                    className="transition-colors hover:bg-slate-50/80"
                  >
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-xs font-bold text-emerald-700">
                          {obtenerIniciales(empleado) || "—"}
                        </div>

                        <div className="min-w-[170px] max-w-[240px]">
                          <p className="text-xs font-semibold leading-relaxed text-slate-800">
                            {obtenerNombreCompleto(empleado)}
                          </p>

                          <div className="mt-1 flex items-center gap-1.5">
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-semibold text-slate-500">
                              {empleado.rpe ? "RPE" : "RTT"}
                            </span>

                            <span className="font-mono text-[11px] text-slate-500">
                              {empleado.rpe ??
                                empleado.rtt ??
                                "—"}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <div className="min-w-[150px] max-w-[220px]">
                        <p className="text-xs font-semibold leading-relaxed text-slate-700">
                          {empleado.departamento ??
                            "Sin departamento"}
                        </p>

                        <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                          {empleado.nombrePuesto ??
                            "Sin puesto"}
                        </p>
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <EstadoBateriaBadge
                        estado={empleado.estadoBateria}
                      />
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-sm font-medium tabular-nums text-slate-700">
                      {formatearHoras(empleado.htcp)}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-sm font-semibold tabular-nums text-emerald-700">
                      {formatearHoras(empleado.htct)}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4">
                      <span
                        className={`text-sm font-semibold tabular-nums ${
                          empleado.horasPendientes > 0
                            ? "text-amber-600"
                            : "text-slate-500"
                        }`}
                      >
                        {formatearHoras(
                          empleado.horasPendientes,
                        )}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <div className="min-w-[90px]">
                        <p className="text-sm font-semibold tabular-nums text-slate-700">
                          {empleado.cursosAcreditados}

                          <span className="font-normal text-slate-400">
                            {" / "}
                            {empleado.cursosRequeridos}
                          </span>
                        </p>

                        {empleado.cursosPendientes > 0 && (
                          <p className="mt-1 text-[10px] text-amber-600">
                            {empleado.cursosPendientes}{" "}
                            pendientes
                          </p>
                        )}
                      </div>
                    </td>

                    <td className="min-w-[150px] px-4 py-4">
                      <MetricProgress
                        value={
                          empleado.porcentajeCapacitacion
                        }
                        size="sm"
                        color={
                          empleado.estadoBateria ===
                          "COMPLETA"
                            ? "emerald"
                            : "blue"
                        }
                      />
                    </td>

                    {onVerKardex && (
                      <td className="px-4 py-4 text-center">
                        <button
                          type="button"
                          onClick={() =>
                            onVerKardex(empleado.empleadoId)
                          }
                          title="Consultar kardex"
                          aria-label={`Consultar kardex de ${obtenerNombreCompleto(
                            empleado,
                          )}`}
                          className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2.5 text-slate-500 transition-colors hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
                        >
                          <ExternalLink size={16} />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <p className="text-xs text-slate-500">
                Mostrando{" "}
                <strong className="text-slate-700">
                  {(paginaActual - 1) * pageSize + 1}
                  {" - "}
                  {Math.min(
                    paginaActual * pageSize,
                    registros.length,
                  )}
                </strong>{" "}
                de {registros.length} trabajadores
              </p>

              <label className="flex items-center gap-2 text-xs text-slate-500">
                Filas:

                <select
                  value={pageSize}
                  onChange={(event) => {
                    setPageSize(Number(event.target.value));
                    setPagina(1);
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-600 outline-none"
                >
                  {[15, 30, 50, 100].map((cantidad) => (
                    <option
                      key={cantidad}
                      value={cantidad}
                    >
                      {cantidad}
                    </option>
                  ))}
                </select>
              </label>
            </div>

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
                <ChevronLeft size={17} />
              </button>

              <span className="px-3 text-xs font-medium tabular-nums text-slate-600">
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
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        </>
      )}
    </ChartCard>
  );
};