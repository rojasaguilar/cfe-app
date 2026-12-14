const crearClaveGrupo = (participante) => {
  return JSON.stringify([
    participante.codigoCurso,
    participante.fechaInicio,
    participante.fechaTerminoProgramada,
    participante.modalidad,
    participante.ubicacion,
  ]);
};

export const agruparParticipantes = (participantes) => {
  const grupos = new Map();

  for (const participante of participantes) {
    const clave = crearClaveGrupo(participante);

    if (!grupos.has(clave)) {
      grupos.set(clave, {
        codigoCurso: participante.codigoCurso,
        fechaInicio: participante.fechaInicio,
        fechaTerminoProgramada:
          participante.fechaTerminoProgramada,
        modalidad: participante.modalidad,
        ubicacion: participante.ubicacion,
        empleados: [],
      });
    }

    grupos.get(clave).empleados.push({
      rpe: participante.rpe,
    });
  }

  return Array.from(grupos.values());
};