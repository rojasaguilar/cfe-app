import { useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogActions,
} from "@mui/material";

import {
  Search,
  Users,
  Check,
  X,
  MapPin,
  CalendarDays,
} from "lucide-react";

const SelectorEmpleadosModal = ({
  oferta,
  empleados,
  seleccionados = [],
  onConfirmar,
  onClose,
}) => {
  const [busqueda, setBusqueda] = useState("");
  const [seleccion, setSeleccion] = useState(
    () => new Set(seleccionados),
  );

  const empleadosFiltrados = empleados.filter((empleado) => {
    const texto = `
      ${empleado.nombres ?? ""}
      ${empleado.apellidos ?? ""}
      ${empleado.rpe ?? ""}
    `.toLowerCase();

    return texto.includes(busqueda.trim().toLowerCase());
  });

  const toggleEmpleado = (empleadoId) => {
    setSeleccion((prev) => {
      const next = new Set(prev);

      if (next.has(empleadoId)) {
        next.delete(empleadoId);
      } else {
        next.add(empleadoId);
      }

      return next;
    });
  };

  const formatFecha = (fecha) =>
    new Date(fecha).toLocaleDateString("es-MX", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });

  return (
    <Dialog
      open
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      aria-labelledby="selector-empleados-title"
    >
      <DialogTitle id="selector-empleados-title">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
              <Users size={22} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Proponer empleados
              </h2>

              <p className="text-xs font-normal text-slate-500">
                Selecciona los participantes de tu departamento
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>
      </DialogTitle>

      <DialogContent dividers>
        {/* Oferta seleccionada */}
        <div className="mb-5 rounded-xl border border-emerald-100
                        bg-emerald-50/60 p-4">
          <p className="text-xs font-semibold uppercase tracking-wider
                        text-emerald-700">
            Oferta seleccionada
          </p>

          <h3 className="mt-1 font-bold text-slate-800">
            {oferta.nombrecurso}
          </h3>

          <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-600">
            <span className="flex items-center gap-1.5">
              <MapPin size={14} />
              {oferta.ubicacion}
            </span>

            <span className="flex items-center gap-1.5">
              <CalendarDays size={14} />
              {formatFecha(oferta.fechainicio)}
              {" — "}
              {formatFecha(oferta.fechatermino)}
            </span>
          </div>
        </div>

        {/* Buscador */}
        <div className="relative">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2
                       text-slate-400"
          />

          <input
            type="search"
            aria-label="Buscar empleados"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por nombre o RPE..."
            className="w-full rounded-xl border border-slate-200
                       py-3 pl-10 pr-4 text-sm outline-none
                       focus:border-emerald-500 focus:ring-2
                       focus:ring-emerald-100"
          />
        </div>

        {/* Resumen */}
        <div className="my-4 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            {empleadosFiltrados.length} empleados encontrados
          </span>

          <span className="rounded-full bg-emerald-100 px-3 py-1
                           text-xs font-semibold text-emerald-800">
            {seleccion.size} seleccionados
          </span>
        </div>

        {/* Lista */}
        <div className="max-h-[350px] space-y-2 overflow-y-auto">
          {empleadosFiltrados.map((empleado) => {
            const checked = seleccion.has(empleado.empleadoid);

            return (
              <button
                type="button"
                key={empleado.empleadoid}
                aria-pressed={checked}
                onClick={() =>
                  toggleEmpleado(empleado.empleadoid)
                }
                className={`flex w-full items-center gap-3 rounded-xl
                            border p-3 text-left transition ${
                  checked
                    ? "border-emerald-300 bg-emerald-50"
                    : "border-slate-200 bg-white hover:bg-slate-50"
                }`}
              >
                <div className="flex h-10 w-10 shrink-0 items-center
                                justify-center rounded-full bg-slate-200
                                text-xs font-bold text-slate-600">
                  {empleado.nombres?.[0]}
                  {empleado.apellidos?.[0]}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-800">
                    {empleado.nombres} {empleado.apellidos}
                  </p>

                  <p className="mt-0.5 text-xs text-slate-500">
                    {empleado.rpe
                      ? `RPE: ${empleado.rpe}`
                      : "Empleado del departamento"}
                  </p>
                </div>

                <div
                  className={`flex h-5 w-5 shrink-0 items-center
                              justify-center rounded-md border ${
                    checked
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : "border-slate-300 bg-white"
                  }`}
                >
                  {checked && <Check size={14} />}
                </div>
              </button>
            );
          })}

          {empleadosFiltrados.length === 0 && (
            <p className="py-8 text-center text-sm text-slate-400">
              No se encontraron empleados.
            </p>
          )}
        </div>
      </DialogContent>

      <DialogActions>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg px-4 py-2.5 text-sm font-medium
                     text-slate-600 hover:bg-slate-100"
        >
          Cancelar
        </button>

        <button
          type="button"
          onClick={() => onConfirmar([...seleccion])}
          className="rounded-lg bg-emerald-700 px-5 py-2.5
                     text-sm font-semibold text-white hover:bg-emerald-800"
        >
          Confirmar selección ({seleccion.size})
        </button>
      </DialogActions>
    </Dialog>
  );
};

export default SelectorEmpleadosModal;