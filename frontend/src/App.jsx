import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";

import { Login } from "./modules/auth/pages/Login";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { Layout } from "./components/Layout";
import { OrganigramaPage } from "./modules/departamento/pages/OrganigramaPage";
import { Signup } from "./modules/auth/pages/SignUp";
import { LandingPage } from "./components/Landing";
import { PuestosPage } from "./modules/puestos/pages/PuestosPage";
import { EmpleadosPage } from "./modules/empleados/pages/EmpleadosPage";
import { EmpleadoViewPage } from "./modules/empleados/pages/EmpleadoViewPage";
import { CursosPage } from "./modules/cursos/pages/CursosPage";
import { BateriasPage } from "./modules/baterias/pages/BateriasPage";
import { SSEProvider } from "./context/SSEContext";
import { PlanTab } from "./modules/planCapacitacion/components/PlanTab";
import { PlanesCapacitacionPage } from "./modules/planCapacitacion/pages/PlanesCapacitacionPage";
import { NecesidadesPage } from "./modules/necesidades/pages/NecesidadesPage";
import { CrearPlanPage } from "./modules/planCapacitacion/pages/CrearPlanPage";
import { PlanDetallePage } from "./modules/planCapacitacion/pages/PlanDetallePage";
import { CreateAportePage } from "./modules/aportes/pages/CreateAportePage";
import { AporteDetallePage } from "./modules/planCapacitacion/components/AporteDetalle/AporteDetallePage";
import { MisAportacionesPage } from "./modules/planCapacitacion/pages/MisAportacionesPage";
import { EditAportePage } from "./modules/planCapacitacion/pages/EditarAportePage";
import { CrearNecesidadPage } from "./modules/necesidades/pages/CrearNecesidadPage";
import { NecesidadDetallePage } from "./modules/necesidades/pages/NecesidadDetallePage";
import { AportarNecesidadPage } from "./modules/necesidades/pages/AportarNecesidadPage";
import { InscripcionPlanPage } from "./modules/inscripciones/pages/InscripcionPlanPage";
import { NecesidadesInscripcionPage } from "./modules/inscripciones/pages/NecesidadesInscripcionPage";

import { ConfirmModal } from "./components/ConfirmModal";
import { getPlanes } from "./modules/planCapacitacion/plan.service.js";
import { GestionInscripcionNecesidadPage } from "./modules/inscripciones/components/necesidades/GestionInscripcionNecesidadPage.jsx";
import { MetricasDashboardPage } from "./modules/metricas/pages/MetricasDashboardPage.jsx";
import { MetricasCapacitacionPage } from "./modules/metricas/pages/MetricasCapacitacionPage.jsx";
import { MetricasCreditosPage } from "./modules/metricas/pages/MetricasCreditosPage.jsx";
import { MetricasCreditosEmpleadosPage } from "./modules/metricas/pages/MetricasCreditosEmpleadosPage.jsx";
import { MetricasPlantillaPage } from "./modules/metricas/pages/MetricasPlantillaPage.jsx";

function App() {
  return (
    <AuthProvider>
      <SSEProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Navigate to="/home" replace />} />

            {/* Rutas Públicas */}
            <Route path="/signup" element={<Signup />} />
            <Route path="/login" element={<Login />} />
            <Route path="/landing" element={<LandingPage />} />

            {/* RUTAS PRIVADAS */}
            <Route element={<ProtectedRoute />}>
              {/* LAYOUT: Le quitamos el path="/home". Ahora solo envuelve. */}
              <Route element={<Layout />}>
                {/* Todas las rutas aquí adentro tendrán el Sidebar y el Topbar */}
                <Route
                  path="/home"
                  element={
                    <div>
                      Vista de Inicio (Dashboard){" "}
                      <div>
                        <PlanTab />
                      </div>
                    </div>
                  }
                />

                <Route path="/empleados" element={<EmpleadosPage />} />

                <Route
                  path="/empleados/:empleadoid"
                  element={<EmpleadoViewPage />}
                />

                {/* Puedes seguir agregando más rutas que usen el Layout aquí */}
                <Route path="/organigrama" element={<OrganigramaPage />} />

                <Route path="/puestos" element={<PuestosPage />} />

                <Route path="/cursos" element={<CursosPage />} />
                <Route path="/baterias" element={<BateriasPage />} />

                {/* NECESIDADES */}
                <Route path="/necesidades">
                  <Route index element={<NecesidadesPage />} />
                  <Route path="solicitar" element={<CrearNecesidadPage />} />
                  <Route
                    path=":necesidadId"
                    element={<NecesidadDetallePage />}
                  />
                  <Route
                    path=":necesidadId/aportar"
                    element={<AportarNecesidadPage />}
                  />
                </Route>

                {/* PLANES CAPACITACION */}

                <Route path="planes-capacitacion">
                  <Route index element={<PlanesCapacitacionPage />} />
                  <Route path="nuevo" element={<CrearPlanPage />} />
                  <Route path=":planId" element={<PlanDetallePage />} />
                  <Route
                    path=":planId/aportes/me"
                    element={<MisAportacionesPage />}
                  />
                  <Route
                    path=":planId/aportes/:aporteId"
                    element={<AporteDetallePage />}
                  />

                  <Route
                    path=":planId/aportes/:aporteId/editar"
                    element={<EditAportePage />}
                  />
                  <Route
                    path=":planId/crear-aporte"
                    element={<CreateAportePage />}
                  />
                </Route>

                {/* INSCRIPCIONES */}
                <Route path="inscripciones">
                  <Route
                    path="plan"
                    element={
                      <InscripcionPlanPage
                        ConfirmModal={ConfirmModal}
                        obtenerPlanes={getPlanes}
                      />
                    }
                  />

                  <Route path="necesidades">
                    <Route index element={<NecesidadesInscripcionPage />} />

                    <Route
                      path=":necesidadId"
                      element={<GestionInscripcionNecesidadPage />}
                    />
                  </Route>
                </Route>

                {/* MNETRCIAS */}
                <Route path="metricas">
                  <Route index element={<MetricasDashboardPage />} />

                  <Route
                    path="capacitacion"
                    element={<MetricasCapacitacionPage />}
                  />

                  <Route path="creditos">
                    <Route index element={<MetricasCreditosPage />} />

                    <Route
                      path="empleados"
                      element={<MetricasCreditosEmpleadosPage />}
                    />
                  </Route>
                  <Route path="plantilla" element={<MetricasPlantillaPage />} />
                </Route>
              </Route>
            </Route>

            {/* Ruta Catch-all (404) para cualquier URL que no exista */}
            <Route
              path="*"
              element={
                <div className="flex h-screen items-center justify-center">
                  <h1 className="text-2xl font-bold">
                    404 - Página no encontrada
                  </h1>
                </div>
              }
            />
          </Routes>
        </BrowserRouter>
      </SSEProvider>
    </AuthProvider>
  );
}

export default App;
