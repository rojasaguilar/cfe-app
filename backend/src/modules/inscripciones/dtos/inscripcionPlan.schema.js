import { z } from "zod";

const empleadoCSVSchema = z.strictObject({
  rpe: z
    .string()
    .trim()
    .min(1, "El RPE es obligatorio")
    .toUpperCase(),
});

const programacionSchema = z.strictObject({
  fechaInicio: z.iso.date(),
  fechaTerminoProgramada: z.iso.date(),
  modalidad: z.string().trim().min(1).nullable().default(null),
  ubicacion: z.string().trim().max(60).nullable().default(null),
});

const cursoCSVSchema = programacionSchema
  .extend({
    codigoCurso: z
      .string()
      .trim()
      .min(1, "El código del curso es obligatorio")
      .toUpperCase(),

    empleados: z
      .array(empleadoCSVSchema)
      .min(1, "Debe incluir al menos un empleado"),
  })
  .refine(
    (data) => data.fechaTerminoProgramada >= data.fechaInicio,
    {
      message: "La fecha de término no puede ser anterior a la de inicio",
      path: ["fechaTerminoProgramada"],
    },
  );

export const analizarInscripcionesPlanSchema = z.strictObject({
  planId: z.uuidv4({
    error: "Identificador del plan inválido",
  }),

  cursos: z
    .array(cursoCSVSchema)
    .min(1, "Debe incluir al menos un curso"),
});

const inscripcionConfirmadaSchema = programacionSchema
  .extend({
    empleadoId: z.uuidv4({
      error: "Identificador del empleado inválido",
    }),

    cursoId: z.uuidv4({
      error: "Identificador del curso inválido",
    }),

    ofertaId: z.uuidv4({
      error: "Identificador de la oferta inválido",
    }),

    aceptarNoPlanificado: z.boolean().default(false),

    aceptarDiscrepancias: z.boolean().default(false),
  })
  .refine(
    (data) => data.fechaTerminoProgramada >= data.fechaInicio,
    {
      message: "La fecha de término no puede ser anterior a la de inicio",
      path: ["fechaTerminoProgramada"],
    },
  );

export const confirmarInscripcionesPlanSchema = z.strictObject({
  planId: z.uuidv4({
    error: "Identificador del plan inválido",
  }),

  inscripciones: z
    .array(inscripcionConfirmadaSchema)
    .min(1, "Debe seleccionar al menos una inscripción"),
});