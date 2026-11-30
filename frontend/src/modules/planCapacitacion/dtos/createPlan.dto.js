import { z } from "zod";

const modalidades = [
  "PRESENCIAL",
  "DISTANCIA (S)",
  "DISTANCIA (A)",
  "VIDEOCONFERENCIA (S)",
  "B-LEARNING (S)",
  "SITIO",
  "MIXTO (VIDEOCONF / DISTANCIA) (S)",
];

const modalidadSchema = z.preprocess(
  (value) =>
    typeof value === "string"
      ? value.trim().toUpperCase().replace(/\s+/g, " ")
      : value,
  z.enum(modalidades).nullable(),
);

const ofertaSchema = z
  .strictObject({
    consecutivo: z.number().int().positive().max(2147483647),

    cenac: z
      .string()
      .trim()
      .min(1, "El CENAC es obligatorio")
      .max(60)
      .toUpperCase(),

    fechainicio: z.iso.date(),

    fechatermino: z.iso.date(),

    duracion: z.number().int().positive().max(32767),

    modalidad: modalidadSchema,

    inscritos: z.number().int().nonnegative().max(2147483647).nullable(),

    capacidad: z.number().int().positive().max(2147483647).nullable(),

    lleno: z.boolean().default(false),

    estado: z.string().trim().max(50).nullable(),
  })
  .refine((data) => data.fechainicio <= data.fechatermino, {
    message: "La fecha de término debe ser igual o posterior a la de inicio",
    path: ["fechatermino"],
  })
  .refine(
    (data) => {
      if (data.lleno) return false;

      if (data.inscritos === null || data.capacidad === null) {
        return true;
      }

      return data.inscritos < data.capacidad;
    },
    {
      message: "No se permite importar una oferta con cupo lleno",
      path: ["lleno"],
    },
  );

const cursoSchema = z.strictObject({
  codigocurso: z
    .string()
    .trim()
    .min(1, "El código del curso es obligatorio")
    .max(40)
    .toUpperCase(),

  nombrecurso: z
    .string()
    .trim()
    .min(1, "El nombre del curso es obligatorio")
    .max(200)
    .toUpperCase(),

  ofertas: z
    .array(ofertaSchema)
    .min(1, "El curso debe contener al menos una oferta"),
});

export const createPlanSchema = z
  .strictObject({
    validoHasta: z.iso.datetime({
      offset: true,
    }),

    archivo: z.string().trim().min(1, "El nombre del archivo es obligatorio"),

    cursos: z
      .array(cursoSchema)
      .min(1, "El plan debe contener al menos un curso"),
  })
  .refine((data) => new Date(data.validoHasta).getTime() > Date.now(), {
    message: "La vigencia del plan debe ser posterior a la fecha actual",
    path: ["validoHasta"],
  })
  .superRefine((data, ctx) => {
    const codigosCursos = new Set();
    const consecutivosOfertas = new Set();

    data.cursos.forEach((curso, cursoIndex) => {
      // Validar cursos duplicados
      if (codigosCursos.has(curso.codigocurso)) {
        ctx.addIssue({
          code: "custom",
          message: `El curso ${curso.codigocurso} está duplicado`,
          path: ["cursos", cursoIndex, "codigocurso"],
        });
      }

      codigosCursos.add(curso.codigocurso);

      // Validar ofertas duplicadas
      curso.ofertas.forEach((oferta, ofertaIndex) => {
        const key = `${oferta.cenac}:${oferta.consecutivo}`;

        if (consecutivosOfertas.has(key)) {
          ctx.addIssue({
            code: "custom",
            message: "El consecutivo está duplicado dentro del CENAC",
            path: ["cursos", cursoIndex, "ofertas", ofertaIndex, "consecutivo"],
          });
        }

        consecutivosOfertas.add(key);
      });
    });
  });
