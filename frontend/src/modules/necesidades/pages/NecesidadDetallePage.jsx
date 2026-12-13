import { Link, useParams } from "react-router-dom";

import { AlertCircle, RefreshCw, ArrowLeft } from "lucide-react";

import { useAuth } from "./../../../context/AuthContext.jsx";

import { useNecesidadDetalle } from "./../hooks/useNecesidadDetalle.js";

import { NecesidadDetalleHeader } from "./../components/detalle/NecesidadDetalleHeader.jsx";
import { NecesidadResumen } from "../components/detalle/NecesidadResumen.jsx";
import { NecesidadInformacion } from "../components/detalle/NecesidadInformacion.jsx";
import { NecesidadTimeline } from "../components/detalle/NecesidadTimeline.jsx";
import { NecesidadCursos } from "../components/detalle/NecesidadCursos.jsx";
import { NecesidadEmpleados } from "../components/detalle/NecesidadEmpleados.jsx";
import { NecesidadAcciones } from "../components/detalle/NecesidadAcciones.jsx";
import { NecesidadDetalleSkeleton } from "../components/detalle/NecesidadDetalleSkeleton.jsx";
import { NecesidadAccionesJefe } from "../components/aportes/NecesidadAccionesJefe.jsx";

const PageContainer = ({ children }) => (
  <main className="min-h-full bg-slate-50/70">
    <div className="mx-auto max-w-[1600px] space-y-7 p-4 sm:p-6 lg:p-8">
      {children}
    </div>
  </main>
);

const NecesidadDetalleError = ({ message, onRetry }) => (
  <section className="flex flex-col items-center rounded-2xl border border-red-200 bg-white p-12 text-center">
    <div className="rounded-2xl bg-red-50 p-4 text-red-600">
      <AlertCircle size={32} />
    </div>

    <h2 className="mt-5 text-lg font-semibold text-slate-900">
      No se pudo consultar la necesidad
    </h2>

    <p className="mt-2 max-w-md text-sm text-slate-500">
      {message || "La necesidad no está disponible."}
    </p>

    <div className="mt-6 flex flex-wrap justify-center gap-3">
      <Link
        to="/necesidades"
        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-600"
      >
        <ArrowLeft size={17} />
        Volver
      </Link>

      <button
        type="button"
        onClick={onRetry}
        className="inline-flex items-center gap-2 rounded-xl bg-[#006B45] px-5 py-3 text-sm font-semibold text-white"
      >
        <RefreshCw size={17} />
        Reintentar
      </button>
    </div>
  </section>
);

export const NecesidadDetallePage = () => {
  const { necesidadId } = useParams();

  const { user, isLoading: authLoading } = useAuth();

  const { necesidad, loading, error, refetch } =
    useNecesidadDetalle(necesidadId);

  const isAdmin = user?.user?.rol === "administrador";
  const isJefe = user?.user?.rol === "jefe-departamento";

  if (loading || authLoading) {
    return (
      <PageContainer>
        <NecesidadDetalleSkeleton />
      </PageContainer>
    );
  }

  if (error || !necesidad) {
    return (
      <PageContainer>
        <NecesidadDetalleError message={error} onRetry={refetch} />
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <NecesidadDetalleHeader necesidad={necesidad} />

      {isAdmin && (
        <NecesidadAcciones
          key={necesidad.necesidadid}
          necesidad={necesidad}
          onSuccess={refetch}
        />
      )}
      
      {isJefe && <NecesidadAccionesJefe necesidad={necesidad} />}

      <NecesidadResumen necesidad={necesidad} />

      <div className="grid grid-cols-1 items-stretch gap-6 xl:grid-cols-5">
        <div className="min-w-0 xl:col-span-3">
          <NecesidadInformacion necesidad={necesidad} />
        </div>

        <div className="min-w-0 xl:col-span-2">
          <NecesidadTimeline necesidad={necesidad} />
        </div>
      </div>

      <NecesidadCursos
        cursos={necesidad.cursos ?? []}
        cursoAsignadoId={necesidad.cursoasignadoid}
        cursoAsignado={necesidad.cursoasignado}
      />

      <NecesidadEmpleados empleados={necesidad.empleados ?? []} />
    </PageContainer>
  );
};
