import { X } from 'lucide-react';
import { TRANSPORTATION_VEHICLES } from '@/src/data/vehicles';
import { useNexusStore } from '@/src/stores/useNexusStore';

export function VehicleComparisonModal() {
  const comparisonOpen = useNexusStore((s) => s.comparisonOpen);
  const comparisonIds = useNexusStore((s) => s.comparisonIds);
  const setComparisonOpen = useNexusStore((s) => s.setComparisonOpen);
  const toggleComparisonVehicle = useNexusStore((s) => s.toggleComparisonVehicle);
  const selectVehicle = useNexusStore((s) => s.selectVehicle);

  if (!comparisonOpen) {
    return null;
  }

  const comparedVehicles = TRANSPORTATION_VEHICLES.filter((v) =>
    comparisonIds.includes(v.id),
  );

  const specRows: Array<{
    label: string;
    getValue: (v: (typeof TRANSPORTATION_VEHICLES)[number]) => string;
  }> = [
    { label: 'Category', getValue: (v) => v.category },
    { label: 'Status', getValue: (v) => v.conceptBadgeLabel },
    { label: 'Powertrain', getValue: (v) => v.specifications.powertrain },
    { label: 'Energy System', getValue: (v) => v.specifications.batteryOrEnergy ?? 'Not disclosed' },
    { label: 'Range (Est.)', getValue: (v) => v.specifications.estimatedRange ?? 'N/A' },
    { label: 'Power Output', getValue: (v) => v.specifications.powerOutput ?? 'N/A' },
    { label: 'Acceleration', getValue: (v) => v.specifications.acceleration ?? 'N/A' },
    { label: 'Max Speed', getValue: (v) => v.specifications.maxSpeed ?? 'N/A' },
    { label: 'Dimensions', getValue: (v) => v.specifications.dimensions ?? 'N/A' },
    { label: 'Seating / Capacity', getValue: (v) => v.specifications.seatingCapacity ?? 'N/A' },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="comparison-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
    >
      <div className="nexus-scroll max-h-[88vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-white/15 bg-[#0F141C] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <div className="text-xs font-medium text-amber-400">
              Vehicle Comparison Matrix · Illustrative Concept Specifications
            </div>
            <h2 id="comparison-title" className="font-display mt-1 text-2xl font-bold text-white">
              Side-by-Side Mobility Architecture
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setComparisonOpen(false)}
            aria-label="Close comparison dialog"
            className="rounded-lg border border-white/15 p-2 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Selector strip to pick up to 3 vehicles */}
        <div className="mt-4">
          <div className="text-xs text-slate-400">
            Select up to 3 vehicles to compare ({comparedVehicles.length}/3 selected):
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {TRANSPORTATION_VEHICLES.map((v) => {
              const active = comparisonIds.includes(v.id);
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => toggleComparisonVehicle(v.id)}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'border-amber-400 bg-amber-500/15 text-amber-300'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {v.name}
                </button>
              );
            })}
          </div>
        </div>

        {comparedVehicles.length < 2 ? (
          <div className="mt-6 rounded-xl border border-white/10 bg-white/5 p-6 text-center text-sm text-slate-300">
            Select at least two vehicles above to compare their specifications side by side.
          </div>
        ) : (
          <div className="mt-6 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-white/15">
                  <th className="py-3 pr-4 font-medium text-slate-400">Specification</th>
                  {comparedVehicles.map((v) => (
                    <th key={v.id} className="min-w-[180px] px-3 py-3">
                      <div className="font-display text-sm font-semibold text-white">
                        {v.name}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          selectVehicle(v.id);
                          setComparisonOpen(false);
                        }}
                        className="mt-1 text-[11px] font-medium text-amber-400 hover:underline"
                      >
                        Inspect in 3D
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {specRows.map((row) => (
                  <tr key={row.label}>
                    <td className="py-2.5 pr-4 font-medium text-slate-400">{row.label}</td>
                    {comparedVehicles.map((v) => (
                      <td
                        key={v.id}
                        className="font-mono-tabular px-3 py-2.5 text-slate-200"
                      >
                        {row.getValue(v)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
