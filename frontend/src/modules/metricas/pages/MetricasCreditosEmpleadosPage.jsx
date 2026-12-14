import { useEffect, useMemo, useState } from "react";

import {
  UsersRound,
  ChartNoAxesCombined,
  LoaderCircle,
  Info,
  ArrowLeft,
} from "lucide-react";

import { Link, useNavigate } from "react-router-dom";

import {
  useFiltrosCreditosEmpleados,
} from "../hooks/useFiltrosCreditosEmpleados.js";

import {
  useMetricasCreditosEmpleados,
} from "../hooks/useMetricasCreditosEmpleados.js";

import { MetricPageHeader } from "../components/shared/MetricPageHeader.jsx";
import { MetricSection } from "../components/shared/MetricSection.jsx";
import { FiltrosFechaCorte } from "../components/shared/FiltrosFechaCorte.jsx";
import { MetricasSkeleton } from "../components/shared/MetricasSkeleton.jsx";
import { MetricasError } from "../components/shared/MetricasError.jsx";

import { ResumenCreditosEmpleados } from "../components/creditos/ResumenCreditosEmpleados.jsx";
import { CreditosEmpleadosTable } from "../components/creditos/CreditosEmpleadosTable.jsx";

import {
  formatearFecha,
} from "../utils/formatearMetricas.js";

const estadosBateria = [
  {
    value: "",
    label: "Todos los estados",
  },
  {
    value: "COMPLETA",
    label: "Completa",
  },
  {
    value: "INCOMPLETA",
    label: "Incompleta",
  },
  {
    value: "BATERIA_VACIA",
    label: "Batería vacía",
  },
  {
    value: "SIN_BATERIA",
    label: "Sin batería",
  },
];

export const MetricasCreditosEmpleadosPage = () => {
  const navigate = useNavigate();

  const gestionFiltros = useFiltrosCreditosEmpleados();

  const {
    filtros,
    filtrosAplicados,
    errores,
    actualizarCampo,
  } = gestionFiltros;

  const filtrosConsulta = useMemo(
    () => ({
      fechaCorte: filtrosAplicados.fechaCorte,
      departamentoId: filtrosAplicados.departamentoId,
    }),
    [
      filtrosAplicados.fechaCorte,
      filtrosAplicados.departamentoId,
    ],
  );

  const {
    data,
    loading,
    error,
    actualizar,
    cargandoInicial,
    actualizando,
    ultimaActualizacion,
  } = useMetricasCreditosEmpleados(filtrosConsulta);

  const [departamentos, setDepartamentos] = useState([]);
  const [estadoRapido, setEstadoRapido] = useState("");

  useEffect(() => {
    if (data && data.departamentoId == null) {
      const registros = new Map();

      for (const empleado of data.empleados) {
        if (empleado.departamentoId) {
          registros.set(empleado.departamentoId, {
            departamentoId: empleado.departamentoId,
            departamento: empleado.departamento,
          });
        }
      }

      setDepartamentos(
        [...registros.values()].sort((a, b) =>
          a.departamento.localeCompare(
            b.departamento,
            "es-MX",
          ),
        ),
      );
    }
  }, [data]);

  useEffect(() => {
    setEstadoRapido(
      filtrosAplicados.estadoBateria ?? "",
    );
  }, [filtrosAplicados]);

  const datosCoinciden =
    data &&
    data.fechaCorte === filtrosConsulta.fechaCorte &&
    (data.departamentoId ?? null) ===
      (filtrosConsulta.departamentoId ?? null);

  const handleVerKardex = (empleadoId) => {
    navigate(`/empleados/${empleadoId}`);
  };

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-[1600px] space-y-7 p-4 sm:p-6 xl:p-8">
        <MetricPageHeader
          title="Créditos por trabajador"
          description="Seguimiento individual de las horas acreditadas, requisitos pendientes y cumplimiento de baterías."
          icon={UsersRound}
          loading={loading}
          ultimaActualizacion={ultimaActualizacion}
          onRefresh={actualizar}
          actions={
            <Link
              to="/metricas/creditos"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
            >
              <ArrowLeft size={16} />

              Créditos generales
            </Link>
          }
        />

        <FiltrosFechaCorte
          gestion={gestionFiltros}
          departamentos={departamentos}
          loading={loading}
          camposAdicionales={
            <label className="space-y-1.5">
              <span className="text-xs font-semibold text-slate-600">
                Estado de batería
              </span>

              <select
                value={filtros.estadoBateria}
                onChange={(event) =>
                  actualizarCampo(
                    "estadoBateria",
                    event.target.value,
                  )
                }
                className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10"
              >
                {estadosBateria.map((estado) => (
                  <option
                    key={estado.value}
                    value={estado.value}
                  >
                    {estado.label}
                  </option>
                ))}
              </select>

              {errores.estadoBateria && (
                <p className="text-xs text-red-600">
                  {errores.estadoBateria}
                </p>
              )}
            </label>
          }
        />

        {error && (
          <MetricasError
            error={error}
            onRetry={actualizar}
          />
        )}

        {(cargandoInicial ||
          (loading && !datosCoinciden)) && (
          <MetricasSkeleton />
        )}

        {data && datosCoinciden && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Fecha de corte
                </p>

                <p className="mt-1 text-sm font-semibold text-slate-700">
                  {formatearFecha(data.fechaCorte)}
                </p>
              </div>

              {actualizando && (
                <div className="flex items-center gap-2 text-xs text-emerald-700">
                  <LoaderCircle
                    size={15}
                    className="animate-spin"
                  />

                  Actualizando trabajadores...
                </div>
              )}

              {error && (
                <span className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-700">
                  Se muestran los últimos datos disponibles
                </span>
              )}
            </div>

            <MetricSection
              title="Situación de los trabajadores"
              description="Selecciona un indicador para filtrar rápidamente la tabla."
              icon={ChartNoAxesCombined}
            >
              <ResumenCreditosEmpleados
                empleados={data.empleados}
                estadoSeleccionado={estadoRapido}
                onSeleccionarEstado={setEstadoRapido}
              />
            </MetricSection>

            <MetricSection
              title="Seguimiento individual"
              description="Consulta detallada de los créditos y requisitos de cada trabajador."
              icon={UsersRound}
            >
              {estadoRapido && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3">
                  <p className="text-xs text-emerald-800">
                    Mostrando trabajadores con estado:{" "}
                    <strong>
                      {
                        estadosBateria.find(
                          (estado) =>
                            estado.value === estadoRapido,
                        )?.label
                      }
                    </strong>
                  </p>

                  <button
                    type="button"
                    onClick={() => setEstadoRapido("")}
                    className="text-xs font-semibold text-emerald-700 hover:underline"
                  >
                    Mostrar todos
                  </button>
                </div>
              )}

              <CreditosEmpleadosTable
                key={`${data.fechaCorte}-${data.departamentoId}-${estadoRapido}`}
                empleados={data.empleados}
                estadoBateria={estadoRapido}
                onVerKardex={handleVerKardex}
              />
            </MetricSection>

            <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
              <Info
                size={19}
                className="mt-0.5 shrink-0 text-blue-600"
              />

              <div>
                <h4 className="text-xs font-semibold text-blue-800">
                  Consideraciones de cálculo
                </h4>

                <p className="mt-1 text-xs leading-relaxed text-blue-700">
                  El avance individual se calcula a partir
                  de los cursos requeridos por la batería
                  activa correspondiente al puesto y
                  departamento actual del trabajador.
                </p>

                <p className="mt-2 text-xs leading-relaxed text-blue-700">
                  Únicamente se consideran los cursos
                  aprobados hasta la fecha de corte.
                  Los cursos acreditados en más de una
                  ocasión se contabilizan una sola vez
                  dentro de los requisitos de la batería.
                </p>

                <p className="mt-2 text-xs leading-relaxed text-blue-700">
                  Los trabajadores sin batería asignada
                  no deben interpretarse como trabajadores
                  con un avance del 0%.
                </p>

                <p className="mt-2 text-xs leading-relaxed text-blue-700">
                  Los cursos sin duración registrada pueden
                  afectar los porcentajes calculados por
                  horas.
                </p>
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  );
};