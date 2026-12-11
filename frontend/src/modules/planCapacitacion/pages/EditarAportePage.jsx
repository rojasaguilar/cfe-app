import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  Loader2,
  AlertCircle,
  LockKeyhole,
  PencilLine,
} from "lucide-react";

import { useAuth } from "./../../../context/AuthContext.jsx";
import { useEditAporte } from "./../../aportes/hooks/useEditAporte.js";

import { AporteBuilder } from "./../../aportes/components/AporteBuilder.jsx";

// import { OfertaCursosTable } from "./../components/OfertaCursosTable.jsx";
import { updateAporte } from "./../plan.service.js";
import AporteCatalogo from "../../aportes/components/AporteCataologo.jsx";

export const EditAportePage = () => {
  const { planId, aporteId } = useParams();

  const navigate = useNavigate();

  const { user, isLoading: authLoading } = useAuth();

  const { aporte, ofertas, empleados, loading, error } = useEditAporte(
    planId,
    aporteId,
  );

  const detallePath = `/planes-capacitacion/${planId}/aportes/${aporteId}`;

  const handleUpdate = async (planId, data) => {
    return await updateAporte(planId, aporteId, data);
  };

  const handleCancel = () => {
    navigate(detallePath);
  };

  const handleSuccess = () => {
    navigate(detallePath, {
      replace: true,
    });
  };

  // ==========================================
  // ESTADO DE CARGA
  // ==========================================

  if (loading || authLoading) {
    return (
      <PageContainer>
        <div className="flex min-h-[400px] flex-col items-center justify-center gap-4">
          <Loader2 size={36} className="animate-spin text-emerald-700" />

          <div className="text-center">
            <h2 className="font-semibold text-slate-800">
              Preparando aportación
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Cargando cursos, empleados y asignaciones existentes...
            </p>
          </div>
        </div>
      </PageContainer>
    );
  }

  // ==========================================
  // ERROR DE CARGA
  // ==========================================

  if (error || !aporte) {
    return (
      <PageContainer>
        <EstadoPagina
          icon={AlertCircle}
          title="No se pudo cargar la aportación"
          description={error || "La aportación no está disponible."}
          detallePath={detallePath}
          type="error"
        />
      </PageContainer>
    );
  }

  // ==========================================
  // VALIDACIONES DE EDICIÓN
  // ==========================================

  const isJefe = user?.user?.rol === "jefe-departamento";

  const isEstadoEditable = ["BORRADOR", "RECHAZADA"].includes(aporte.estado);

  const isPlanDisponible =
    aporte.plan?.estado === "ABIERTO" &&
    new Date(aporte.plan?.validohasta).getTime() > Date.now();

  const canEdit = isJefe && isEstadoEditable && isPlanDisponible;

  if (!canEdit) {
    let description = "";

    if (!isJefe) {
      description = "No tienes permisos para editar esta aportación.";
    } else if (!isEstadoEditable) {
      description = `No es posible editar una aportación en estado ${aporte.estado}.`;
    } else if (!isPlanDisponible) {
      description = "El periodo de recepción de aportaciones ha finalizado.";
    }

    return (
      <PageContainer>
        <EstadoPagina
          icon={LockKeyhole}
          title="Edición no disponible"
          description={description}
          detallePath={detallePath}
        />
      </PageContainer>
    );
  }

  // ==========================================
  // TRANSFORMAR ASIGNACIONES EXISTENTES
  // ==========================================

  const initialAportacion = (aporte.ofertas ?? []).map((oferta) => ({
    ofertaId: oferta.ofertaid,

    empleados: (oferta.empleados ?? []).map((empleado) => empleado.empleadoid),
  }));

  const cursos = ofertas;

  const cenacs = [
    ...new Set(
      cursos.flatMap((curso) =>
        (curso.ofertas ?? []).map((oferta) => oferta.cenac).filter(Boolean),
      ),
    ),
  ].sort();

  const renderOfertas = ({ onSeleccionarOferta, getEmpleadosPropuestos }) => (
    <AporteCatalogo
      cursos={cursos}
      cenacs={cenacs}
      onSeleccionarOferta={onSeleccionarOferta}
      getEmpleadosPropuestos={getEmpleadosPropuestos}
    />
  );

  // ==========================================
  // RENDERIZADO
  // ==========================================

  return (
    <PageContainer>
      {/* NAVEGACIÓN */}

      <Link
        to={detallePath}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-emerald-700"
      >
        <ArrowLeft size={17} />
        Volver al detalle
      </Link>

      {/* ENCABEZADO */}

      <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <PencilLine size={24} />
          </div>

          <div className="flex-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              Plan de capacitación
            </span>

            <h1 className="mt-1 text-2xl font-bold text-slate-900">
              {aporte.estado === "RECHAZADA"
                ? "Corregir aportación"
                : "Editar aportación"}
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Departamento: {aporte.departamento?.nombre}
            </p>
          </div>

          <span
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
              aporte.estado === "RECHAZADA"
                ? "border-red-200 bg-red-50 text-red-700"
                : "border-blue-200 bg-blue-50 text-blue-700"
            }`}
          >
            {aporte.estado}
          </span>
        </div>
      </header>

      {/* MOTIVO DE RECHAZO */}

      {aporte.estado === "RECHAZADA" && (
        <section className="overflow-hidden rounded-2xl border border-red-200 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-red-100 bg-red-50 px-5 py-4">
            <AlertCircle size={20} className="shrink-0 text-red-600" />

            <h2 className="text-sm font-semibold text-red-800">
              Observaciones del área de capacitación
            </h2>
          </div>

          <div className="space-y-3 p-5">
            <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700">
              {aporte.motivorechazo}
            </p>

            <p className="text-xs leading-relaxed text-slate-500">
              Realiza las correcciones correspondientes antes de volver a enviar
              la aportación.
            </p>
          </div>
        </section>
      )}

      {/* CONSTRUCTOR DE APORTACIONES */}

      <AporteBuilder
        key={`${planId}:${aporteId}`}
        planId={planId}
        mode="edit"
        ofertas={ofertas}
        empleados={empleados}
        initialAportacion={initialAportacion}
        renderOfertas={renderOfertas}
        onSubmit={handleUpdate}
        onCancel={handleCancel}
        onSuccess={handleSuccess}
      />
    </PageContainer>
  );
};

// ==========================================
// COMPONENTES AUXILIARES
// ==========================================

const PageContainer = ({ children }) => (
  <main className="min-h-full bg-slate-50/70">
    <div className="mx-auto max-w-[1600px] space-y-6 p-4 sm:p-6 lg:p-8">
      {children}
    </div>
  </main>
);

const EstadoPagina = ({
  icon: Icon,
  title,
  description,
  detallePath,
  type = "warning",
}) => (
  <div className="flex min-h-[400px] items-center justify-center">
    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
      <div
        className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ${
          type === "error"
            ? "bg-red-50 text-red-600"
            : "bg-amber-50 text-amber-600"
        }`}
      >
        <Icon size={30} />
      </div>

      <h2 className="mt-5 text-lg font-semibold text-slate-900">{title}</h2>

      <p className="mt-2 text-sm leading-relaxed text-slate-500">
        {description}
      </p>

      <Link
        to={detallePath}
        className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-[#006B45] px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
      >
        <ArrowLeft size={16} />
        Volver a la aportación
      </Link>
    </div>
  </div>
);
