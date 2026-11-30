export const isOfertaLlena = (oferta) => {
  const { inscritos, capacidad, lleno } = oferta;

  return (
    lleno === true ||
    (
      Number.isFinite(capacidad) &&
      Number.isFinite(inscritos) &&
      inscritos >= capacidad
    )
  );
};

export const separarOfertas = (cursos = []) => {
  const disponibles = [];
  const llenos = [];

  let totalDisponibles = 0;
  let totalLlenos = 0;

  for (const curso of cursos) {
    const ofertasDisponibles = [];
    const ofertasLlenas = [];

    for (const oferta of curso.ofertas) {
      if (isOfertaLlena(oferta)) {
        ofertasLlenas.push(oferta);
        totalLlenos++;
      } else {
        ofertasDisponibles.push(oferta);
        totalDisponibles++;
      }
    }

    if (ofertasDisponibles.length > 0) {
      disponibles.push({
        ...curso,
        ofertas: ofertasDisponibles,
      });
    }

    if (ofertasLlenas.length > 0) {
      llenos.push({
        ...curso,
        ofertas: ofertasLlenas,
      });
    }
  }

  return {
    disponibles,
    llenos,
    totalDisponibles,
    totalLlenos,
  };
};