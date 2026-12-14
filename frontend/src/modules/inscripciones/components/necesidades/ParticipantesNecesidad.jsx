import { useState, useMemo } from "react";

import {
  Search,
  Users,
  CheckSquare,
  SearchX,
} from "lucide-react";

import {
  DepartamentoParticipantes,
} from "./DepartamentoParticipantes";

import {
  normalizarBusqueda,
} from "../../utils/formatoInscripcion.js";

export const ParticipantesNecesidad = ({
  departamentos,
  seleccion,
  onToggle,
  onSeleccionarTodos,
  onDeseleccionarTodos,
  onLimpiar,
  disabled,
}) => {
  const [busqueda, setBusqueda] = useState("");
  const [filtro, setFiltro] = useState("TODOS");

  const departamentosFiltrados = useMemo(() => {
    const termino = normalizarBusqueda(busqueda);

    return departamentos
      .map((departamento) => ({
        ...departamento,

        empleados: departamento.empleados.filter(
          (empleado) => {
            const texto = normalizarBusqueda(
              [
                empleado.nombres,
                empleado.apellidos,
                empleado.rpe,
                empleado.rtt,
                empleado.puesto,
                departamento.nombre,
              ]
                .filter(Boolean)
                .join(" "),
            );

            const coincideBusqueda =
              !termino || texto.includes(termino);

            const coincideFiltro =
              filtro === "TODOS" ||
              (filtro === "DISPONIBLES"
                ? empleado.puedeInscribir
                : empleado.estadoInscripcion === filtro);

            return coincideBusqueda && coincideFiltro;
          },
        ),
      }))
      .filter(
        (departamento) => departamento.empleados.length > 0,
      );
  }, [departamentos, busqueda, filtro]);

  const empleadosVisibles =
    departamentosFiltrados.flatMap(
      (departamento) => departamento.empleados,
    );

  const elegiblesVisibles = empleadosVisibles.filter(
    (empleado) => empleado.puedeInscribir,
  );

  const todosSeleccionados =
    elegiblesVisibles.length > 0 &&
    elegiblesVisibles.every((empleado) =>
      seleccion.has(empleado.empleadoId),
    );

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-center gap-3">
        <Users size={23} className="text-emerald-600" />

        <div>
          <h2 className="font-bold text-slate-900">
            Participantes propuestos
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Selecciona los empleados que deseas inscribir.
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar nombre, RPE o puesto..."
            aria-label="Buscar participantes"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-emerald-500"
          />
        </div>

        <select
          value={filtro}
          onChange={(e) => setFiltro(e.target.value)}
          aria-label="Filtrar participantes"
          className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500"
        >
          <option value="TODOS">Todos</option>
          <option value="DISPONIBLES">Disponibles</option>
          <option value="INSCRITO">Inscritos</option>
          <option value="PENDIENTE">Pendientes</option>
          <option value="NO_ELEGIBLE">No elegibles</option>
        </select>
      </div>

      <div className="my-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-emerald-50 px-4 py-3">
        <span className="text-sm font-semibold text-emerald-800">
          {seleccion.size} empleados seleccionados
        </span>

        <div className="flex flex-wrap gap-4">
          <button
            type="button"
            disabled={
              disabled || elegiblesVisibles.length === 0
            }
            onClick={() =>
              todosSeleccionados
                ? onDeseleccionarTodos(elegiblesVisibles)
                : onSeleccionarTodos(elegiblesVisibles)
            }
            className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 disabled:opacity-40"
          >
            <CheckSquare size={16} />

            {todosSeleccionados
              ? "Deseleccionar visibles"
              : "Seleccionar visibles"}
          </button>

          {seleccion.size > 0 && (
            <button
              type="button"
              onClick={onLimpiar}
              disabled={disabled}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800 disabled:opacity-40"
            >
              Limpiar
            </button>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {departamentosFiltrados.map((departamento) => (
          <DepartamentoParticipantes
            key={departamento.departamentoId}
            departamento={departamento}
            seleccion={seleccion}
            onToggle={onToggle}
            onSeleccionarTodos={onSeleccionarTodos}
            onDeseleccionarTodos={onDeseleccionarTodos}
            disabled={disabled}
          />
        ))}

        {departamentosFiltrados.length === 0 && (
          <div className="flex flex-col items-center py-12 text-center text-slate-400">
            <SearchX size={32} />

            <p className="mt-3 text-sm">
              No se encontraron participantes.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};