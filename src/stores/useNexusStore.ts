import { create } from 'zustand';
import { WORLD_ZONES } from '@/src/data/portfolio';
import { TRANSPORTATION_VEHICLES } from '@/src/data/vehicles';
import { audioEngine } from '@/src/services/audio/audioEngine';
import type {
  AppOverlayMode,
  CameraViewPreset,
  PaintFinishType,
  QualityMode,
  TransportationCategory,
  TransportationEnvironmentId,
  VehicleConfigurationState,
  WheelDesignId,
  WorldZoneId,
} from '@/src/types';

const PREFS_STORAGE_KEY = 'nexus_preferences_v1';
const VEHICLE_CONFIGS_STORAGE_KEY = 'nexus_vehicle_configs_v1';

interface SafeStoredPreferences {
  quality: QualityMode;
  audioVolume: number;
  lastVehicleId: string;
}

function readSafePreferences(): Partial<SafeStoredPreferences> {
  if (typeof window === 'undefined') {
    return {};
  }
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Partial<SafeStoredPreferences>;
    return {
      quality:
        parsed.quality === 'HIGH' || parsed.quality === 'BALANCED' || parsed.quality === 'LOW'
          ? parsed.quality
          : undefined,
      audioVolume:
        typeof parsed.audioVolume === 'number' &&
        parsed.audioVolume >= 0 &&
        parsed.audioVolume <= 1
          ? parsed.audioVolume
          : undefined,
      lastVehicleId: typeof parsed.lastVehicleId === 'string' ? parsed.lastVehicleId : undefined,
    };
  } catch {
    return {};
  }
}

function saveSafePreferences(prefs: SafeStoredPreferences): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

function readStoredVehicleConfigs(): Record<string, VehicleConfigurationState> {
  if (typeof window === 'undefined') {
    return {};
  }
  try {
    const raw = window.localStorage.getItem(VEHICLE_CONFIGS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, VehicleConfigurationState>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveStoredVehicleConfigs(configs: Record<string, VehicleConfigurationState>): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(VEHICLE_CONFIGS_STORAGE_KEY, JSON.stringify(configs));
  } catch {
    // Ignore storage errors
  }
}

export function buildDefaultVehicleConfig(vehicleId: string): VehicleConfigurationState {
  const vehicle =
    TRANSPORTATION_VEHICLES.find((v) => v.id === vehicleId) ?? TRANSPORTATION_VEHICLES[0];
  return {
    paintId: vehicle.defaultPaintId,
    finishType: 'metallic',
    wheelId: vehicle.defaultWheelId,
    headlightsOn: true,
    taillightsOn: true,
    doorsOpen: false,
    spoilerDeployed: false,
    explodedFactor: 0,
    autoRotate: true,
  };
}

export interface NexusStoreState {
  // Navigation & Experience Modes
  experienceMode: 'world' | 'transportation' | 'fallback-2d';
  activeZone: WorldZoneId;
  nearbyZone: WorldZoneId | null;
  nearbyProjectId: string | null;
  overlayMode: AppOverlayMode;
  selectedProjectId: string | null;
  teleportTarget: { position: [number, number, number]; nonce: number } | null;

  // Player & Mobile Controls
  mobileInput: { x: number; y: number; jump: boolean };
  hudCollapsed: boolean;
  reducedMotion: boolean;

  // Rendering & Audio Preferences
  quality: QualityMode;
  audioEnabled: boolean;
  audioVolume: number;

  // Transportation Exhibition & Configurator
  activeTransportCategory: TransportationCategory;
  selectedVehicleId: string;
  activeEnvironmentId: TransportationEnvironmentId;
  cameraPreset: CameraViewPreset;
  cameraPresetNonce: number;
  vehicleConfigs: Record<string, VehicleConfigurationState>;
  comparisonIds: string[];
  comparisonOpen: boolean;

  // Experimental Lab Interactive State
  labWaveIntensity: number;
  labPhysicsPulseNonce: number;

  // Actions
  setExperienceMode: (mode: 'world' | 'transportation' | 'fallback-2d') => void;
  setActiveZone: (zone: WorldZoneId) => void;
  setNearbyZone: (zone: WorldZoneId | null) => void;
  setNearbyProjectId: (id: string | null) => void;
  setOverlayMode: (mode: AppOverlayMode) => void;
  openProjectDetail: (projectId: string) => void;
  teleportToZone: (zone: WorldZoneId) => void;
  setMobileInput: (input: Partial<{ x: number; y: number; jump: boolean }>) => void;
  setHudCollapsed: (collapsed: boolean) => void;
  setReducedMotion: (reduced: boolean) => void;
  setQuality: (quality: QualityMode) => void;
  toggleAudio: () => void;
  setAudioVolume: (volume: number) => void;

  // Transportation Actions
  setTransportCategory: (cat: TransportationCategory) => void;
  selectVehicle: (vehicleId: string) => void;
  setEnvironmentId: (env: TransportationEnvironmentId) => void;
  setCameraPreset: (preset: CameraViewPreset) => void;
  updateVehicleConfig: (
    vehicleId: string,
    patch: Partial<VehicleConfigurationState>,
  ) => void;
  setVehiclePaint: (vehicleId: string, paintId: string) => void;
  setVehicleFinish: (vehicleId: string, finishType: PaintFinishType) => void;
  setVehicleWheel: (vehicleId: string, wheelId: WheelDesignId) => void;
  resetVehicleConfig: (vehicleId: string) => void;
  toggleComparisonVehicle: (vehicleId: string) => void;
  setComparisonOpen: (open: boolean) => void;

  // Lab Actions
  setLabWaveIntensity: (intensity: number) => void;
  triggerLabPhysicsPulse: () => void;
}

const storedPrefs = readSafePreferences();
const initialVehicleId =
  storedPrefs.lastVehicleId &&
  TRANSPORTATION_VEHICLES.some((v) => v.id === storedPrefs.lastVehicleId)
    ? storedPrefs.lastVehicleId
    : TRANSPORTATION_VEHICLES[0].id;
const initialVehicle =
  TRANSPORTATION_VEHICLES.find((v) => v.id === initialVehicleId) ?? TRANSPORTATION_VEHICLES[0];

const storedConfigs = readStoredVehicleConfigs();
const initialConfigs: Record<string, VehicleConfigurationState> = {};
for (const v of TRANSPORTATION_VEHICLES) {
  initialConfigs[v.id] = {
    ...buildDefaultVehicleConfig(v.id),
    ...(storedConfigs[v.id] ?? {}),
  };
}

export const useNexusStore = create<NexusStoreState>((set, get) => ({
  experienceMode: 'world',
  activeZone: 'arrival',
  nearbyZone: null,
  nearbyProjectId: null,
  overlayMode: 'none',
  selectedProjectId: null,
  teleportTarget: null,

  mobileInput: { x: 0, y: 0, jump: false },
  hudCollapsed: false,
  reducedMotion:
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,

  quality: storedPrefs.quality ?? 'HIGH',
  audioEnabled: false,
  audioVolume: storedPrefs.audioVolume ?? 0.35,

  activeTransportCategory: initialVehicle.category,
  selectedVehicleId: initialVehicle.id,
  activeEnvironmentId: initialVehicle.environmentId,
  cameraPreset: 'three-quarter',
  cameraPresetNonce: 0,
  vehicleConfigs: initialConfigs,
  comparisonIds: ['aether-gtr', 'veloce-s4'],
  comparisonOpen: false,

  labWaveIntensity: 0.6,
  labPhysicsPulseNonce: 0,

  setExperienceMode: (mode) => {
    audioEngine.playPortalTransition();
    set({ experienceMode: mode, overlayMode: 'none' });
  },

  setActiveZone: (zone) => set({ activeZone: zone }),
  setNearbyZone: (zone) => set({ nearbyZone: zone }),
  setNearbyProjectId: (id) => set({ nearbyProjectId: id }),

  setOverlayMode: (mode) => {
    audioEngine.playUiClick();
    set({ overlayMode: mode });
  },

  openProjectDetail: (projectId) => {
    audioEngine.playUiClick();
    set({ selectedProjectId: projectId, overlayMode: 'projects' });
  },

  teleportToZone: (zoneId) => {
    const zone = WORLD_ZONES.find((z) => z.id === zoneId);
    if (!zone) return;
    audioEngine.playPortalTransition();
    set((state) => ({
      experienceMode: state.experienceMode === 'fallback-2d' ? 'fallback-2d' : 'world',
      activeZone: zoneId,
      overlayMode: 'none',
      teleportTarget: {
        position: zone.spawnOffset,
        nonce: (state.teleportTarget?.nonce ?? 0) + 1,
      },
    }));
  },

  setMobileInput: (input) =>
    set((state) => ({
      mobileInput: { ...state.mobileInput, ...input },
    })),

  setHudCollapsed: (collapsed) => set({ hudCollapsed: collapsed }),
  setReducedMotion: (reduced) => set({ reducedMotion: reduced }),

  setQuality: (quality) => {
    const state = get();
    saveSafePreferences({
      quality,
      audioVolume: state.audioVolume,
      lastVehicleId: state.selectedVehicleId,
    });
    set({ quality });
  },

  toggleAudio: () => {
    const next = !get().audioEnabled;
    audioEngine.setVolume(get().audioVolume);
    audioEngine.setEnabled(next);
    set({ audioEnabled: next });
  },

  setAudioVolume: (volume) => {
    const clamped = Math.max(0, Math.min(1, volume));
    audioEngine.setVolume(clamped);
    const state = get();
    saveSafePreferences({
      quality: state.quality,
      audioVolume: clamped,
      lastVehicleId: state.selectedVehicleId,
    });
    set({ audioVolume: clamped });
  },

  setTransportCategory: (cat) => {
    const firstMatch = TRANSPORTATION_VEHICLES.find((v) => v.category === cat);
    audioEngine.playUiClick();
    if (firstMatch) {
      set({
        activeTransportCategory: cat,
        selectedVehicleId: firstMatch.id,
        activeEnvironmentId: firstMatch.environmentId,
        cameraPreset: 'three-quarter',
        cameraPresetNonce: get().cameraPresetNonce + 1,
      });
    } else {
      set({ activeTransportCategory: cat });
    }
  },

  selectVehicle: (vehicleId) => {
    const vehicle = TRANSPORTATION_VEHICLES.find((v) => v.id === vehicleId);
    if (!vehicle) return;
    audioEngine.playEvPowerSweep();
    const state = get();
    saveSafePreferences({
      quality: state.quality,
      audioVolume: state.audioVolume,
      lastVehicleId: vehicle.id,
    });
    set({
      selectedVehicleId: vehicle.id,
      activeTransportCategory: vehicle.category,
      activeEnvironmentId: vehicle.environmentId,
      cameraPreset: 'three-quarter',
      cameraPresetNonce: state.cameraPresetNonce + 1,
    });
  },

  setEnvironmentId: (env) => {
    audioEngine.playUiClick();
    set({ activeEnvironmentId: env });
  },

  setCameraPreset: (preset) => {
    audioEngine.playUiClick();
    set((state) => ({
      cameraPreset: preset,
      cameraPresetNonce: state.cameraPresetNonce + 1,
    }));
  },

  updateVehicleConfig: (vehicleId, patch) => {
    set((state) => {
      const current = state.vehicleConfigs[vehicleId] ?? buildDefaultVehicleConfig(vehicleId);
      const next = { ...current, ...patch };
      const all = { ...state.vehicleConfigs, [vehicleId]: next };
      saveStoredVehicleConfigs(all);
      return { vehicleConfigs: all };
    });
  },

  setVehiclePaint: (vehicleId, paintId) => {
    audioEngine.playVehicleToggle(true);
    get().updateVehicleConfig(vehicleId, { paintId });
  },

  setVehicleFinish: (vehicleId, finishType) => {
    audioEngine.playUiClick();
    get().updateVehicleConfig(vehicleId, { finishType });
  },

  setVehicleWheel: (vehicleId, wheelId) => {
    audioEngine.playVehicleToggle(true);
    get().updateVehicleConfig(vehicleId, { wheelId });
  },

  resetVehicleConfig: (vehicleId) => {
    audioEngine.playUiClick();
    const defaults = buildDefaultVehicleConfig(vehicleId);
    set((state) => {
      const all = { ...state.vehicleConfigs, [vehicleId]: defaults };
      saveStoredVehicleConfigs(all);
      return { vehicleConfigs: all };
    });
  },

  toggleComparisonVehicle: (vehicleId) => {
    audioEngine.playUiClick();
    set((state) => {
      const exists = state.comparisonIds.includes(vehicleId);
      if (exists) {
        return {
          comparisonIds: state.comparisonIds.filter((id) => id !== vehicleId),
        };
      }
      const next = [...state.comparisonIds, vehicleId].slice(-3);
      return { comparisonIds: next };
    });
  },

  setComparisonOpen: (open) => {
    audioEngine.playUiClick();
    set({ comparisonOpen: open });
  },

  setLabWaveIntensity: (intensity) => set({ labWaveIntensity: intensity }),
  triggerLabPhysicsPulse: () => {
    audioEngine.playVehicleToggle(true);
    set((state) => ({ labPhysicsPulseNonce: state.labPhysicsPulseNonce + 1 }));
  },
}));
