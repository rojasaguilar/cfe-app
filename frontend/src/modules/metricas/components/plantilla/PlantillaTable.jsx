import { useMemo, useState } from "react";

import {
  Building2,
  BriefcaseBusiness,
  Layers,
  Search,
  ArrowDownUp,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { ChartCard } from "../shared/ChartCard.jsx";
import { EmptyChart } from "../shared/EmptyChart.jsx";
import { MetricProgress } from "../shared/MetricProgress.jsx";

import {
  formatearNumero,
  formatearPorcentaje,
} from "../../utils/formatearMetricas.js";

const PAGE_SIZE = 10;

const configuraciones = {
  DEPARTAMENTO: {
    title: "Plantilla por departamento",
    description:
      "Distribución de plazas según el área de trabajo.",
    campoNombre: "departamento",
    labelNombre: "Departamento",
    placeholder: "Buscar departamento...",
    icon: Building2,
    obtenerKey: (registro) =>
      registro.departamentoId ?? "sin-departamento",
  },

  PUESTO: {
    title: "Plantilla por puesto",
    description:
      "Ocupación de plazas según puesto y departamento.",
    campoNombre: "nombrePuesto",
    labelNombre: "Puesto",
    placeholder: "Buscar puesto o departamento...",
    icon: BriefcaseBusiness,
    obtenerKey: (registro) =>
      `${registro.departamentoId}-${registro.puestoId}`,
  },

  TIPO_PLAZA: {
    title: "Distribución por tipo de plaza",
    description:
      "Ocupación según la clasificación de las plazas.",
    campoNombre: "tipoPlaza",
    labelNombre: "Tipo de plaza",
    placeholder: "Buscar tipo de plaza...",
    icon: Layers,
    obtenerKey: (registro) =>
      registro.tipoPlaza ?? "sin-tipo",
  },
};

const normalizarBusqueda = (valor) =>
  String(valor ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const columnasMetricas = [
  {
    key: "plazasAutorizadas",
    label: "Autorizadas",
    render: formatearNumero,
  },
  {
    key: "plazasOcupadas",
    label: "Ocupadas",
    render: formatearNumero,
  },
  {
    key: "plazasVacantes",
    label: "Vacantes",
    render: formatearNumero,
  },
  {
    key: "porcentajeOcupacion",
    label: "Ocupación",
    render: (value) => (
      <MetricProgress value={value} size="sm" />
    ),
  },
  {
    key: "porcentajeVacantes",
    label: "% Vacantes",
    render: formatearPorcentaje,
  },
];

export const PlantillaTable = ({
  data = [],
  tipo = "DEPARTAMENTO",
}) => {
  const config =
    configuraciones[tipo] ??
    configuraciones.DEPARTAMENTO;

  const Icono = config.icon;

  const [busqueda, setBusqueda] = useState("");
  const [pagina, setPagina] = useState(1);

  const [orden, setOrden] = useState({
    key: config.campoNombre,
    direccion: "asc",
  });

  const columnas = [
    {
      key: config.campoNombre,
      label: config.labelNombre,
    },
    ...columnasMetricas,
  ];

  const registros = useMemo(() => {
    const terminos = normalizarBusqueda(busqueda)
      .split(/\s+/)
      .filter(Boolean);

    return data
      .filter((registro) => {
        const texto = normalizarBusqueda(
          [
            registro.departamento,
            registro.nombrePuesto,
            registro.tipoPlaza,
          ]
            .filter(Boolean)
            .join(" "),
        );

        return terminos.every((termino) =>
          texto.includes(termino),
        );
      })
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

  const paginaActual = Math.min(
    pagina,
    totalPaginas,
  );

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
      title={config.title}
      description={config.description}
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
            placeholder={config.placeholder}
            aria-label={config.placeholder}
            className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-700 outline-none focus:border-emerald-500"
          />
        </div>

        <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600">
          {formatearNumero(registros.length)} registros
        </span>
      </div>

      {registros.length === 0 ? (
        <EmptyChart
          icon={Icono}
          title="Sin resultados"
          description="No existen registros para la consulta seleccionada."
        />
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full min-w-[850px] text-left">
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
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {registrosPagina.map((registro) => (
                  <tr
                    key={config.obtenerKey(registro)}
                    className="transition-colors hover:bg-slate-50"
                  >
                    {columnas.map((columna) => (
                      <td
                        key={columna.key}
                        className={`px-4 py-4 text-sm tabular-nums ${
                          columna.key === "plazasOcupadas"
                            ? "font-semibold text-emerald-700"
                            : columna.key === "plazasVacantes" &&
                                registro.plazasVacantes > 0
                              ? "font-semibold text-amber-600"
                              : "text-slate-600"
                        } ${
                          columna.key === "porcentajeOcupacion"
                            ? "min-w-[150px]"
                            : ""
                        }`}
                      >
                        {columna.key === config.campoNombre ? (
                          <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-slate-100 p-2.5 text-slate-500">
                              <Icono size={18} />
                            </div>

                            <div className="min-w-[130px] max-w-[250px]">
                              <p className="text-xs font-semibold leading-relaxed text-slate-800">
                                {registro[config.campoNombre] ??
                                  "Sin especificar"}
                              </p>

                              {tipo === "PUESTO" && (
                                <p className="mt-1 text-[11px] text-slate-400">
                                  {registro.departamento ??
                                    "Sin departamento"}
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

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-500">
              Mostrando{" "}
              <strong className="text-slate-700">
                {(paginaActual - 1) * PAGE_SIZE + 1}
                {" - "}
                {Math.min(
                  paginaActual * PAGE_SIZE,
                  registros.length,
                )}
              </strong>{" "}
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