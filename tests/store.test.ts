import { beforeEach, describe, expect, it } from 'vitest';
import { TRANSPORTATION_VEHICLES } from '@/src/data/vehicles';
import { buildDefaultVehicleConfig, useNexusStore } from '@/src/stores/useNexusStore';

describe('NEXUS Zustand Store & Configurator State', () => {
  beforeEach(() => {
    useNexusStore.getState().resetVehicleConfig('aether-gtr');
    useNexusStore.setState({
      experienceMode: 'world',
      overlayMode: 'none',
      comparisonIds: ['aether-gtr', 'veloce-s4'],
      quality: 'HIGH',
    });
  });

  it('updates paint, finish, wheel design, and resets cleanly to vehicle defaults', () => {
    const store = useNexusStore.getState();
    store.setVehiclePaint('aether-gtr', 'midnight-cobalt');
    store.setVehicleFinish('aether-gtr', 'matte');
    store.setVehicleWheel('aether-gtr', 'carbon-monoblock');
    store.updateVehicleConfig('aether-gtr', { doorsOpen: true, explodedFactor: 0.75 });

    const modified = useNexusStore.getState().vehicleConfigs['aether-gtr'];
    expect(modified.paintId).toBe('midnight-cobalt');
    expect(modified.finishType).toBe('matte');
    expect(modified.wheelId).toBe('carbon-monoblock');
    expect(modified.doorsOpen).toBe(true);
    expect(modified.explodedFactor).toBe(0.75);

    useNexusStore.getState().resetVehicleConfig('aether-gtr');
    const resetState = useNexusStore.getState().vehicleConfigs['aether-gtr'];
    expect(resetState).toEqual(buildDefaultVehicleConfig('aether-gtr'));
  });

  it('switches categories and syncs environment to the selected vehicle', () => {
    useNexusStore.getState().setTransportCategory('marine');
    const state = useNexusStore.getState();
    expect(state.selectedVehicleId).toBe('nautica-hydrofoil');
    expect(state.activeEnvironmentId).toBe('coastal-pier');
  });

  it('caps side-by-side comparison selection at 3 vehicles', () => {
    const store = useNexusStore.getState();
    store.toggleComparisonVehicle('horizon-evtol');
    store.toggleComparisonVehicle('maglev-zephyr');
    expect(useNexusStore.getState().comparisonIds.length).toBe(3);
    expect(useNexusStore.getState().comparisonIds).toContain('maglev-zephyr');
  });

  it('maintains valid default paint and wheel IDs across every exhibition vehicle', () => {
    for (const v of TRANSPORTATION_VEHICLES) {
      const cfg = buildDefaultVehicleConfig(v.id);
      expect(cfg.paintId).toBe(v.defaultPaintId);
      expect(cfg.wheelId).toBe(v.defaultWheelId);
    }
  });
});
