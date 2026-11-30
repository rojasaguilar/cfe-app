export const OfertaTabs = ({
  activeTab,
  onChange,
  totalDisponibles,
  totalLlenos,
}) => {
  const tabs = [
    {
      value: "DISPONIBLES",
      label: "Ofertas disponibles",
      count: totalDisponibles,
      activeStyle:
        "border-[#006B45] text-[#006B45] bg-emerald-50/60",
      badgeStyle: "bg-emerald-100 text-emerald-800",
      dot: "bg-emerald-500",
    },
    {
      value: "LLENOS",
      label: "Ofertas llenas",
      count: totalLlenos,
      activeStyle:
        "border-amber-500 text-amber-700 bg-amber-50/60",
      badgeStyle: "bg-amber-100 text-amber-800",
      dot: "bg-amber-500",
    },
  ];

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex overflow-x-auto">
        {tabs.map((tab) => {
          const active = activeTab === tab.value;

          return (
            <button
              key={tab.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(tab.value)}
              className={`flex flex-1 items-center justify-center gap-3 whitespace-nowrap border-b-[3px] px-5 py-4 text-sm font-semibold transition ${
                active
                  ? tab.activeStyle
                  : "border-transparent text-slate-500 hover:bg-slate-50"
              }`}
            >
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${tab.dot}`}
              />

              {tab.label}

              <span
                className={`rounded-md px-2 py-1 text-xs font-bold ${tab.badgeStyle}`}
              >
                {tab.count.toLocaleString("es-MX")}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};