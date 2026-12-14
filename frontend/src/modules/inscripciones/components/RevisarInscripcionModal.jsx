import { useEffect, useRef, useState } from "react";

import {
  X,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  HelpCircle,
  ClipboardCheck,
  ShieldCheck,
  CalendarDays,
  MapPin,
  Monitor,
} from "lucide-react";

import {
  ModalidadesKardex,
} from "../constants/inscripcion.constants.js";

import {
  formatearFecha,
} from "../utils/formatoInscripcion.js";

const CoincidenciaBadge = ({
  titulo,
  coincide,
}) => {
  const Icon =
    coincide === true
      ? CheckCircle2
      : coincide === false
        ? XCircle
        : HelpCircle;

  const estilo =
    coincide === true
      ? "bg-emerald-50 text-emerald-700"
      : coincide === false
        ? "bg-red-50 text-red-700"
        : "bg-slate-100 text-slate-500";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium ${estilo}`}
    >
      <Icon size={14} />

      {titulo}
    </span>
  );
};

const OfertaCandidataCard = ({
  oferta,
  seleccionada,
  onSeleccionar,
}) => {
  const modalidadValida =
    ModalidadesKardex.includes(oferta.modalidad);

  return (
    <label
      className={`block rounded-xl border p-4 transition ${
        !modalidadValida
          ? "cursor-not-allowed border-slate-200 bg-slate-50 opacity-70"
          : seleccionada
            ? "cursor-pointer border-emerald-500 bg-emerald-50/40 ring-2 ring-emerald-100"
            : "cursor-pointer border-slate-200 bg-white hover:border-emerald-300"
      }`}
    >
      <div className="flex items-start gap-3">
        <input
          type="radio"
          name="oferta-candidata"
          value={oferta.ofertaId}
          checked={seleccionada}
          disabled={!modalidadValida}
          onChange={() =>
            onSeleccionar(oferta.ofertaId)
          }
          className="mt-1 h-4 w-4 accent-emerald-700"
        />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-bold text-slate-800">
              Oferta #{oferta.consecutivo ?? "—"}
            </span>

            <span
              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                oferta.planificado
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-amber-100 text-amber-700"
              }`}
            >
              {oferta.planificado
                ? "Planificado"
                : "No planificado"}
            </span>
          </div>

          <div className="mt-3 space-y-2 text-xs text-slate-600">
            <p className="flex items-center gap-2">
              <CalendarDays
                size={15}
                className="text-slate-400"
              />

              {formatearFecha(oferta.fechaInicio)}
              {" — "}
              {formatearFecha(oferta.fechaTermino)}
            </p>

            <p className="flex items-center gap-2">
              <MapPin
                size={15}
                className="text-slate-400"
              />

              {oferta.ubicacion || "Sin ubicación"}
            </p>

            <p className="flex items-center gap-2">
              <Monitor
                size={15}
                className="text-slate-400"
              />

              {oferta.modalidad || "Sin modalidad"}
            </p>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <CoincidenciaBadge
              titulo="Fechas"
              coincide={oferta.coincidencias?.fechas}
            />

            <CoincidenciaBadge
              titulo="Ubicación"
              coincide={oferta.coincidencias?.ubicacion}
            />

            <CoincidenciaBadge
              titulo="Modalidad"
              coincide={oferta.coincidencias?.modalidad}
            />
          </div>

          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 border-t border-slate-200 pt-3 text-xs text-slate-500">
            <span>
              Capacidad: {oferta.capacidad ?? "—"}
            </span>

            <span>
              Inscritos: {oferta.inscritos ?? "—"}
            </span>

            <span>
              Estado: {oferta.estadoOferta ?? "—"}
            </span>
          </div>

          {!modalidadValida && (
            <p className="mt-3 flex items-center gap-2 text-xs font-semibold text-red-700">
              <AlertTriangle size={15} />

              Modalidad incompatible con kardex.
            </p>
          )}
        </div>
      </div>
    </label>
  );
};

export const RevisarInscripcionModal = ({
  curso,
  empleado,
  decision,
  onResolver,
  onClose,
}) => {
  const dialogRef = useRef(null);

  const ofertas = empleado.ofertasCandidatas ?? [];

  const [ofertaId, setOfertaId] = useState(
    decision?.ofertaId ??
      empleado.ofertaId ??
      "",
  );

  const [
    aceptarNoPlanificado,
    setAceptarNoPlanificado,
  ] = useState(
    decision?.aceptarNoPlanificado ?? false,
  );

  const [
    aceptarDiscrepancias,
    setAceptarDiscrepancias,
  ] = useState(
    decision?.aceptarDiscrepancias ?? false,
  );

  const [error, setError] = useState(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog?.open) {
        dialog.close();
      }
    };
  }, []);

  const ofertaSeleccionada = ofertas.find(
    (oferta) => oferta.ofertaId === ofertaId,
  );

  const requiereAutorizacionNoPlanificado =
    ofertaSeleccionada?.planificado === false;

  const requiereAutorizacionDiscrepancias =
    Object.values(
      ofertaSeleccionada?.coincidencias ?? {},
    ).some((coincide) => coincide === false);

  const modalidadValida =
    ModalidadesKardex.includes(
      ofertaSeleccionada?.modalidad,
    );

  const puedeResolver =
    Boolean(ofertaSeleccionada) &&
    modalidadValida &&
    (!requiereAutorizacionNoPlanificado ||
      aceptarNoPlanificado) &&
    (!requiereAutorizacionDiscrepancias ||
      aceptarDiscrepancias);

  const seleccionarOferta = (nuevoOfertaId) => {
    setOfertaId(nuevoOfertaId);
    setAceptarNoPlanificado(false);
    setAceptarDiscrepancias(false);
    setError(null);
  };

  const handleResolver = () => {
    if (!puedeResolver) return;

    try {
      onResolver(empleado.analisisId, {
        ofertaId,
        aceptarNoPlanificado:
          requiereAutorizacionNoPlanificado &&
          aceptarNoPlanificado,
        aceptarDiscrepancias:
          requiereAutorizacionDiscrepancias &&
          aceptarDiscrepancias,
      });

      onClose();
    } catch (error) {
      setError(
        error.message ??
          "No fue posible resolver la inscripción.",
      );
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="titulo-revision-inscripcion"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-3xl overflow-hidden rounded-2xl border border-slate-200 bg-white p-0 shadow-2xl backdrop:bg-slate-900/50"
    >
      <div className="flex max-h-[90vh] flex-col">
        <header className="flex shrink-0 items-start gap-4 border-b border-slate-200 px-6 py-5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
            <ClipboardCheck size={25} />
          </div>

          <div className="min-w-0 flex-1">
            <h2
              id="titulo-revision-inscripcion"
              className="text-lg font-bold text-slate-800"
            >
              Revisar inscripción
            </h2>

            <p className="mt-1 text-sm text-slate-600">
              {empleado.nombres} {empleado.apellidos}
              {" · "}
              {empleado.rpe}
            </p>

            <p className="mt-1 text-xs text-slate-400">
              {curso.codigoCurso} — {curso.nombreCurso}
            </p>
          </div>

          <button
            type="button"
            aria-label="Cerrar revisión"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={21} />
          </button>
        </header>

        <div className="space-y-6 overflow-y-auto p-6">
          <section className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <h3 className="text-sm font-semibold text-slate-800">
              Programación original del CSV
            </h3>

            <div className="mt-4 grid grid-cols-2 gap-4">
              {[
                {
                  titulo: "Fecha de inicio",
                  valor: formatearFecha(
                    curso.fechaInicio,
                  ),
                },
                {
                  titulo: "Fecha de término",
                  valor: formatearFecha(
                    curso.fechaTerminoProgramada,
                  ),
                },
                {
                  titulo: "Ubicación",
                  valor: curso.ubicacion,
                },
                {
                  titulo: "Modalidad",
                  valor: curso.modalidadCSV,
                },
              ].map((campo) => (
                <div key={campo.titulo}>
                  <p className="text-xs text-slate-500">
                    {campo.titulo}
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-700">
                    {campo.valor || "Sin definir"}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {empleado.incidencias?.length > 0 && (
            <section className="rounded-xl border border-amber-200 bg-amber-50 p-4">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-amber-900">
                <AlertTriangle size={18} />

                Incidencias detectadas
              </h3>

              <ul className="mt-3 space-y-2">
                {empleado.incidencias.map(
                  (incidencia, index) => (
                    <li
                      key={`${incidencia.codigo}-${index}`}
                      className="text-xs leading-relaxed text-amber-800"
                    >
                      • {incidencia.mensaje}
                    </li>
                  ),
                )}
              </ul>
            </section>
          )}

          <section>
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-slate-800">
                Ofertas candidatas
              </h3>

              <span className="text-xs text-slate-500">
                {ofertas.length} disponibles
              </span>
            </div>

            <p className="mt-1 text-xs text-slate-500">
              Selecciona la oferta a la que se vinculará
              la inscripción del empleado.
            </p>

            <div className="mt-4 space-y-3">
              {ofertas.map((oferta) => (
                <OfertaCandidataCard
                  key={oferta.ofertaId}
                  oferta={oferta}
                  seleccionada={
                    ofertaId === oferta.ofertaId
                  }
                  onSeleccionar={seleccionarOferta}
                />
              ))}

              {!ofertas.length && (
                <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
                  No existen ofertas disponibles para
                  resolver esta inscripción.
                </div>
              )}
            </div>
          </section>

          {ofertaSeleccionada && (
            <section className="space-y-3">
              {requiereAutorizacionNoPlanificado && (
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
                  <input
                    type="checkbox"
                    checked={aceptarNoPlanificado}
                    onChange={(event) =>
                      setAceptarNoPlanificado(
                        event.target.checked,
                      )
                    }
                    className="mt-0.5 h-4 w-4 accent-amber-600"
                  />

                  <div>
                    <p className="text-sm font-semibold text-amber-900">
                      Autorizar inscripción no planificada
                    </p>

                    <p className="mt-1 text-xs leading-relaxed text-amber-700">
                      El empleado no fue contemplado en
                      una aportación aprobada para esta
                      oferta.
                    </p>
                  </div>
                </label>
              )}

              {requiereAutorizacionDiscrepancias && (
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4">
                  <input
                    type="checkbox"
                    checked={aceptarDiscrepancias}
                    onChange={(event) =>
                      setAceptarDiscrepancias(
                        event.target.checked,
                      )
                    }
                    className="mt-0.5 h-4 w-4 accent-blue-600"
                  />

                  <div>
                    <p className="text-sm font-semibold text-blue-900">
                      Autorizar discrepancias
                    </p>

                    <p className="mt-1 text-xs leading-relaxed text-blue-700">
                      Acepto las diferencias detectadas
                      entre la programación del archivo
                      y la oferta seleccionada.
                    </p>
                  </div>
                </label>
              )}
            </section>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              {error}
            </div>
          )}
        </div>

        <footer className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
          <span className="flex items-center gap-1.5 text-xs text-slate-500">
            <ShieldCheck size={16} />

            Aún no se registrará en kardex.
          </span>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancelar
            </button>

            <button
              type="button"
              disabled={!puedeResolver}
              onClick={handleResolver}
              className="flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <CheckCircle2 size={17} />

              Resolver e incluir
            </button>
          </div>
        </footer>
      </div>
    </dialog>
  );
};