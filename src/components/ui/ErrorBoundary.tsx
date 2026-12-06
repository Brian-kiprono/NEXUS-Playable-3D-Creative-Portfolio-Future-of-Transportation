import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallbackTitle?: string;
  onFallbackAction?: () => void;
  fallbackActionLabel?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('NEXUS ErrorBoundary caught an error:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="flex min-h-[320px] w-full flex-col items-center justify-center rounded-xl border border-white/10 bg-[#121721] p-8 text-center text-slate-200"
        >
          <h2 className="font-display text-xl font-semibold text-white">
            {this.props.fallbackTitle ?? '3D Viewport Unavailable'}
          </h2>
          <p className="mt-2 max-w-md text-sm text-slate-400">
            {this.state.message}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-white/10"
            >
              Retry Viewport
            </button>
            {this.props.onFallbackAction && (
              <button
                type="button"
                onClick={this.props.onFallbackAction}
                className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400"
              >
                {this.props.fallbackActionLabel ?? 'Open 2D Portfolio Overview'}
              </button>
            )}
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
