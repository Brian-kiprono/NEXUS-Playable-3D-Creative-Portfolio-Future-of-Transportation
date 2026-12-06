import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TopNavBar } from '@/src/components/layout/TopNavBar';
import { AdminPanelModal } from '@/src/features/admin/AdminPanelModal';
import { ContactModal } from '@/src/features/contact/ContactModal';
import { Portfolio2DFallback } from '@/src/features/fallback/Portfolio2DFallback';
import { TransportationConfiguratorHud } from '@/src/features/transportation/TransportationConfiguratorHud';
import { VehicleComparisonModal } from '@/src/features/transportation/VehicleComparisonModal';
import { useNexusStore } from '@/src/stores/useNexusStore';

describe('NEXUS UI & Accessibility Integration', () => {
  beforeEach(() => {
    useNexusStore.setState({
      experienceMode: 'world',
      overlayMode: 'none',
      comparisonOpen: false,
      comparisonIds: ['aether-gtr', 'veloce-s4'],
      selectedVehicleId: 'aether-gtr',
      activeTransportCategory: 'automobiles',
    });
  });

  it('renders 3-zone TopNavBar and opens Mobility and Projects views on click', () => {
    render(<TopNavBar />);
    expect(screen.getByText('NEXUS')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Projects' }));
    expect(useNexusStore.getState().overlayMode).toBe('projects');

    fireEvent.click(screen.getByRole('button', { name: 'Mobility' }));
    expect(useNexusStore.getState().experienceMode).toBe('transportation');
  });

  it('hides wheel customization controls when viewing a non-wheeled vehicle', () => {
    useNexusStore.getState().selectVehicle('nautica-hydrofoil');
    render(<TransportationConfiguratorHud glbLoaded={false} />);

    fireEvent.click(screen.getByRole('button', { name: '2. Paint & Wheels' }));
    expect(
      screen.getByText(/Wheel controls are hidden because this model has no road wheels/i),
    ).toBeInTheDocument();
  });

  it('renders honest N/A specs and concept disclaimers in VehicleComparisonModal', () => {
    useNexusStore.setState({
      comparisonOpen: true,
      comparisonIds: ['aether-gtr', 'maglev-zephyr'],
    });
    render(<VehicleComparisonModal />);
    expect(screen.getByText(/Illustrative Concept Specifications/i)).toBeInTheDocument();
    expect(screen.getAllByText('Aether GT-R Concept').length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText('Maglev Zephyr-600').length).toBeGreaterThanOrEqual(2);
  });

  it('locks administrative operations when Firebase credentials are not configured', () => {
    useNexusStore.setState({ overlayMode: 'admin' });
    render(<AdminPanelModal />);
    expect(
      screen.getByText(/Administrative Operations Intentionally Disabled/i),
    ).toBeInTheDocument();
  });

  it('validates empty ContactModal submission with accessible error alerts', async () => {
    useNexusStore.setState({ overlayMode: 'contact' });
    render(<ContactModal />);
    fireEvent.click(screen.getByRole('button', { name: /Send Inquiry/i }));
    const alerts = await screen.findAllByRole('alert');
    expect(alerts.length).toBeGreaterThanOrEqual(3);
  });

  it('renders accessible 2D fallback content when WebGL is unavailable', () => {
    render(<Portfolio2DFallback webglSupported={false} />);
    expect(
      screen.getByText(/WebGL Unavailable — Accessible 2D Portfolio Mode/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/Future of Transportation Exhibition/i)).toBeInTheDocument();
  });

  it('recovers cleanly via ErrorBoundary fallback action when viewport throws', async () => {
    const { ErrorBoundary } = await import('@/src/components/ui/ErrorBoundary');
    let shouldThrow = true;
    function Bomb() {
      if (shouldThrow) {
        throw new Error('Simulated viewport failure');
      }
      return <div>Viewport Recovered</div>;
    }
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      render(
        <ErrorBoundary fallbackTitle="3D World Viewport Encountered an Issue">
          <Bomb />
        </ErrorBoundary>,
      );
      expect(
        screen.getByText('3D World Viewport Encountered an Issue'),
      ).toBeInTheDocument();
      shouldThrow = false;
      fireEvent.click(screen.getByRole('button', { name: 'Retry Viewport' }));
      expect(screen.getByText('Viewport Recovered')).toBeInTheDocument();
    } finally {
      spy.mockRestore();
    }
  });
});
