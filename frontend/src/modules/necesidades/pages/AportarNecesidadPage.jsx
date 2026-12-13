import { useParams, useNavigate } from "react-router-dom";
import { AlertCircle, ArrowLeft, RefreshCw } from "lucide-react";

import { useAporteNecesidad } from "./../hooks/useAporteNecesidad.js";

import { AporteNecesidadHeader } from "../components/aportes/AporteNecesidadHeader";

import { AporteNecesidadForm } from "../components/aportes/AporteNecesidadForm";

export const AportarNecesidadPage = () => {
  const { necesidadId } = useParams();
  const navigate = useNavigate();

  const {
    necesidad,
    empleados,
    mode,
    loading,
    saving,
    error,
    guardar,
    refetch,
  } = useAporteNecesidad(necesidadId);

  const volverDetalle = () => {
    navigate(`/necesidades/${necesidadId}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 p-4 sm:p-6">
        <div className="mx-auto max-w-[1600px] animate-pulse space-y-6">
          <div className="h-64 rounded-2xl border border-slate-200 bg-white" />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-2">
              <div className="h-7 w-1/3 rounded-lg bg-slate-200" />

              <div className="h-10 rounded-lg bg-slate-100" />

              {Array.from({ length: 7 }, (_, index) => (
                <div key={index} className="h-16 rounded-xl bg-slate-100" />
              ))}
            </div>

            <div className="h-96 rounded-2xl border border-slate-200 bg-white" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !necesidad) {
    return (
      <div className="flex min-h-[75vh] items-center justify-center bg-slate-50 p-6">
        <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <AlertCircle size={32} />
          </div>

          <h1 className="text-xl font-bold text-slate-800">
            No fue posible cargar la aportación
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-slate-500">
            {error || "No se encontró la necesidad solicitada"}
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              onClick={volverDetalle}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              <ArrowLeft size={17} />
              Volver
            </button>

            <button
              onClick={refetch}
              className="inline-flex items-center gap-2 rounded-xl bg-[#006B45] px-4 py-3 text-sm font-semibold text-white hover:bg-[#005438]"
            >
              <RefreshCw size={17} />
              Reintentar
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6">
      <div className="mx-auto max-w-[1600px] space-y-6">
        <AporteNecesidadHeader necesidad={necesidad} mode={mode} />

        <AporteNecesidadForm
          key={necesidad.miaporte?.aporteid ?? necesidad.necesidadid}
          necesidad={necesidad}
          empleados={empleados}
          mode={mode}
          saving={saving}
          onSubmit={guardar}
          onCancel={volverDetalle}
          onSuccess={volverDetalle}
        />
      </div>
    </div>
  );
};
