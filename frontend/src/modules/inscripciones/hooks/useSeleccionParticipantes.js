import { useState } from "react";

export const useSeleccionParticipantes = () => {
  const [seleccion, setSeleccion] = useState(new Set());

  const toggleEmpleado = (empleado) => {
    if (!empleado.puedeInscribir) return;

    setSeleccion((prev) => {
      const next = new Set(prev);

      if (next.has(empleado.empleadoId)) {
        next.delete(empleado.empleadoId);
      } else {
        next.add(empleado.empleadoId);
      }

      return next;
    });
  };

  const seleccionarTodos = (empleados) => {
    setSeleccion((prev) => {
      const next = new Set(prev);

      empleados
        .filter((empleado) => empleado.puedeInscribir)
        .forEach((empleado) => {
          next.add(empleado.empleadoId);
        });

      return next;
    });
  };

  const deseleccionarTodos = (empleados) => {
    setSeleccion((prev) => {
      const next = new Set(prev);

      empleados.forEach((empleado) => {
        next.delete(empleado.empleadoId);
      });

      return next;
    });
  };

  const limpiarSeleccion = () => {
    setSeleccion(new Set());
  };

  const conservarElegibles = (empleados) => {
    const elegibles = new Set(
      empleados
        .filter((empleado) => empleado.puedeInscribir)
        .map((empleado) => empleado.empleadoId),
    );

    setSeleccion((prev) => {
      return new Set(
        [...prev].filter((id) => elegibles.has(id)),
      );
    });
  };

  return {
    seleccion,
    empleadosSeleccionados: [...seleccion],
    totalSeleccionados: seleccion.size,
    toggleEmpleado,
    seleccionarTodos,
    deseleccionarTodos,
    limpiarSeleccion,
    conservarElegibles,
  };
};