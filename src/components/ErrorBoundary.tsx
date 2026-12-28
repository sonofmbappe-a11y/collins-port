import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = { hasError: false };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Unhandled application error:', error, info);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F6F4EF] text-[#151614] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#DFDBD2] rounded-sm p-8 space-y-4">
            <h1 className="font-display text-2xl font-medium">Something went wrong</h1>
            <p className="text-sm text-[#4A4C46] leading-relaxed">
              The page ran into an unexpected error. Refreshing the page usually resolves it.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-[#151614] text-[#F6F4EF] hover:bg-[#4B5842] text-sm font-medium rounded-sm transition-colors"
            >
              Reload page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
