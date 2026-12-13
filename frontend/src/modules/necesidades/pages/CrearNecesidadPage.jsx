import { Link, useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  ClipboardPlus,
  AlertCircle,
  RefreshCw,
  ShieldAlert,
} from "lucide-react";

import { useAuth } from "../../../context/AuthContext.jsx";

import { crearNecesidad } from "./../necesidades.service.js";
import { useNecesidadCatalogos } from "./../hooks/useNecesidadCatalogos.js";
import { NecesidadForm } from "./../components/form/NecesidadForm.jsx";

const LIST_PATH = "/necesidades";

const PageContainer = ({ children }) => (
  <main className="min-h-screen bg-slate-50/80">
    <div className="mx-auto max-w-[1440px] space-y-6 p-4 sm:p-6 lg:p-8">
      {children}
    </div>
  </main>
);

export const CrearNecesidadPage = () => {
  const navigate = useNavigate();

  const { user, isLoading: authLoading } = useAuth();

  if (authLoading) {
    return (
      <PageContainer>
        <CrearNecesidadSkeleton />
      </PageContainer>
    );
  }

  if (user?.user?.rol !== "jefe-departamento") {
    return (
      <PageContainer>
        <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
          <div className="rounded-2xl bg-amber-50 p-4 text-amber-600">
            <ShieldAlert size={32} />
          </div>

          <h1 className="mt-5 text-lg font-semibold text-slate-900">
            Acceso restringido
          </h1>

          <p className="mt-2 max-w-md text-sm text-slate-500">
            Solamente los jefes de departamento pueden registrar necesidades de
            capacitación.
          </p>

          <Link
            to={LIST_PATH}
            className="mt-6 rounded-xl bg-[#006B45] px-5 py-3 text-sm font-medium text-white"
          >
            Volver a necesidades
          </Link>
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <Link
        to={LIST_PATH}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-[#006B45]"
      >
        <ArrowLeft size={17} />
        Volver a necesidades
      </Link>

      <header className="relative overflow-hidden rounded-2xl bg-[#006B45] p-6 text-white sm:p-8">
        <div className="pointer-events-none absolute -right-20 -top-32 h-96 w-96 rounded-full border-[50px] border-white/5" />

        <div className="relative flex items-start gap-4">
          <div className="hidden rounded-2xl border border-white/20 bg-white/10 p-4 sm:block">
            <ClipboardPlus size={30} />
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-200">
              Gestión de capacitación
            </p>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Nueva necesidad de capacitación
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-emerald-100">
              Identifica las necesidades de formación de tu departamento,
              selecciona a los empleados que requieren capacitación y, si lo
              consideras necesario, sugiere cursos para atenderlas.
            </p>
          </div>
        </div>
      </header>

      <CrearNecesidadContenido
        onCancel={() => navigate(LIST_PATH)}
        onSuccess={() => navigate(LIST_PATH, { replace: true })}
      />
    </PageContainer>
  );
};

const CrearNecesidadContenido = ({ onCancel, onSuccess }) => {
  const { empleados, cursos, loading, error, refetch } =
    useNecesidadCatalogos();

  if (loading) {
    return <CrearNecesidadSkeleton />;
  }

  if (error) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-red-200 bg-white px-6 py-14 text-center">
        <div className="rounded-2xl bg-red-50 p-4 text-red-600">
          <AlertCircle size={30} />
        </div>

        <h2 className="mt-5 font-semibold text-slate-900">
          No se pudo cargar el formulario
        </h2>

        <p className="mt-2 max-w-md text-sm text-slate-500">{error}</p>

        <button
          type="button"
          onClick={refetch}
          className="mt-6 flex items-center gap-2 rounded-xl bg-[#006B45] px-5 py-3 text-sm font-medium text-white"
        >
          <RefreshCw size={16} />
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <NecesidadForm
      mode="create"
      empleados={empleados}
      cursos={cursos}
      onSubmit={crearNecesidad}
      onCancel={onCancel}
      onSuccess={onSuccess}
    />
  );
};

const CrearNecesidadSkeleton = () => (
  <div
    role="status"
    aria-label="Cargando formulario"
    className="grid animate-pulse grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_340px]"
  >
    <div className="space-y-6">
      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
        <div className="h-5 w-48 rounded bg-slate-200" />
        <div className="h-3 w-64 max-w-full rounded bg-slate-100" />
        <div className="h-32 rounded-xl bg-slate-100" />
      </div>

      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
        <div className="h-5 w-40 rounded bg-slate-200" />
        <div className="h-10 rounded-xl bg-slate-100" />

        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="h-16 rounded-xl bg-slate-100" />
        ))}
      </div>
    </div>

    <div className="h-96 rounded-2xl border border-slate-200 bg-white p-6">
      <div className="h-5 w-40 rounded bg-slate-200" />

      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="h-24 rounded-xl bg-slate-100" />
        <div className="h-24 rounded-xl bg-slate-100" />
      </div>

      <div className="mt-6 space-y-3">
        <div className="h-4 rounded bg-slate-100" />
        <div className="h-4 rounded bg-slate-100" />
        <div className="h-12 rounded-xl bg-slate-200" />
        <div className="h-12 rounded-xl bg-slate-100" />
      </div>
    </div>
  </div>
);
