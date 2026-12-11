import { useParams } from "react-router-dom";

import { useAporteDetalle } from "./hooks/useAporteDetalle.js";

import { AporteDetalleHeader } from "./Components/AporteDetalleHeader.jsx";
import { AporteResumen } from "./Components/AporteResumen.jsx";
import { AporteInformacion } from "./Components/AporteInformacion.jsx";
import { AporteTimeline } from "./Components/AporteTimeline.jsx";
import { AporteOfertas } from "./Components/AporteOfertas.jsx";
import { AporteDetalleSkeleton } from "./Components/AporteDetalleSkeleton.jsx";
import { AporteDetalleError } from "./Components/AporteDetalleError.jsx";
import { AporteAcciones } from "./Components/AporteAcciones.jsx";

import { useAuth } from "../../../../context/AuthContext.jsx";
import { AporteEditarAccion } from "./Components/AporteEditarAccion.jsx";

const PageContainer = ({ children }) => (
  <main className="min-h-full bg-slate-50/70">
    <div className="mx-auto max-w-[1600px] space-y-7 p-4 sm:p-6 lg:p-8">
      {children}
    </div>
  </main>
);

export const AporteDetallePage = () => {
  const { planId, aporteId } = useParams();
  const { user, isLoading: authLoading } = useAuth();

  const { aporte, loading, error, refetch } = useAporteDetalle(
    planId,
    aporteId,
  );

  const isAdmin = user.user?.rol === "administrador";

  const isJefe = user.user?.rol === "jefe-departamento";

  if (loading || authLoading) {
    return (
      <PageContainer>
        <AporteDetalleSkeleton />
      </PageContainer>
    );
  }

  if (error || !aporte) {
    return (
      <PageContainer>
        <AporteDetalleError message={error} onRetry={refetch} />
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <AporteDetalleHeader
        departamento={aporte.departamento}
        estado={aporte.estado}
      />

      {/* ACCIONES DEL ADMINISTRADOR */}

      {isAdmin && (
        <AporteAcciones
          key={aporteId}
          planId={planId}
          aporteId={aporteId}
          departamento={aporte.departamento}
          estado={aporte.estado}
          onSuccess={refetch}
        />
      )}

      {/* ACCIONES DEL JEFE DE DEPARTAMENTO */}

      {isJefe && (
        <AporteEditarAccion
          planId={planId}
          aporteId={aporteId}
          estado={aporte.estado}
          plan={aporte.plan}
          motivoRechazo={aporte.motivorechazo}
        />
      )}

      <AporteResumen resumen={aporte.resumen} />

      <div className="grid grid-cols-1 items-stretch gap-6 xl:grid-cols-5">
        <div className="min-w-0 xl:col-span-3">
          <AporteInformacion
            departamento={aporte.departamento}
            responsable={aporte.responsable}
            plan={aporte.plan}
          />
        </div>

        <div className="min-w-0 xl:col-span-2">
          <AporteTimeline
            fechaCreacion={aporte.fechacreacion}
            fechaEnvio={aporte.fechaenvio}
            fechaRevision={aporte.fecharevision}
            estado={aporte.estado}
            motivoRechazo={aporte.motivorechazo}
          />
        </div>
      </div>

      <AporteOfertas key={aporte.aporteid} ofertas={aporte.ofertas ?? []} />
    </PageContainer>
  );
};
