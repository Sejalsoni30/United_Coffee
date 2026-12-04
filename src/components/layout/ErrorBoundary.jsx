import React from 'react';
import { BUSINESS } from '../../data/content';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    if (import.meta.env.DEV) {
      console.error('ErrorBoundary caught:', error, info);
    }
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-espresso px-6 text-center text-cream">
          <p className="text-xs uppercase tracking-editorial text-crema">
            {BUSINESS.brand}
          </p>
          <h1 className="mt-4 font-display text-4xl font-semibold sm:text-5xl">
            Something interrupted the pour.
          </h1>
          <p className="mt-4 max-w-md text-sm text-cream/75">
            Please refresh the page to reload the interactive experience.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="touch-target mt-8 rounded-full border border-crema/40 bg-roast px-7 py-3 text-xs font-semibold uppercase tracking-editorial text-crema transition hover:border-crema hover:bg-cocoa"
          >
            Reload Experience
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
