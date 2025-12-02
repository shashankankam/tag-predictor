import React from "react";

type ErrorBoundaryProps = {
  children: React.ReactNode;
};

type ErrorBoundaryState = {
  hasError: boolean;
  error?: Error;
};

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Uncaught error in ErrorBoundary:", error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: undefined });
    // Optional: you could also trigger a full reload:
    // window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full bg-slate-900 text-slate-100 flex items-center justify-center px-4">
          <div className="max-w-lg w-full bg-slate-950 border border-red-500/40 rounded-2xl p-6 shadow-xl">
            <h1 className="text-xl font-semibold mb-2 text-red-200">
              Something went wrong
            </h1>
            <p className="text-sm text-slate-200 mb-4">
              An unexpected error occurred in the UI. You can try reloading the
              page or resetting the app state.
            </p>
            {this.state.error && (
              <pre className="text-xs text-red-200 bg-slate-900/80 rounded-md p-3 max-h-40 overflow-auto mb-4">
                {this.state.error.message}
              </pre>
            )}
            <button
              onClick={this.handleReset}
              className="inline-flex items-center rounded-md bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-600 transition"
            >
              Reset UI
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
