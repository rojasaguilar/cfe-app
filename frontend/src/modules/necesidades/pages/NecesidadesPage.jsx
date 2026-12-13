import { useState, useEffect } from "react";
import { getNecesidades } from "../necesidades.service.js";

import { Plus } from "lucide-react";

import { Modal } from "../../../components/Modal.jsx";
import { NecesidadCard } from "./../components/NecesidadCard.jsx";
import { NecesidadDetalle } from "./../components/NecesidadDetalle.jsx";
import { useAuth } from "./../../../context/AuthContext.jsx";
import { Link, useNavigate } from "react-router-dom";

const filtros = [
  { value: "PENDIENTE", label: "Pendientes" },
  { value: "APROBADA", label: "Aprobadas" },
  { value: "RECHAZADA", label: "Rechazadas" },
  { value: "BORRADOR", label: "Borradores" },
  { value: "TODAS", label: "Todas" },
];

const normalize = (value) =>
  String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

export const NecesidadesPage = () => {
  const [necesidades, setNecesidades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [filtro, setFiltro] = useState("PENDIENTE");
  const [search, setSearch] = useState("");
  const [selectedNecesidad, setSelectedNecesidad] = useState(null);

  const navigate = useNavigate();
  const { user } = useAuth();

  const isJefe = user?.user?.rol === "jefe-departamento";

  const fetchNecesidades = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await getNecesidades();

      setNecesidades(response.data);
    } catch (err) {
      console.error("Error al obtener necesidades:", err);
      setError("No fue posible cargar las necesidades de capacitación.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNecesidades();
  }, []);

  const counts = necesidades.reduce((acc, necesidad) => {
    acc[necesidad.estado] = (acc[necesidad.estado] ?? 0) + 1;
    return acc;
  }, {});

  const necesidadesFiltradas = necesidades
    .filter((necesidad) => {
      const matchEstado = filtro === "TODAS" || necesidad.estado === filtro;

      const searchable = [
        necesidad.tema,
        necesidad.departamentoid?.nombre,
        necesidad.propuestapor?.nombres,
        necesidad.propuestapor?.apellidos,

        ...(necesidad.cursos ?? []).flatMap((curso) => [
          curso.nombrecurso,
          curso.codigocurso,
        ]),

        ...(necesidad.empleados ?? []).flatMap((empleado) => [
          empleado.nombres,
          empleado.apellidos,
          empleado.rpe,
          empleado.rtt,
        ]),
      ]
        .map(normalize)
        .join(" ");

      const matchSearch = searchable.includes(normalize(search));

      return matchEstado && matchSearch;
    })
    .sort((a, b) => {
      const prioridadA = a.estado === "PENDIENTE" ? 0 : 1;
      const prioridadB = b.estado === "PENDIENTE" ? 0 : 1;

      return (
        prioridadA - prioridadB ||
        new Date(b.fechapropuesta) - new Date(a.fechapropuesta)
      );
    });

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Encabezado institucional */}
        <header className="relative overflow-hidden rounded-2xl bg-[#006B45] px-6 py-8 text-white md:px-8">
          <div className="pointer-events-none absolute -right-16 -top-24 h-80 w-80 rounded-full border-[45px] border-white/5" />

          <div className="relative flex flex-wrap items-center justify-between gap-5">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-200">
                Gestión de capacitación
              </p>

              <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
                Necesidades de capacitación
              </h1>

              <p className="mt-2 max-w-xl text-sm leading-relaxed text-emerald-100">
                Consulta, analiza y da seguimiento a las necesidades de
                capacitación propuestas por los departamentos.
              </p>
            </div>

            {isJefe && (
              <Link
                to="/necesidades/solicitar"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#006B45] shadow-sm transition hover:bg-emerald-50"
              >
                <Plus size={19} />
                Nueva necesidad
              </Link>
            )}
          </div>
        </header>

        {/* Indicadores */}
        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard
            label="Total de necesidades"
            value={necesidades.length}
            description="Necesidades registradas"
            active={filtro === "TODAS"}
            onClick={() => setFiltro("TODAS")}
            color="slate"
          />

          <StatCard
            label="Pendientes"
            value={counts.PENDIENTE ?? 0}
            description="Requieren atención"
            active={filtro === "PENDIENTE"}
            onClick={() => setFiltro("PENDIENTE")}
            color="amber"
          />

          <StatCard
            label="Aprobadas"
            value={counts.APROBADA ?? 0}
            description="Necesidades autorizadas"
            active={filtro === "APROBADA"}
            onClick={() => setFiltro("APROBADA")}
            color="green"
          />

          <StatCard
            label="Rechazadas"
            value={counts.RECHAZADA ?? 0}
            description="No autorizadas"
            active={filtro === "RECHAZADA"}
            onClick={() => setFiltro("RECHAZADA")}
            color="red"
          />
        </section>

        {/* Listado */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-semibold text-slate-800">
                  Registro de necesidades
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Consulta y seguimiento de propuestas.
                </p>
              </div>

              {/* Buscador */}
              <div className="relative w-full sm:w-80">
                <svg
                  className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-4-4" />
                </svg>

                <input
                  type="search"
                  aria-label="Buscar necesidades"
                  placeholder="Buscar tema, empleado, curso..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-[#008653] focus:bg-white focus:ring-2 focus:ring-emerald-100"
                />
              </div>
            </div>

            {/* Filtros */}
            <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
              {filtros.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={filtro === value}
                  onClick={() => setFiltro(value)}
                  className={`flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
                    filtro === value
                      ? "bg-[#006B45] text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {label}

                  <span
                    className={`rounded-md px-1.5 py-0.5 text-xs ${
                      filtro === value
                        ? "bg-white/20 text-white"
                        : "bg-white text-slate-500"
                    }`}
                  >
                    {value === "TODAS"
                      ? necesidades.length
                      : (counts[value] ?? 0)}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Resultados */}
          <div className="space-y-4 bg-slate-50/60 p-4 md:p-5">
            {!loading && !error && (
              <div className="flex items-center justify-between px-1">
                <p className="text-xs font-medium text-slate-500">
                  {necesidadesFiltradas.length} necesidades encontradas
                </p>

                <span className="text-xs text-slate-400">
                  Más recientes primero
                </span>
              </div>
            )}

            {loading ? (
              <LoadingSkeleton />
            ) : error ? (
              <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center">
                <p className="text-sm font-medium text-red-700">{error}</p>

                <button
                  type="button"
                  onClick={fetchNecesidades}
                  className="mt-4 rounded-lg bg-white px-4 py-2 text-sm font-medium text-red-700 shadow-sm"
                >
                  Reintentar
                </button>
              </div>
            ) : necesidadesFiltradas.length === 0 ? (
              <EmptyState
                search={search}
                filtro={filtro}
                onClear={() => {
                  setSearch("");
                  setFiltro("TODAS");
                }}
              />
            ) : (
              necesidadesFiltradas.map((necesidad) => (
                <NecesidadCard
                  key={necesidad.necesidadid}
                  necesidad={necesidad}
                  onView={() => setSelectedNecesidad(necesidad)}
                />
              ))
            )}
          </div>
        </section>
      </div>

      {/* Modal de detalle */}
      {selectedNecesidad && (
        <Modal
          type="message"
          title="Detalle de necesidad"
          content={<NecesidadDetalle necesidad={selectedNecesidad} />}
          onClose={() => setSelectedNecesidad(null)}
        />
      )}
    </main>
  );
};

const statColors = {
  slate: "bg-slate-100 text-slate-700",
  amber: "bg-amber-50 text-amber-700",
  green: "bg-emerald-50 text-emerald-700",
  red: "bg-red-50 text-red-700",
};

const StatCard = ({ label, value, description, color, active, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={`rounded-xl border bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md md:p-5 ${
      active ? "border-[#008653] ring-1 ring-[#008653]" : "border-slate-200"
    }`}
  >
    <div className="flex items-center justify-between gap-2">
      <span
        className={`rounded-md px-2 py-1 text-xs font-semibold ${statColors[color]}`}
      >
        {label}
      </span>

      {active && (
        <span className="h-2 w-2 shrink-0 rounded-full bg-[#008653]" />
      )}
    </div>

    <p className="mt-4 text-3xl font-bold tracking-tight text-slate-800">
      {value}
    </p>

    <p className="mt-1 text-xs text-slate-500">{description}</p>
  </button>
);

const LoadingSkeleton = () => (
  <div role="status" aria-label="Cargando necesidades" className="space-y-4">
    {[1, 2, 3].map((item) => (
      <div
        key={item}
        className="animate-pulse rounded-xl border border-slate-200 bg-white p-6"
      >
        <div className="h-3 w-24 rounded bg-slate-200" />
        <div className="mt-4 h-5 w-1/2 rounded bg-slate-200" />
        <div className="mt-3 h-3 w-1/3 rounded bg-slate-100" />

        <div className="mt-6 flex gap-3">
          <div className="h-12 flex-1 rounded-lg bg-slate-100" />
          <div className="h-12 flex-1 rounded-lg bg-slate-100" />
        </div>
      </div>
    ))}
  </div>
);

const EmptyState = ({ search, filtro, onClear }) => (
  <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-[#006B45]">
      <svg
        className="h-8 w-8"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <rect x="4" y="5" width="16" height="16" rx="2" />
        <path d="M9 3h6v4H9zM8 12h8M8 16h5" />
      </svg>
    </div>

    <h3 className="mt-4 font-semibold text-slate-800">
      {search
        ? "No se encontraron coincidencias"
        : filtro === "PENDIENTE"
          ? "No hay necesidades pendientes"
          : "No hay necesidades para mostrar"}
    </h3>

    <p className="mt-2 max-w-sm text-sm text-slate-500">
      {search
        ? "Intenta buscar con otro término o modifica los filtros."
        : "Las necesidades aparecerán aquí cuando estén disponibles."}
    </p>

    <button
      type="button"
      onClick={onClear}
      className="mt-5 rounded-lg bg-[#006B45] px-4 py-2 text-sm font-medium text-white hover:bg-[#005537]"
    >
      Ver todas las necesidades
    </button>
  </div>
);
