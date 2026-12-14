import {
  FileSpreadsheet,
  MapPin,
  MapPinned,
  AlertTriangle,
  GraduationCap,
  CalendarRange,
  Users,
  CheckCircle2,
} from "lucide-react";

import {
  formatearNumero,
} from "../utils/formatoInscripcion.js";

const estilos = {
  slate: {
    icono: "bg-slate-100 text-slate-600",
    valor: "text-slate-800",
  },
  emerald: {
    icono: "bg-emerald-100 text-emerald-700",
    valor: "text-emerald-700",
  },
  blue: {
    icono: "bg-blue-100 text-blue-700",
    valor: "text-blue-700",
  },
  amber: {
    icono: "bg-amber-100 text-amber-700",
    valor: "text-amber-700",
  },
};

const StatCard = ({
  titulo,
  valor,
  descripcion,
  icon: Icon,
  color = "slate",
}) => {
  const estilo = estilos[color];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <span className="text-sm font-medium text-slate-500">
          {titulo}
        </span>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${estilo.icono}`}
        >
          <Icon size={20} strokeWidth={1.8} />
        </div>
      </div>

      <p
        className={`mt-2 text-3xl font-bold tracking-tight tabular-nums ${estilo.valor}`}
      >
        {formatearNumero(valor)}
      </p>

      <p className="mt-2 text-xs leading-relaxed text-slate-500">
        {descripcion}
      </p>
    </div>
  );
};

const IndicadorSecundario = ({
  titulo,
  valor,
  icon: Icon,
}) => {
  return (
    <div className="flex items-center gap-3 px-5 py-4">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
        <Icon size={21} strokeWidth={1.8} />
      </div>

      <div>
        <p className="text-xl font-bold tabular-nums text-slate-800">
          {formatearNumero(valor)}
        </p>

        <p className="text-xs text-slate-500">
          {titulo}
        </p>
      </div>
    </div>
  );
};

export const ResumenProcesamientoCSV = ({ resumen }) => {
  const porcentajeValido =
    resumen.totalRegistros > 0
      ? (resumen.registrosValidos / resumen.totalRegistros) * 100
      : 0;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          titulo="Total de registros"
          valor={resumen.totalRegistros}
          descripcion="Participantes encontrados en el archivo"
          icon={FileSpreadsheet}
        />

        <StatCard
          titulo="Área seleccionada"
          valor={resumen.registrosAreaSeleccionada}
          descripcion="Registros correspondientes a tu área"
          icon={MapPin}
          color="emerald"
        />

        <StatCard
          titulo="Otras áreas"
          valor={resumen.registrosOtrasAreas}
          descripcion="Excluidos automáticamente"
          icon={MapPinned}
          color="blue"
        />

        <StatCard
          titulo="Registros inválidos"
          valor={resumen.registrosInvalidos}
          descripcion="No serán enviados al análisis"
          icon={AlertTriangle}
          color={
            resumen.registrosInvalidos > 0
              ? "amber"
              : "slate"
          }
        />
      </div>

      <div className="grid divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white shadow-sm sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <IndicadorSecundario
          titulo="Cursos únicos"
          valor={resumen.totalCursos}
          icon={GraduationCap}
        />

        <IndicadorSecundario
          titulo="Programaciones detectadas"
          valor={resumen.totalGrupos}
          icon={CalendarRange}
        />

        <IndicadorSecundario
          titulo="Empleados únicos"
          valor={resumen.totalEmpleados}
          icon={Users}
        />
      </div>

      <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800">
            <CheckCircle2 size={19} />

            Registros listos para analizar
          </div>

          <span className="text-sm font-bold tabular-nums text-emerald-800">
            {formatearNumero(resumen.registrosValidos)}
            {" / "}
            {formatearNumero(resumen.totalRegistros)}
          </span>
        </div>

        <div
          role="progressbar"
          aria-label="Proporción de registros listos para analizar"
          aria-valuenow={Math.round(porcentajeValido)}
          aria-valuemin={0}
          aria-valuemax={100}
          className="mt-4 h-2.5 overflow-hidden rounded-full bg-emerald-100"
        >
          <div
            className="h-full rounded-full bg-emerald-600 transition-all duration-500"
            style={{ width: `${porcentajeValido}%` }}
          />
        </div>

        <p className="mt-3 text-xs leading-relaxed text-emerald-700">
          Estos registros cumplen con el formato requerido.
          Su elegibilidad para inscripción se determinará
          durante el análisis.
        </p>
      </div>
    </div>
  );
};