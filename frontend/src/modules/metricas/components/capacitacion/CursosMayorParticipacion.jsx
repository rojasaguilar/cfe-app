import {
  Trophy,
  BookOpen,
  UsersRound,
} from "lucide-react";

import { ChartCard } from "../shared/ChartCard.jsx";
import { EmptyChart } from "../shared/EmptyChart.jsx";
import { MetricProgress } from "../shared/MetricProgress.jsx";

import {
  formatearNumero,
  formatearHoras,
} from "../../utils/formatearMetricas.js";

export const CursosMayorParticipacion = ({
  cursos = [],
}) => {
  return (
    <ChartCard
      title="Cursos con mayor participación"
      description="Los diez cursos con mayor número de participaciones concluidas."
      action={
        <div className="rounded-xl bg-amber-50 p-2.5 text-amber-600">
          <Trophy size={20} strokeWidth={1.7} />
        </div>
      }
    >
      {cursos.length === 0 ? (
        <EmptyChart
          icon={BookOpen}
          title="Sin cursos concluidos"
          description="El ranking se generará conforme se registren participaciones finalizadas."
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead>
              <tr className="border-y border-slate-100 bg-slate-50 text-xs text-slate-500">
                <th className="px-3 py-3">Pos.</th>
                <th className="px-3 py-3">Curso</th>
                <th className="px-3 py-3">Participaciones</th>
                <th className="px-3 py-3">Trabajadores</th>
                <th className="px-3 py-3">Horas</th>
                <th className="px-3 py-3">Aprobación</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {cursos.map((curso, index) => (
                <tr
                  key={curso.cursoId}
                  className="transition-colors hover:bg-slate-50"
                >
                  <td className="px-3 py-4">
                    <span
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold ${
                        index === 0
                          ? "bg-amber-100 text-amber-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {index + 1}
                    </span>
                  </td>

                  <td className="px-3 py-4">
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-emerald-50 p-2.5 text-emerald-700">
                        <BookOpen size={17} />
                      </div>

                      <div className="max-w-[300px]">
                        <span className="text-[10px] font-semibold tracking-wider text-emerald-700">
                          {curso.codigoCurso}
                        </span>

                        <p className="mt-0.5 text-xs font-semibold leading-relaxed text-slate-700">
                          {curso.nombreCurso}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-3 py-4 text-sm font-bold tabular-nums text-slate-800">
                    {formatearNumero(
                      curso.totalParticipaciones,
                    )}
                  </td>

                  <td className="px-3 py-4">
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <UsersRound
                        size={15}
                        className="text-slate-400"
                      />

                      {formatearNumero(
                        curso.trabajadoresCapacitados,
                      )}
                    </div>
                  </td>

                  <td className="px-3 py-4 text-sm font-medium text-slate-700">
                    {formatearHoras(curso.horasEjecutadas)}
                  </td>

                  <td className="min-w-[140px] px-3 py-4">
                    <MetricProgress
                      value={curso.tasaAprobacion}
                      size="sm"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </ChartCard>
  );
};