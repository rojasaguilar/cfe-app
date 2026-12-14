import { useState } from "react";

import {
  CalendarDays,
  CalendarRange,
  Users,
  Monitor,
  MapPin,
  ChevronDown,
  ChevronUp,
  CalendarX,
} from "lucide-react";

import { formatearFecha } from "../../utils/formatoInscripcion.js";

const estadoCursoUI = {
  INSCRITO: {
    label: "Inscrito",
    color: "bg-blue-50 text-blue-700",
  },
  CURSANDO: {
    label: "Cursando",
    color: "bg-amber-50 text-amber-700",
  },
  APROBADO: {
    label: "Aprobado",
    color: "bg-emerald-50 text-emerald-700",
  },
  REPROBADO: {
    label: "Reprobado",
    color: "bg-red-50 text-red-700",
  },
  CURSADO_SIN_CALIFICACION: {
    label: "Sin calificación",
    color: "bg-slate-100 text-slate-600",
  },
};

const ProgramacionCard = ({ programacion, empleadosMap }) => {
  const [abierto, setAbierto] = useState(false);

  const indicadores = [
    {
      label: "Por iniciar",
      value: programacion.totalPorIniciar,
      color: "text-blue-600",
    },
    {
      label: "Cursando",
      value: programacion.totalCursando,
      color: "text-amber-600",
    },
    {
      label: "Aprobados",
      value: programacion.totalAprobados,
      color: "text-emerald-600",
    },
    {
      label: "Reprobados",
      value: programacion.totalReprobados,
      color: "text-red-600",
    },
    {
      label: "Sin calificación",
      value: programacion.totalSinCalificacion,
      color: "text-slate-600",
    },
  ];

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="p-5">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <CalendarRange size={24} />
          </div>

          <div className="flex-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Periodo de capacitación
            </p>

            <p className="mt-1 text-lg font-bold text-slate-800">
              {formatearFecha(programacion.fechaInicio)}

              {" — "}

              {programacion.fechaTerminoProgramada
                ? formatearFecha(programacion.fechaTerminoProgramada)
                : "Sin definir"}
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700">
            <Users size={18} />
            {programacion.totalInscritos} inscritos
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 rounded-xl border border-slate-100 bg-slate-50/50 p-4 sm:grid-cols-2">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-slate-500 shadow-sm">
              <Monitor size={18} />
            </div>

            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-500">Modalidad</p>

              <p className="mt-1 text-sm font-semibold text-slate-700">
                {programacion.modalidad ?? "Sin modalidad"}
              </p>
            </div>
          </div>

          <div className="flex min-w-0 items-start gap-3">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg shadow-sm ${
                programacion.ubicacion
                  ? "bg-emerald-50 text-emerald-600"
                  : "bg-white text-slate-400"
              }`}
            >
              <MapPin size={18} />
            </div>

            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-500">Ubicación</p>

              <p
                className={`mt-1 break-words text-sm ${
                  programacion.ubicacion
                    ? "font-semibold text-slate-700"
                    : "italic text-slate-400"
                }`}
              >
                {programacion.ubicacion || "No especificada"}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-5">
          {indicadores.map((indicador) => (
            <div key={indicador.label}>
              <p className={`text-xl font-bold ${indicador.color}`}>
                {indicador.value}
              </p>

              <p className="mt-1 text-xs text-slate-500">{indicador.label}</p>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setAbierto(!abierto)}
          aria-expanded={abierto}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
        >
          {abierto ? "Ocultar participantes" : "Consultar participantes"}

          {abierto ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
        </button>
      </div>

      {abierto && (
        <div className="overflow-x-auto border-t border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500">
              <tr>
                <th className="px-5 py-3">RPE / RTT</th>
                <th className="px-5 py-3">Empleado</th>
                <th className="px-5 py-3">Estado</th>
                <th className="px-5 py-3">Calificación</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {programacion.empleados.map((registro) => {
                const empleado = empleadosMap.get(registro.empleadoId);

                const estado = estadoCursoUI[registro.estadoCurso] ?? {
                  label: registro.estadoCurso,
                  color: "bg-slate-100 text-slate-600",
                };

                return (
                  <tr key={registro.kardexId}>
                    <td className="whitespace-nowrap px-5 py-4 font-mono text-xs">
                      {empleado?.rpe ?? empleado?.rtt ?? "—"}
                    </td>

                    <td className="px-5 py-4 font-medium text-slate-700">
                      {empleado
                        ? `${empleado.nombres} ${empleado.apellidos}`
                        : registro.empleadoId}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${estado.color}`}
                      >
                        {estado.label}
                      </span>
                    </td>

                    <td className="px-5 py-4 font-semibold text-slate-700">
                      {registro.calificacion ?? "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </article>
  );
};

export const ProgramacionesNecesidad = ({ programaciones, departamentos }) => {
  const empleadosMap = new Map(
    departamentos
      .flatMap((departamento) => departamento.empleados)
      .map((empleado) => [empleado.empleadoId, empleado]),
  );

  return (
    <section className="space-y-5">
      <div className="flex items-center gap-3">
        <CalendarDays size={23} className="text-emerald-600" />

        <div>
          <h2 className="font-bold text-slate-900">
            Historial de programaciones
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Consulta los grupos registrados y su avance.
          </p>
        </div>
      </div>

      {programaciones.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <CalendarX size={40} className="mx-auto text-slate-300" />

          <p className="mt-4 font-semibold text-slate-700">
            Sin programaciones registradas
          </p>

          <p className="mt-2 text-sm text-slate-500">
            Las inscripciones realizadas aparecerán aquí.
          </p>
        </div>
      ) : (
        programaciones.map((programacion) => (
          <ProgramacionCard
            key={JSON.stringify([
              programacion.cursoId,
              programacion.fechaInicio,
              programacion.fechaTerminoProgramada,
              programacion.modalidad,
              programacion.ubicacion ?? null,
            ])}
            programacion={programacion}
            empleadosMap={empleadosMap}
          />
        ))
      )}
    </section>
  );
};
