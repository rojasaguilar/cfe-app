export const construirResumenDepartamentos = ({
  capacitacion = [],
  creditos = [],
  plantilla = [],
  programacion = [],
}) => {
  const departamentos = new Map();

  const grupos = {
    capacitacion,
    creditos,
    plantilla,
    programacion,
  };

  for (const [grupo, registros] of Object.entries(grupos)) {
    for (const registro of registros) {
      const {
        departamentoId,
        departamento,
        ...metricas
      } = registro;

      if (!departamentos.has(departamentoId)) {
        departamentos.set(departamentoId, {
          departamentoId,
          departamento: departamento ?? "SIN DEPARTAMENTO",
          capacitacion: null,
          creditos: null,
          plantilla: null,
          programacion: null,
        });
      }

      departamentos.get(departamentoId)[grupo] = metricas;
    }
  }

  return [...departamentos.values()].sort((a, b) =>
    a.departamento.localeCompare(
      b.departamento,
      "es-MX",
    ),
  );
};