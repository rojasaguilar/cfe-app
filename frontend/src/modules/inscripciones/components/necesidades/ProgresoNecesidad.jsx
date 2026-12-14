const BarraProgreso = ({
  label,
  value,
  color,
  detalle,
}) => {
  const porcentaje = Math.min(
    100,
    Math.max(0, Number(value) || 0),
  );

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-slate-600">
          {label}
        </span>

        <span className="text-sm font-bold text-slate-800">
          {porcentaje}%
        </span>
      </div>

      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={porcentaje}
        className="h-2.5 overflow-hidden rounded-full bg-slate-100"
      >
        <div
          className={`
            h-full rounded-full
            transition-all duration-500
            ${color}
          `}
          style={{
            width: `${porcentaje}%`,
          }}
        />
      </div>

      {detalle && (
        <p className="text-xs text-slate-400">
          {detalle}
        </p>
      )}
    </div>
  );
};

export const ProgresoNecesidad = ({ resumen }) => {
  return (
    <div className="space-y-4">
      <BarraProgreso
        label="Cobertura de inscripción"
        value={resumen.porcentajeCobertura}
        color="bg-blue-500"
        detalle={`${resumen.totalInscritos} de ${resumen.totalPropuestos} empleados inscritos`}
      />

      <BarraProgreso
        label="Cumplimiento de capacitación"
        value={resumen.porcentajeCumplimiento}
        color="bg-emerald-500"
        detalle={`${resumen.totalAprobados} de ${resumen.totalPropuestos} empleados aprobados`}
      />
    </div>
  );
};