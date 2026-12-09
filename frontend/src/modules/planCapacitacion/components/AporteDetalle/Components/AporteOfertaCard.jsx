import { useId, useState } from "react";

import {
  MapPin,
  CalendarDays,
  Clock3,
  Users,
  ChevronDown,
  GraduationCap,
  AlertCircle,
  Armchair,
} from "lucide-react";

import { AporteEmpleadosTable } from "./AporteEmpleadosTable";
import { formatPeriodoOferta } from "./../../../utils/aporteDetalle.utils.js";

const InfoItem = ({ icon: Icon, label, value }) => (
  <div className="flex min-w-0 items-start gap-2.5">
    <Icon
      size={18}
      strokeWidth={1.8}
      className="mt-0.5 shrink-0 text-slate-400"
      aria-hidden="true"
    />

    <div className="min-w-0">
      <p className="text-xs font-medium text-slate-500">{label}</p>

      <p className="mt-1 break-words text-sm font-semibold text-slate-700">
        {value ?? "Sin definir"}
      </p>
    </div>
  </div>
);

const ModalidadBadge = ({ modalidad }) => {
  const styles = {
    PRESENCIAL: "bg-blue-50 text-blue-700 ring-blue-200",
    DISTANCIA: "bg-violet-50 text-violet-700 ring-violet-200",
    VIDEOCONFERENCIA: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  };

  return (
    <span
      className={`inline-flex rounded-lg px-2.5 py-1.5 text-xs font-semibold ring-1 ring-inset ${
        styles[modalidad] ?? "bg-slate-100 text-slate-600 ring-slate-200"
      }`}
    >
      {modalidad || "Modalidad sin definir"}
    </span>
  );
};

const DisponibilidadOferta = ({
  capacidad,
  inscritos,
  disponibles,
  totalEmpleados,
}) => {
  const capacidadConocida =
    capacidad != null &&
    inscritos != null &&
    disponibles != null &&
    capacidad > 0;

  if (!capacidadConocida) {
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex items-center gap-2">
          <Armchair size={18} className="text-slate-500" />

          <span className="text-xs font-semibold text-slate-600">
            Disponibilidad no registrada
          </span>
        </div>
      </div>
    );
  }

  const porcentaje = Math.min(100, Math.max(0, (inscritos / capacidad) * 100));

  const excedeDisponibilidad = totalEmpleados > Math.max(0, disponibles);

  const sinDisponibilidad = disponibles <= 0;

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Armchair size={17} className="text-slate-500" />

          <span className="text-xs font-semibold text-slate-600">
            Disponibilidad de la oferta
          </span>
        </div>

        <span
          className={`text-xs font-semibold ${
            sinDisponibilidad ? "text-red-700" : "text-emerald-700"
          }`}
        >
          {sinDisponibilidad
            ? "Sin lugares disponibles"
            : `${disponibles} lugares disponibles`}
        </span>
      </div>

      {/* Barra de ocupación */}
      <div
        role="progressbar"
        aria-label="Ocupación registrada de la oferta"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(porcentaje)}
        className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200"
      >
        <div
          className={`h-full rounded-full ${
            porcentaje >= 100
              ? "bg-red-500"
              : porcentaje >= 80
                ? "bg-amber-500"
                : "bg-emerald-600"
          }`}
          style={{ width: `${porcentaje}%` }}
        />
      </div>

      <div className="mt-2 flex justify-between gap-2 text-xs text-slate-500">
        <span>{inscritos} inscritos</span>
        <span>Capacidad: {capacidad}</span>
      </div>

      {excedeDisponibilidad && (
        <div className="mt-3 flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-amber-800">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />

          <p className="text-xs leading-relaxed">
            Los empleados propuestos superan los lugares disponibles registrados
            para esta oferta.
          </p>
        </div>
      )}
    </div>
  );
};

export const AporteOfertaCard = ({ oferta }) => {
  const [expanded, setExpanded] = useState(false);
  const panelId = useId();

  const {
    consecutivo,
    ubicacion,
    fechainicio,
    fechatermino,
    duracion,
    modalidad,
    inscritos,
    capacidad,
    disponibles,
    curso,
    empleados = [],
    totalempleados,
  } = oferta;

  const totalEmpleados = totalempleados ?? empleados.length;

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-colors hover:border-slate-300">
      <div className="space-y-5 p-5 sm:p-6">
        {/* Encabezado del curso */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 ring-1 ring-emerald-100">
              <GraduationCap size={25} className="text-emerald-700" />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-semibold text-emerald-700">
                  {curso?.codigocurso || "Sin código"}
                </span>

                {consecutivo != null && (
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-500">
                    Oferta #{consecutivo}
                  </span>
                )}
              </div>

              <h3 className="mt-1 break-words text-lg font-bold leading-snug text-slate-900">
                {curso?.nombrecurso || "Curso sin nombre"}
              </h3>

              <p className="mt-1 text-xs font-medium text-slate-500">
                {curso?.tipocurso || "Tipo de curso sin definir"}
              </p>
            </div>
          </div>

          <div className="shrink-0">
            <ModalidadBadge modalidad={modalidad} />
          </div>
        </div>

        {/* Información de la oferta */}
        <div className="grid grid-cols-1 gap-5 border-t border-slate-100 pt-5 sm:grid-cols-2 xl:grid-cols-3">
          <InfoItem icon={MapPin} label="Ubicación" value={ubicacion} />

          <InfoItem
            icon={CalendarDays}
            label="Periodo de capacitación"
            value={formatPeriodoOferta(fechainicio, fechatermino)}
          />

          <InfoItem
            icon={Clock3}
            label="Duración"
            value={duracion != null ? `${duracion} horas` : null}
          />
        </div>

        {/* Disponibilidad */}
        <DisponibilidadOferta
          capacidad={capacidad}
          inscritos={inscritos}
          disponibles={disponibles}
          totalEmpleados={totalEmpleados}
        />
      </div>

      {/* Control de expansión */}
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        aria-controls={panelId}
        className="flex w-full flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/70 px-5 py-4 text-left transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-600 sm:px-6"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-100">
            <Users size={18} className="text-emerald-700" />
          </div>

          <div>
            <p className="text-sm font-semibold text-slate-800">
              {totalEmpleados}{" "}
              {totalEmpleados === 1
                ? "empleado propuesto"
                : "empleados propuestos"}
            </p>

            <p className="mt-0.5 text-xs text-slate-500">
              Participantes seleccionados
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
          {expanded ? "Ocultar empleados" : "Ver empleados"}

          <ChevronDown
            size={19}
            className={`transition-transform duration-200 ${
              expanded ? "rotate-180" : ""
            }`}
          />
        </div>
      </button>

      {/* Tabla expandible */}
      <div id={panelId} hidden={!expanded}>
        {expanded && (
          <div className="border-t border-slate-200 bg-slate-50/40 p-4 sm:p-6">
            <AporteEmpleadosTable empleados={empleados} />
          </div>
        )}
      </div>
    </article>
  );
};
