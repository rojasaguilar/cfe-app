import {
  CalendarDays,
  LayoutGrid,
  ClipboardList,
  Search,
  GraduationCap,
  ListChecks,
} from "lucide-react";

import { HomeHeader } from "../components/HomeHeader.jsx";
import { AccesosRapidos } from "../components/AccesosRapidos.jsx";

import {
  AccesosJefeDepartamento,
} from "../constants/home.constants.js";

import {
  MetricSection,
} from "../../metricas/components/shared/MetricSection.jsx";

const pasos = [
  {
    numero: "01",
    titulo: "Identifica necesidades",
    descripcion:
      "Detecta los conocimientos y habilidades que necesitan desarrollar los trabajadores de tu departamento.",
    icon: Search,
  },
  {
    numero: "02",
    titulo: "Propón capacitación",
    descripcion:
      "Realiza aportaciones al plan vigente o registra nuevas necesidades de capacitación.",
    icon: GraduationCap,
  },
  {
    numero: "03",
    titulo: "Da seguimiento",
    descripcion:
      "Consulta el estado de las aportaciones y solicitudes enviadas al área de capacitación.",
    icon: ListChecks,
  },
];

const ProcesoCapacitacion = () => (
  <div className="grid overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:grid-cols-3 md:divide-x md:divide-slate-100">
    {pasos.map((paso) => {
      const Icon = paso.icon;

      return (
        <div
          key={paso.numero}
          className="relative border-b border-slate-100 p-6 last:border-b-0 md:border-b-0"
        >
          <span className="absolute right-5 top-4 text-4xl font-bold text-slate-100">
            {paso.numero}
          </span>

          <div className="relative">
            <div className="inline-flex rounded-xl bg-emerald-50 p-3 text-emerald-700">
              <Icon size={22} strokeWidth={1.8} />
            </div>

            <h3 className="mt-4 text-sm font-semibold text-slate-800">
              {paso.titulo}
            </h3>

            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              {paso.descripcion}
            </p>
          </div>
        </div>
      );
    })}
  </div>
);

export const JefeDepartamentoHomePage = ({
  nombre,
  planContent,
}) => {
  return (
    <div className="space-y-8">
      <HomeHeader
        nombre={nombre}
        titulo="Gestión de capacitación"
        etiqueta="Jefe de departamento"
        descripcion="Gestiona las necesidades de capacitación de tu departamento y participa en la planeación del desarrollo de tus trabajadores."
      />

      <MetricSection
        title="Plan de capacitación"
        description="Consulta el proceso de planeación y participa en el plan vigente."
        icon={CalendarDays}
        actionLabel="Consultar planes"
        actionHref="/planes-capacitacion"
      >
        {planContent}
      </MetricSection>

      <MetricSection
        title="Gestión de mi departamento"
        description="Herramientas para gestionar la capacitación de tus trabajadores."
        icon={LayoutGrid}
      >
        <AccesosRapidos
          accesos={AccesosJefeDepartamento}
          columnas={2}
        />
      </MetricSection>

      <MetricSection
        title="Proceso de capacitación"
        description="Participación del departamento en la gestión de capacitación."
        icon={ClipboardList}
      >
        <ProcesoCapacitacion />
      </MetricSection>
    </div>
  );
};