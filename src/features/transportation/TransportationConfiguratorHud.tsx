import { useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Columns2,
  Info,
  RotateCcw,
} from 'lucide-react';
import {
  TRANSPORTATION_CATEGORIES,
  TRANSPORTATION_ENVIRONMENTS,
  TRANSPORTATION_VEHICLES,
  VEHICLE_PAINTS,
  VEHICLE_WHEELS,
} from '@/src/data/vehicles';
import { buildDefaultVehicleConfig, useNexusStore } from '@/src/stores/useNexusStore';
import type { CameraViewPreset, PaintFinishType } from '@/src/types';

type ConfiguratorTab = 'vehicles' | 'customize' | 'controls' | 'specs';

interface TransportationConfiguratorHudProps {
  glbLoaded: boolean;
}

const CAMERA_PRESET_BUTTONS: Array<{ id: CameraViewPreset; label: string; requiresCockpit?: boolean }> = [
  { id: 'three-quarter', label: '3/4 View' },
  { id: 'front', label: 'Front' },
  { id: 'side', label: 'Side' },
  { id: 'rear', label: 'Rear' },
  { id: 'top', label: 'Top' },
  { id: 'cockpit', label: 'Cockpit', requiresCockpit: true },
];

export function TransportationConfiguratorHud({
  glbLoaded,
}: TransportationConfiguratorHudProps) {
  const [activeTab, setActiveTab] = useState<ConfiguratorTab>('vehicles');
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [assetNoticeOpen, setAssetNoticeOpen] = useState(false);

  const activeCategory = useNexusStore((s) => s.activeTransportCategory);
  const selectedVehicleId = useNexusStore((s) => s.selectedVehicleId);
  const activeEnvironmentId = useNexusStore((s) => s.activeEnvironmentId);
  const cameraPreset = useNexusStore((s) => s.cameraPreset);
  const vehicleConfigs = useNexusStore((s) => s.vehicleConfigs);
  const comparisonIds = useNexusStore((s) => s.comparisonIds);

  const setExperienceMode = useNexusStore((s) => s.setExperienceMode);
  const setTransportCategory = useNexusStore((s) => s.setTransportCategory);
  const selectVehicle = useNexusStore((s) => s.selectVehicle);
  const setEnvironmentId = useNexusStore((s) => s.setEnvironmentId);
  const setCameraPreset = useNexusStore((s) => s.setCameraPreset);
  const setVehiclePaint = useNexusStore((s) => s.setVehiclePaint);
  const setVehicleFinish = useNexusStore((s) => s.setVehicleFinish);
  const setVehicleWheel = useNexusStore((s) => s.setVehicleWheel);
  const updateVehicleConfig = useNexusStore((s) => s.updateVehicleConfig);
  const resetVehicleConfig = useNexusStore((s) => s.resetVehicleConfig);
  const toggleComparisonVehicle = useNexusStore((s) => s.toggleComparisonVehicle);
  const setComparisonOpen = useNexusStore((s) => s.setComparisonOpen);

  const vehicle =
    TRANSPORTATION_VEHICLES.find((v) => v.id === selectedVehicleId) ??
    TRANSPORTATION_VEHICLES[0];
  const config = vehicleConfigs[vehicle.id] ?? buildDefaultVehicleConfig(vehicle.id);
  const categoryVehicles = TRANSPORTATION_VEHICLES.filter((v) => v.category === activeCategory);
  const currentPaint =
    VEHICLE_PAINTS.find((p) => p.id === config.paintId) ?? VEHICLE_PAINTS[0];
  const currentWheel =
    VEHICLE_WHEELS.find((w) => w.id === config.wheelId) ?? VEHICLE_WHEELS[0];
  const isInComparison = comparisonIds.includes(vehicle.id);

  return (
    <>
      {/* Top-Left Vehicle Title & Honest Asset Disclosure */}
      <div className="pointer-events-none fixed left-4 top-18 z-20 max-w-md sm:left-6">
        <div className="pointer-events-auto rounded-xl border border-white/12 bg-[#0F141C]/92 p-4 shadow-xl">
          <div className="flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setExperienceMode('world')}
              className="flex items-center gap-1.5 text-xs font-medium text-slate-300 transition-colors hover:text-amber-400"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Return to 3D World</span>
            </button>
            <button
              type="button"
              onClick={() => setComparisonOpen(true)}
              className="flex items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-200 transition-colors hover:bg-white/10"
            >
              <Columns2 className="h-3.5 w-3.5 text-amber-400" />
              <span>Compare ({comparisonIds.length})</span>
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span className="font-medium text-amber-400">{vehicle.conceptBadgeLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{vehicle.subtitle}</span>
          </div>

          <h1 className="font-display mt-1 text-xl font-bold text-white">
            {vehicle.name}
          </h1>

          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-400">
            <span>
              Asset: {glbLoaded ? 'Licensed GLB Active' : 'Procedural Studio Study'}
            </span>
            <button
              type="button"
              onClick={() => setAssetNoticeOpen(!assetNoticeOpen)}
              className="inline-flex items-center gap-1 text-amber-400 underline-offset-2 hover:underline"
            >
              <Info className="h-3.5 w-3.5" />
              <span>GLB Integration</span>
            </button>
          </div>

          {assetNoticeOpen && (
            <div className="mt-3 rounded-lg border border-white/10 bg-[#151C26] p-3 text-xs text-slate-300">
              <p>{vehicle.modelAsset.licenseNote}</p>
              <p className="mt-1.5 font-mono-tabular text-[11px] text-amber-300">
                Drop path: public{vehicle.modelAsset.expectedGlbPath}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Collapsible Bottom Configurator Dock */}
      <div className="pointer-events-none fixed inset-x-0 bottom-3 z-20 flex flex-col items-center px-3">
        <button
          type="button"
          onClick={() => setDockCollapsed(!dockCollapsed)}
          aria-expanded={!dockCollapsed}
          className="pointer-events-auto mb-1.5 flex items-center gap-1.5 rounded-md border border-white/12 bg-[#111620]/95 px-3 py-1 text-[11px] font-medium text-slate-300 transition-colors hover:text-white"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" />
              <span>Open Configurator</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" />
              <span>Hide Configurator</span>
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div className="pointer-events-auto w-full max-w-4xl rounded-xl border border-white/12 bg-[#0F141C]/95 p-3 shadow-2xl">
            {/* Tab Navigation Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
              <div className="flex flex-wrap items-center gap-1">
                {(
                  [
                    { id: 'vehicles', label: '1. Vehicles & Zones' },
                    { id: 'customize', label: '2. Paint & Wheels' },
                    { id: 'controls', label: '3. Parts & Camera' },
                    { id: 'specs', label: '4. Specifications' },
                  ] as Array<{ id: ConfiguratorTab; label: string }>
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                      activeTab === tab.id
                        ? 'bg-amber-500 text-slate-950'
                        : 'text-slate-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleComparisonVehicle(vehicle.id)}
                  className={`shrink-0 whitespace-nowrap rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    isInComparison
                      ? 'border-amber-400/60 bg-amber-500/15 text-amber-300'
                      : 'border-white/15 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {isInComparison ? 'In Comparison' : '+ Compare'}
                </button>
                <button
                  type="button"
                  onClick={() => resetVehicleConfig(vehicle.id)}
                  className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md border border-white/15 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            {/* Tab 1: Categories & Vehicles */}
            {activeTab === 'vehicles' && (
              <div className="mt-3 space-y-2.5">
                <div className="flex gap-1.5 overflow-x-auto pb-1">
                  {TRANSPORTATION_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setTransportCategory(cat.id)}
                      className={`shrink-0 whitespace-nowrap rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                        activeCategory === cat.id
                          ? 'border-amber-400 bg-amber-500/15 text-amber-300'
                          : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {categoryVehicles.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectVehicle(item.id)}
                      className={`rounded-lg border p-2.5 text-left transition-colors ${
                        item.id === vehicle.id
                          ? 'border-amber-400 bg-amber-500/10'
                          : 'border-white/10 bg-white/5 hover:border-white/25'
                      }`}
                    >
                      <div className="text-xs font-semibold text-white">{item.name}</div>
                      <div className="mt-0.5 text-[11px] text-slate-400">{item.subtitle}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Tab 2: Paint, Finish & Wheel Customization */}
            {activeTab === 'customize' && (
              <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-300">
                      Exterior Paint · <strong className="text-white">{currentPaint.name}</strong>
                    </span>
                    <div className="flex gap-1">
                      {(['metallic', 'satin', 'matte'] as PaintFinishType[]).map((fin) => (
                        <button
                          key={fin}
                          type="button"
                          onClick={() => setVehicleFinish(vehicle.id, fin)}
                          className={`rounded px-2 py-0.5 text-[11px] capitalize transition-colors ${
                            config.finishType === fin
                              ? 'bg-slate-200 text-slate-950 font-medium'
                              : 'bg-white/5 text-slate-400 hover:text-white'
                          }`}
                        >
                          {fin}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {VEHICLE_PAINTS.map((paint) => (
                      <button
                        key={paint.id}
                        type="button"
                        aria-label={`Select ${paint.name} paint`}
                        title={paint.name}
                        onClick={() => setVehiclePaint(vehicle.id, paint.id)}
                        className={`h-8 w-8 rounded-full border-2 transition-transform hover:scale-110 ${
                          config.paintId === paint.id
                            ? 'border-amber-400 ring-2 ring-amber-400/40'
                            : 'border-white/20'
                        }`}
                        style={{ backgroundColor: paint.hex }}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  {vehicle.supportedControls.wheels ? (
                    <>
                      <div className="text-xs font-medium text-slate-300">
                        Wheel Architecture · <strong className="text-white">{currentWheel.name}</strong>
                      </div>
                      <div className="mt-2 grid grid-cols-3 gap-2">
                        {VEHICLE_WHEELS.map((wheel) => (
                          <button
                            key={wheel.id}
                            type="button"
                            onClick={() => setVehicleWheel(vehicle.id, wheel.id)}
                            className={`rounded-lg border p-2 text-left transition-colors ${
                              config.wheelId === wheel.id
                                ? 'border-amber-400 bg-amber-500/10 text-white'
                                : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/25'
                            }`}
                          >
                            <div className="text-xs font-medium">{wheel.name}</div>
                            <div className="mt-0.5 text-[10px] text-slate-400">
                              {wheel.spokeCount} Spoke
                            </div>
                          </button>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="rounded-lg border border-white/10 bg-white/5 p-3 text-xs text-slate-400">
                      This vehicle uses non-wheeled propulsion ({vehicle.specifications.powertrain}).
                      Wheel controls are hidden because this model has no road wheels.
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Tab 3: Articulated Components, Environment & Camera */}
            {activeTab === 'controls' && (
              <div className="mt-3 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  {vehicle.supportedControls.headlights && (
                    <button
                      type="button"
                      onClick={() =>
                        updateVehicleConfig(vehicle.id, { headlightsOn: !config.headlightsOn })
                      }
                      className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                        config.headlightsOn
                          ? 'border-amber-400 bg-amber-500/15 text-amber-300'
                          : 'border-white/15 bg-white/5 text-slate-300'
                      }`}
                    >
                      Headlights: {config.headlightsOn ? 'On' : 'Off'}
                    </button>
                  )}
                  {vehicle.supportedControls.taillights && (
                    <button
                      type="button"
                      onClick={() =>
                        updateVehicleConfig(vehicle.id, { taillightsOn: !config.taillightsOn })
                      }
                      className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                        config.taillightsOn
                          ? 'border-amber-400 bg-amber-500/15 text-amber-300'
                          : 'border-white/15 bg-white/5 text-slate-300'
                      }`}
                    >
                      Taillights: {config.taillightsOn ? 'On' : 'Off'}
                    </button>
                  )}
                  {vehicle.supportedControls.doors && (
                    <button
                      type="button"
                      onClick={() =>
                        updateVehicleConfig(vehicle.id, { doorsOpen: !config.doorsOpen })
                      }
                      className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                        config.doorsOpen
                          ? 'border-amber-400 bg-amber-500/15 text-amber-300'
                          : 'border-white/15 bg-white/5 text-slate-300'
                      }`}
                    >
                      Doors: {config.doorsOpen ? 'Open' : 'Closed'}
                    </button>
                  )}
                  {vehicle.supportedControls.spoiler && (
                    <button
                      type="button"
                      onClick={() =>
                        updateVehicleConfig(vehicle.id, {
                          spoilerDeployed: !config.spoilerDeployed,
                        })
                      }
                      className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                        config.spoilerDeployed
                          ? 'border-amber-400 bg-amber-500/15 text-amber-300'
                          : 'border-white/15 bg-white/5 text-slate-300'
                      }`}
                    >
                      Active Aero: {config.spoilerDeployed ? 'Deployed' : 'Stowed'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      updateVehicleConfig(vehicle.id, { autoRotate: !config.autoRotate })
                    }
                    className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                      config.autoRotate
                        ? 'border-amber-400 bg-amber-500/15 text-amber-300'
                        : 'border-white/15 bg-white/5 text-slate-300'
                    }`}
                  >
                    Turntable: {config.autoRotate ? 'Spin' : 'Paused'}
                  </button>

                  {vehicle.supportedControls.explodedView && (
                    <label className="flex items-center gap-2 rounded-md border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300">
                      <span>Exploded View</span>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={config.explodedFactor}
                        onChange={(e) =>
                          updateVehicleConfig(vehicle.id, {
                            explodedFactor: Number(e.target.value),
                          })
                        }
                        className="w-24 accent-amber-500"
                      />
                    </label>
                  )}
                </div>

                {/* Camera Angles & Environment Stage */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5">
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="mr-1 text-[11px] text-slate-400">Camera:</span>
                    {CAMERA_PRESET_BUTTONS.filter(
                      (btn) => !btn.requiresCockpit || vehicle.supportedControls.cockpitCamera,
                    ).map((btn) => (
                      <button
                        key={btn.id}
                        type="button"
                        onClick={() => setCameraPreset(btn.id)}
                        className={`rounded px-2.5 py-1 text-[11px] font-medium transition-colors ${
                          cameraPreset === btn.id
                            ? 'bg-slate-200 text-slate-950'
                            : 'bg-white/5 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        {btn.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-1">
                    <span className="mr-1 text-[11px] text-slate-400">Stage:</span>
                    {TRANSPORTATION_ENVIRONMENTS.map((env) => (
                      <button
                        key={env.id}
                        type="button"
                        onClick={() => setEnvironmentId(env.id)}
                        className={`rounded px-2 py-1 text-[11px] font-medium transition-colors ${
                          activeEnvironmentId === env.id
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-white/5 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        {env.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Tab 4: Specifications & Configuration Summary */}
            {activeTab === 'specs' && (
              <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="space-y-1.5 text-xs md:col-span-1">
                  <div className="font-semibold text-white">Design Philosophy</div>
                  <p className="leading-relaxed text-slate-300">{vehicle.designPhilosophy}</p>
                  <div className="pt-1 text-[11px] text-amber-400">
                    Active Config: {currentPaint.name} ({config.finishType})
                    {vehicle.supportedControls.wheels ? ` · ${currentWheel.name}` : ''}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs md:col-span-2">
                  {[
                    ['Powertrain', vehicle.specifications.powertrain],
                    ['Energy / Battery', vehicle.specifications.batteryOrEnergy],
                    ['Estimated Range', vehicle.specifications.estimatedRange],
                    ['Power Output', vehicle.specifications.powerOutput],
                    ['Acceleration', vehicle.specifications.acceleration],
                    ['Max Speed', vehicle.specifications.maxSpeed],
                    ['Dimensions', vehicle.specifications.dimensions],
                    ['Capacity', vehicle.specifications.seatingCapacity],
                  ].map(([label, val]) => (
                    <div key={String(label)} className="border-b border-white/10 pb-1">
                      <div className="text-[11px] text-slate-400">{label}</div>
                      <div className="font-mono-tabular font-medium text-slate-100">
                        {val ?? 'Not applicable'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
