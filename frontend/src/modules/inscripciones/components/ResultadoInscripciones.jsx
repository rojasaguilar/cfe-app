import {
  CheckCircle2,
  Users,
  GraduationCap,
  CalendarRange,
  ClipboardCheck,
  ShieldCheck,
  Home,
  FilePlus2,
  Download,
  Database,
} from "lucide-react";

import { Link } from "react-router-dom";

import {
  formatearNumero,
} from "../utils/formatoInscripcion.js";

const IndicadorResultado = ({
  titulo,
  valor,
  icon: Icon,
}) => {
  return (
    <div className="flex items-center justify-center gap-3 p-5">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
        <Icon size={22} strokeWidth={1.8} />
      </div>

      <div>
        <p className="text-2xl font-bold tabular-nums text-slate-800">
          {formatearNumero(valor)}
        </p>

        <p className="mt-1 text-xs text-slate-500">
          {titulo}
        </p>
      </div>
    </div>
  );
};

export const ResultadoInscripciones = ({
  resultado,
  onNuevaImportacion,
  onDescargarReporte,
}) => {
  if (!resultado) return null;

  const { resumen } = resultado;

  const registroCompleto =
    resumen.totalSolicitadas === resumen.totalRegistradas;

  const detalles = [
    {
      titulo: "Inscripciones solicitadas",
      valor: resumen.totalSolicitadas,
      color: "text-slate-800",
    },
    {
      titulo: "Inscripciones registradas",
      valor: resumen.totalRegistradas,
      color: "text-emerald-700",
    },
    {
      titulo: "Inscripciones planificadas",
      valor: resumen.totalPlanificados,
      color: "text-emerald-700",
    },
    {
      titulo: "Inscripciones no planificadas",
      valor: resumen.totalNoPlanificados,
      color: "text-amber-700",
    },
    {
      titulo: "Discrepancias aceptadas",
      valor: resumen.totalDiscrepanciasAceptadas,
      color: "text-blue-700",
    },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <section className="overflow-hidden rounded-3xl border border-emerald-200 bg-white shadow-sm">
        <div className="relative overflow-hidden bg-gradient-to-b from-emerald-50 to-white px-6 py-12 text-center">
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full border-[35px] border-emerald-100/50" />

          <div className="pointer-events-none absolute -bottom-24 -left-20 h-64 w-64 rounded-full border-[35px] border-emerald-100/50" />

          <div className="relative">
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 ring-8 ring-emerald-50">
              <CheckCircle2
                size={52}
                strokeWidth={1.7}
              />
            </div>

            <h2 className="mt-7 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Inscripciones registradas
            </h2>

            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-500">
              Se completó la operación de registro en el
              historial de capacitación de los empleados.
            </p>

            <div className="mt-9">
              <p className="text-6xl font-bold tracking-tight text-emerald-700">
                {formatearNumero(
                  resumen.totalRegistradas,
                )}
              </p>

              <p className="mt-2 text-sm font-semibold text-slate-600">
                Inscripciones registradas
              </p>
            </div>

            {registroCompleto && (
              <span className="mt-5 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700">
                <ShieldCheck size={16} />
                Todos los registros fueron procesados
              </span>
            )}
          </div>
        </div>

        <div className="grid divide-y divide-slate-100 border-t border-slate-100 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <IndicadorResultado
            titulo="Empleados"
            valor={resumen.totalEmpleados}
            icon={Users}
          />

          <IndicadorResultado
            titulo="Cursos"
            valor={resumen.totalCursos}
            icon={GraduationCap}
          />

          <IndicadorResultado
            titulo="Ofertas"
            valor={resumen.totalOfertas}
            icon={CalendarRange}
          />
        </div>
      </section>

      {!registroCompleto && (
        <div
          role="alert"
          className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"
        >
          La cantidad registrada no coincide con la cantidad
          solicitada. Verifica el resultado antes de realizar
          otra importación.
        </div>
      )}

      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <header className="flex items-center gap-3 border-b border-slate-100 px-6 py-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
            <ClipboardCheck size={21} />
          </div>

          <div>
            <h3 className="font-semibold text-slate-800">
              Resumen del registro
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Resultado confirmado por el servidor
            </p>
          </div>
        </header>

        <div className="divide-y divide-slate-100 px-6">
          {detalles.map((detalle) => (
            <div
              key={detalle.titulo}
              className="flex items-center justify-between gap-4 py-4"
            >
              <span className="text-sm text-slate-600">
                {detalle.titulo}
              </span>

              <span
                className={`text-lg font-bold tabular-nums ${detalle.color}`}
              >
                {formatearNumero(detalle.valor)}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <Database size={24} />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-800">
              Reporte de inscripciones
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Descarga el detalle de los registros realizados.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onDescargarReporte}
          disabled={!resultado.inscripciones?.length}
          className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-40"
        >
          <Download size={18} />
          Descargar CSV
        </button>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/"
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
        >
          <Home size={18} />
          Ir al inicio
        </Link>

        <button
          type="button"
          onClick={onNuevaImportacion}
          className="flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800"
        >
          <FilePlus2 size={18} />
          Nueva importación
        </button>
      </div>
    </div>
  );
};