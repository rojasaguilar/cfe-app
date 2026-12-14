--ORGANIGRAMA
create table departamento (
	departamentoId UUID primary key default gen_random_uuid(),
	nombre VARCHAR (56) unique not null,
	activo boolean default true
);

DELETE FROM plancapacitacion;
delete from aportes_plancapacitacion;
DELETE FROM oferta_plancapacitacion;

create table PUESTO (
	puestoId UUID primary key default gen_random_uuid(),
	nombrePuesto varchar(50) not null,
	activo boolean default true
);

create table PLAZA (
	plazaId UUID primary key default gen_random_uuid(),
	noPlaza varchar(30) unique not null,
	puestoId UUID references puesto(puestoId),	
    tipoPlaza varchar(15) 
        check(tipoPlaza in('PERMANENTE CONFIANZA', 'PERMANENTE SINDICALIZADO', 'TEMPORAL CONFIANZA', 'TEMPORAL SINDICALIZADO'))
	plazaPadreId UUID references plaza(plazaId),
	departamentoId UUID references departamento(departamentoId),
	activo boolean default true
);

ALTER TABLE plaza
ADD CONSTRAINT ck_tipoPlaza CHECK (
    tipoPlaza IN (
        'PERMANENTE CONFIANZA',
        'PERMANENTE SINDICALIZADO',
        'TEMPORAL CONFIANZA',
        'TEMPORAL SINDICALIZADO'
    )
),
ADD CONSTRAINT ck_noPlaza CHECK (
    CASE tipoPlaza
        WHEN 'PERMANENTE CONFIANZA' THEN
            noPlaza ~ '^01CA[0-9]{4}$'
        WHEN 'PERMANENTE SINDICALIZADO' THEN
            noPlaza ~ '^01SA[0-9]{4}$'
        ELSE TRUE
    END
);

-- USUARIOS/EMPLEADOS
create table empleado (
	empleadoId UUID primary key default gen_random_uuid(),
	rpe VARCHAR (12) unique,
	rtt varchar(12) unique,
	nombres varchar(42) unique not null,
	apellidos varchar(56) not null,
	rfc VARCHAR(13) unique not null,
	curp VARCHAR(18) unique not null,
	plazaId UUID unique references plaza(plazaId),
	fechaNacimiento DATE,
	estadoCivil varchar(10),
	domicilio text,
	telefono text, 
	correo text,	
	fotoUrl text unique,	
	activo boolean default true,
	
	constraint chk_empleado_rtt_rpe
check(
		(rpe is null)
		<>
		(rtt is null)
	 )	
);

create unique index uq_empleado_nombre_normalizado
on
empleado (LOWER(TRIM(nombres)),
LOWER(TRIM(apellidos)));

create table cuenta_usuario (
    usuarioId UUID primary key default gen_random_uuid(),
    empleadoId UUID unique references empleado(empleadoId),
	email VARCHAR(150) unique not null,
	password VARCHAR(255) not null,
	rol VARCHAR(50) default 'administrador',
	ultimo_acceso TIMESTAMP with TIME zone,
	created_at TIMESTAMP with TIME zone default  NOW(),
	passwordChangedAt TIMESTAMP with TIME zone,
	activo boolean default true	
);

create table bateria (
  bateriaId UUID primary key default gen_random_uuid(),
  puestoId UUID not null references puesto(puestoId),
  departamentoId UUID not null references departamento(departamentoId),
--  puestoSuperiorId UUID REFERENCES puesto(puestoId) ON DELETE SET NULL, DELETED INCONSISTENCY WITH PLAZA-PUESTO-PUESTOSUPERIOR
activo BOOLEAN not null default true,
-- Garantiza que no haya dos baterías con el mismo puesto y departamento
  constraint uq_bateria_puesto_departamento unique (puestoId, departamentoId)
);

create table curso (
 cursoId UUID primary key default gen_random_uuid(),
 codigoCurso varchar(40) unique not null,
 nombre varchar(200) not null,
 horasPracticas smallint not null,
 horasTeoria smallint not null,
 generaDC3 boolean not null,
-- presencial boolean not null default false,
-- virtual boolean not null default false,
tipoCurso varchar(30) not null check(tipoCurso in ('ADMINISTRATIVO', 'ESPECIALIZADO', 'TECNICO', 'SIMULADOR', 'PENDIENTE')),
 activo BOOLEAN not null default true
);

alter table CURSO add column tipoCurso varchar(30) not null check(tipoCurso in ('ADMINISTRATIVO', 'ESPECIALIZADO', 'TECNICO', 'SIMULADOR', 'PENDIENTE')) default 'PENDIENTE'


create table especialidad (
	especialidadId UUID primary key default gen_random_uuid(),
	codigoEspecialidad varchar(10) not null,	
	nombreEspecialidad varchar(50) not null	
);

create table cursoEspecialidad (
	especialidadId UUID not null references especialidad (especialidadId),
	cursoId UUID not null references curso (cursoId),
	
	constraint pk_curso_especialidad primary key (especialidadId, cursoId)
);

create table curso_bateria (
  bateriaId UUID not null references bateria(bateriaId),
  cursoId UUID not null references curso(cursoId),

  constraint pk_curso_bateria primary key (bateriaId, cursoId)
);
--create table kardex (
--	kardexId UUID primary key not null default gen_random_uuid(),
--	empleadoId uuid not null references empleado (empleadoId)
--);

create table kardex(
	kardexId UUID primary key not null default gen_random_uuid(),
	empleadoId uuid not null references empleado (empleadoId),
--	kardexId uuid not null references kardex (kardexId),
cursoId uuid not null references curso (cursoId),
	fechaInicioCurso DATE not null ,
	estadoCurso varchar(30) not null check(estadoCurso in ('INSCRITO', 'CURSANDO', 'APROBADO', 'REPROBADO', 'CURSADO_SIN_CALIFICACION')),
	tipoProgramacion varchar(1) not null check(tipoProgramacion in('D', 'F')),
	fechaTerminoCurso DATE,
	modalidad varchar(40) check(modalidad in('PRESENCIAL', 'DISTANCIA (S)', 'DISTANCIA (A)', 'VIDEOCONFERENCIA (S)', 'B-LEARNING (S)', 'SITIO')),
	ubicacion varchar(60),
	calificacion smallint,
	urlDC3 text,
	fechaSubidaDC3 timestamptz,
	
check (
	(
		estadoCurso in ('APROBADO', 'REPROBADO')
		and fechaTerminoCurso is not null
		and calificacion is not null
	)
	or (
		estadoCurso = 'CURSADO_SIN_CALIFICACION'
		and fechaTerminoCurso is not null
		and calificacion is null
	)
	or (
		estadoCurso in ('INSCRITO', 'CURSANDO')
        AND fechaTerminoCurso is null
        and calificacion is null
	)
),
check (
		fechaTerminoCurso is null
		or fechaTerminoCurso >= fechaInicioCurso
	  )
);

alter table kardex add constraint ck_calif check(calificacion between 0 and 100)
CREATE INDEX idx_kardex_empleado_fecha
ON kardex (empleadoId, fechaInicioCurso DESC);

CREATE INDEX idx_kardex_curso
ON kardex (cursoId);

alter table kardex 
add constraint uq_inicioCurso_curso_empleado UNIQUE (empleadoId, cursoId, fechaInicioCurso);

ALTER TABLE kardex
ADD COLUMN ofertaId UUID
    REFERENCES oferta_planCapacitacion(ofertaId),
ADD COLUMN necesidadId UUID
    REFERENCES necesidad(necesidadId);

ALTER TABLE kardex
ADD CONSTRAINT chk_kardex_origen
CHECK (
    (
        tipoProgramacion = 'D'
        AND necesidadId IS NULL
    )
    OR (
        tipoProgramacion = 'F'
        AND ofertaId IS NULL
    )
);

CREATE INDEX idx_kardex_oferta
ON kardex (ofertaId)
WHERE ofertaId IS NOT NULL;

CREATE INDEX idx_kardex_necesidad
ON kardex (necesidadId)
WHERE necesidadId IS NOT NULL;

ALTER TABLE kardex
ADD COLUMN ubicacion VARCHAR(60);

ALTER TABLE kardex
ADD CONSTRAINT chk_kardex_ubicacion
CHECK (
    tipoProgramacion <> 'F'
    OR modalidad NOT IN ('PRESENCIAL', 'SITIO')
    OR (
        ubicacion IS NOT NULL
        AND LENGTH(TRIM(ubicacion)) > 0
    )
);

create table planCapacitacion (
    planId UUID primary key default gen_random_uuid(),

    fechaApertura TIMESTAMPTZ not null default NOW(),
    fechaCierre TIMESTAMPTZ null,
    validoHasta TIMESTAMPTZ not null,

    estado VARCHAR(20) not null default 'ABIERTO'
        check (estado in ('ABIERTO', 'CERRADO', 'CANCELADO')),

    constraint planes_no_translapados
        exclude
	using GIST (
            tstzrange(fechaApertura, validoHasta, '[)') with &&
        )
where
(estado <> 'CANCELADO'),

    constraint chk_plan_capacitacion_fechas
        check (
            fechaApertura < validoHasta
	and (
                (
                    estado = 'ABIERTO'
		and fechaCierre is null
                )
	or
                (
                    estado = 'CERRADO'
		and fechaCierre is not null
		and fechaApertura < fechaCierre
		and fechaCierre <= validoHasta
                )
	or
                (
                    estado = 'CANCELADO'
		and fechaCierre is not null
		and fechaApertura < fechaCierre
                )
            )
        )
);

CREATE TABLE oferta_planCapacitacion (
    ofertaId UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    planId UUID NOT NULL
        REFERENCES planCapacitacion(planId),

    cursoId UUID NOT NULL
        REFERENCES curso(cursoId),

    consecutivo INTEGER NOT NULL,

    ubicacion VARCHAR(60) NOT NULL,

    fechaInicio DATE NOT NULL,

    fechaTermino DATE NOT NULL,

    duracion SMALLINT NOT NULL
        CHECK (duracion > 0),

    modalidad VARCHAR(40)
        CHECK (modalidad IN (
            'PRESENCIAL',
            'DISTANCIA (S)',
            'DISTANCIA (A)',
            'VIDEOCONFERENCIA (S)',
            'B-LEARNING (S)',
            'SITIO',
            'MIXTO  (VIDEOCONF / DISTANCIA) (S)'
        )),

    inscritos INTEGER
        CHECK (inscritos >= 0),

    capacidad INTEGER
        CHECK (capacidad > 0),

    estadoOferta VARCHAR(50),

    CONSTRAINT uq_oferta_plan_consecutivo
        UNIQUE (planId, ubicacion, consecutivo),

    CONSTRAINT chk_oferta_fechas
        CHECK (fechaTermino >= fechaInicio),

    CONSTRAINT chk_oferta_disponibilidad
        CHECK (
            capacidad IS NULL
            OR inscritos IS NULL
            OR inscritos < capacidad
        )
);

ALTER TABLE oferta_planCapacitacion
DROP CONSTRAINT oferta_plancapacitacion_modalidad_check;

ALTER TABLE oferta_planCapacitacion
ADD CONSTRAINT chk_oferta_modalidad
CHECK (
    modalidad IN (
        'PRESENCIAL',
        'DISTANCIA (S)',
        'DISTANCIA (A)',
        'VIDEOCONFERENCIA (S)',
        'B-LEARNING (S)',
        'SITIO',
        'MIXTO (VIDEOCONF / DISTANCIA) (S)'
    )
);

ALTER TABLE curso
    ALTER COLUMN horasPracticas DROP NOT NULL,
    ALTER COLUMN horasTeoria DROP NOT NULL,
    ALTER COLUMN generaDC3 DROP NOT NULL,
    ALTER COLUMN tipoCurso SET DEFAULT 'PENDIENTE';

    ALTER TABLE curso
ADD CONSTRAINT chk_curso_informacion_completa
CHECK (
    tipoCurso = 'PENDIENTE'
    OR (
        horasPracticas IS NOT NULL
        AND horasTeoria IS NOT NULL
        AND generaDC3 IS NOT NULL
    )
);

CREATE INDEX idx_oferta_plan_curso
ON oferta_planCapacitacion(planId, cursoId);

CREATE INDEX idx_oferta_curso
ON oferta_planCapacitacion(cursoId);

create table aportes_planCapacitacion(
	aporteId UUID primary key default gen_random_uuid(),
	planId uuid not null references planCapacitacion(planId),
	departamentoId uuid not null references departamento(departamentoId),
	responsableId uuid not null references empleado(empleadoId),
	fechaCreacion TIMESTAMPTZ not null default NOW(),
	fechaRevision TIMESTAMPTZ null,
	fechaEnvio TIMESTAMPTZ null,
	estado varchar(20) not null default 'BORRADOR'
		check (estado in('BORRADOR', 'ENVIADA', 'APROBADA', 'RECHAZADA')),
	motivoRechazo text null,	
	
	constraint uq_plan_departamento
    unique (planId, departamentoId),
    
    constraint chk_aporte_estado
check (
    (
        estado = 'BORRADOR'
        and fechaEnvio is null
        and motivoRechazo is null
    )
    or
    (
        estado = 'ENVIADA'
        and fechaEnvio is not null
        and motivoRechazo is null
    )
    or
    (
        estado = 'APROBADA'
        and fechaEnvio is not null
        and motivoRechazo is null
        and fechaRevision is not null
    )
    or
    (
        estado = 'RECHAZADA'
        and fechaEnvio is not null
        and motivoRechazo is not null
        and LENGTH(TRIM(motivoRechazo)) > 0
          and fechaRevision is not null
    )
    
), constraint chk_aporte_fechas
check (
    (fechaEnvio is null or fechaEnvio >= fechaCreacion)
    and
    (fechaRevision is null or (
        fechaEnvio is not null
        and fechaRevision >= fechaEnvio
    ))
)
);

create table aportacion_cursos_empleados (
	aporteId UUID not null references aportes_planCapacitacion(aporteId),
	empleadoId uuid not null references empleado(empleadoId),
	cursoId uuid not null references curso(cursoId),
	constraint pk_aportacion_cursos_empleados primary key (aporteId, empleadoId, cursoId)
);

CREATE TABLE necesidad (
    necesidadId UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    propuestaPor UUID NOT NULL
        REFERENCES empleado(empleadoId),

    departamentoId UUID NOT NULL
        REFERENCES departamento(departamentoId),

    tema TEXT NOT NULL,

    fechaPropuesta TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    fechaEnvio TIMESTAMPTZ,
    fechaResolucion TIMESTAMPTZ,

    resueltaPor UUID REFERENCES empleado(empleadoId),

    estado VARCHAR(20) NOT NULL DEFAULT 'BORRADOR'
        CHECK (estado IN (
            'BORRADOR',
            'PENDIENTE',
            'APROBADA',
            'RECHAZADA',
            'CANCELADA'
        )),

    visibilidad VARCHAR(20) NOT NULL DEFAULT 'PRIVADA'
        CHECK (visibilidad IN (
            'PRIVADA',
            'SELECTIVA',
            'PUBLICA'
        )),

    aceptaAportes BOOLEAN NOT NULL DEFAULT FALSE,

    cursoAsignadoId UUID REFERENCES curso(cursoId),

    motivoRechazo TEXT,

    CONSTRAINT chk_tema_necesidad
        CHECK (LENGTH(TRIM(tema)) > 0),

    CONSTRAINT chk_fechas_vida_necesidad
        CHECK (fechaResolucion >= fechaPropuesta),

    CONSTRAINT chk_fechas_estado
        CHECK (
            (
                estado IN ('BORRADOR', 'PENDIENTE')
                AND fechaResolucion IS NULL
            )
            OR
            (
                estado IN ('APROBADA', 'RECHAZADA', 'CANCELADA')
                AND fechaResolucion IS NOT NULL
            )
        ),

    CONSTRAINT chk_motivo_rechazo
        CHECK (
            estado <> 'RECHAZADA'
            OR (
                motivoRechazo IS NOT NULL
                AND LENGTH(TRIM(motivoRechazo)) > 0
            )
        ),

    CONSTRAINT chk_recepcion_aportes
        CHECK (
            NOT aceptaAportes
            OR (
                estado = 'PENDIENTE'
                AND visibilidad <> 'PRIVADA'
            )
        )
);

CREATE TABLE aporte_necesidad (
    aporteId UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    necesidadId UUID NOT NULL
        REFERENCES necesidad(necesidadId),

    responsableId UUID NOT NULL
        REFERENCES empleado(empleadoId),

    departamentoId UUID NOT NULL
        REFERENCES departamento(departamentoId),

    fechaCreacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    fechaEnvio TIMESTAMPTZ,

    estado VARCHAR(20) NOT NULL DEFAULT 'BORRADOR'
        CHECK (estado IN (
            'BORRADOR',
            'ENVIADO',
            'RETIRADO'
        )),

    CONSTRAINT uq_aporte_necesidad_departamento
        UNIQUE (necesidadId, departamentoId)
);

CREATE TABLE cursos_propuestos_necesidad (
    aporteId UUID NOT NULL
        REFERENCES aporte_necesidad(aporteId),

    cursoId UUID NOT NULL
        REFERENCES curso(cursoId),

    PRIMARY KEY (aporteId, cursoId)
);

CREATE TABLE empleados_propuestos_necesidad (
    aporteId UUID NOT NULL
        REFERENCES aporte_necesidad(aporteId),

    empleadoId UUID NOT NULL
        REFERENCES empleado(empleadoId),

    PRIMARY KEY (aporteId, empleadoId)
);

CREATE TABLE necesidad_visibilidad (
    necesidadId UUID NOT NULL
        REFERENCES necesidad(necesidadId),

    departamentoId UUID NOT NULL
        REFERENCES departamento(departamentoId),

    autorizadoPor UUID NOT NULL
        REFERENCES empleado(empleadoId),

    fechaAutorizacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (necesidadId, departamentoId)
);

 SELECT
      p.*,

      jsonb_build_object(
        'totalCursos', (
          SELECT COUNT(DISTINCT o.cursoId)
          FROM oferta_planCapacitacion o
          WHERE o.planId = p.planId
        ),

        'totalOfertas', (
          SELECT COUNT(*)
          FROM oferta_planCapacitacion o
          WHERE o.planId = p.planId
        ),

        'totalCenacs', (
          SELECT COUNT(DISTINCT o.ubicacion)
          FROM oferta_planCapacitacion o
          WHERE o.planId = p.planId
        ),

        'cursosPendientes', (
          SELECT COUNT(DISTINCT c.cursoId)
          FROM oferta_planCapacitacion o
          INNER JOIN curso c ON c.cursoId = o.cursoId
          WHERE o.planId = p.planId
            AND c.tipoCurso = 'PENDIENTE'
        ),

        'totalAportes', (
          SELECT COUNT(*)
          FROM aportes_planCapacitacion a
          WHERE a.planId = p.planId
        ),

        'aportesBorrador', (
          SELECT COUNT(*)
          FROM aportes_planCapacitacion a
          WHERE a.planId = p.planId
            AND a.estado = 'BORRADOR'
        ),

        'aportesEnviados', (
          SELECT COUNT(*)
          FROM aportes_planCapacitacion a
          WHERE a.planId = p.planId
            AND a.estado = 'ENVIADA'
        ),

        'aportesAprobados', (
          SELECT COUNT(*)
          FROM aportes_plancapacitacion a
          WHERE a.planId = p.planIdri
            AND a.estado = 'APROBADA'
        ),

        'aportesRechazados', (
          SELECT COUNT(*)
          FROM aportes_planCapacitacion a
          WHERE a.planId = p.planId
            AND a.estado = 'RECHAZADA'
        )

      ) AS resumen

    FROM planCapacitacion p

    WHERE p.planid = '1675075b-c38a-417c-a842-a89d5bdeb938'

