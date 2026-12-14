import {
  GraduationCap,
  LayoutGrid,
} from "lucide-react";

import { HomeHeader } from "../components/HomeHeader.jsx";
import { AccesosRapidos } from "../components/AccesosRapidos.jsx";

import {
  AccesosEmpleado,
} from "../constants/home.constants.js";

import {
  MetricSection,
} from "../../metricas/components/shared/MetricSection.jsx";

export const EmpleadoHomePage = ({ nombre }) => {
  return (
    <div className="space-y-8">
      <HomeHeader
        nombre={nombre}
        titulo="Mi capacitación"
        etiqueta="Empleado"
        descripcion="Consulta tu historial de capacitación y da seguimiento a tu desarrollo profesional."
      />

      <MetricSection
        title="Mi capacitación"
        description="Consulta la información de tu historial de capacitación."
        icon={GraduationCap}
      >
        <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-6">
          <div className="flex items-start gap-4">
            <div className="rounded-xl bg-white p-3 text-emerald-700">
              <GraduationCap size={28} />
            </div>

            <div>
              <h3 className="font-semibold text-emerald-900">
                Desarrollo profesional
              </h3>

              <p className="mt-2 max-w-xl text-sm leading-relaxed text-emerald-800/80">
                Mantente informado sobre tus cursos realizados
                y los conocimientos adquiridos durante tu
                trayectoria laboral.
              </p>
            </div>
          </div>
        </div>
      </MetricSection>

      <MetricSection
        title="Accesos rápidos"
        description="Consulta tu información de capacitación."
        icon={LayoutGrid}
      >
        <AccesosRapidos
          accesos={AccesosEmpleado}
          columnas={2}
        />
      </MetricSection>
    </div>
  );
};