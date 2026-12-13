import {
  Info,
  Building2,
  UserRound,
  Globe,
  LockKeyhole,
  Network,
  FileText,
} from "lucide-react";

import { getNombreEmpleado } from "./../../utils/necesidadDetalle.utils.js";

const InfoItem = ({ icon: Icon, label, value }) => (
  <div className="flex min-w-0 items-start gap-3">
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100">
      <Icon size={19} className="text-slate-500" />
    </div>

    <div className="min-w-0">
      <dt className="text-xs font-medium text-slate-500">{label}</dt>

      <dd className="mt-1 break-words text-sm font-semibold text-slate-800">
        {value || "Sin registrar"}
      </dd>
    </div>
  </div>
);

export const NecesidadInformacion = ({ necesidad }) => {
  const isPublica = necesidad.visibilidad === "PUBLICA";

  return (
    <section className="h-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
          <Info size={21} className="text-emerald-700" />
        </div>

        <div>
          <h2 className="font-semibold text-slate-900">Información general</h2>

          <p className="mt-0.5 text-xs text-slate-500">
            Datos de la necesidad departamental
          </p>
        </div>
      </div>

      <div className="space-y-6 p-6">
        <dl className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <InfoItem
            icon={Building2}
            label="Departamento de origen"
            value={necesidad.departamentoid?.nombre}
          />

          <InfoItem
            icon={UserRound}
            label="Propuesto por"
            value={getNombreEmpleado(necesidad.propuestapor)}
          />

          <InfoItem
            icon={isPublica ? Globe : LockKeyhole}
            label="Visibilidad"
            value={necesidad.visibilidad}
          />

          <InfoItem
            icon={Network}
            label="Recepción de aportaciones"
            value={necesidad.aceptaaportes ? "Habilitada" : "Deshabilitada"}
          />
        </dl>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
          <div className="mb-3 flex items-center gap-2">
            <FileText size={19} className="text-emerald-700" />

            <h3 className="text-sm font-semibold text-slate-800">
              Tema de capacitación
            </h3>
          </div>

          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700">
            {necesidad.tema}
          </p>
        </div>

        {necesidad.resueltapor && (
          <dl>
            <InfoItem
              icon={UserRound}
              label="Resuelta por"
              value={
                typeof necesidad.resueltapor === "object"
                  ? getNombreEmpleado(necesidad.resueltapor)
                  : necesidad.resueltapor
              }
            />
          </dl>
        )}
      </div>
    </section>
  );
};
