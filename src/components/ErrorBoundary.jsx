import { Component } from "react";
import { RotateCcw, ShieldAlert } from "lucide-react";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);

    this.state = {
      hasError: false,
      errorMessage: "",
    };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || "Unknown application error.",
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error("LightGuard AI caught an app error:", error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <main className="min-h-screen bg-slate-950 px-6 py-10 text-white">
        <section className="mx-auto max-w-3xl rounded-3xl border border-red-500/30 bg-red-950/20 p-8 shadow-2xl">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-2xl bg-red-500/10 p-3">
              <ShieldAlert className="h-8 w-8 text-red-300" />
            </div>

            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-red-300">
                LightGuard AI
              </p>

              <h1 className="text-3xl font-bold">Something went wrong</h1>
            </div>
          </div>

          <p className="text-red-100/80">
            The app hit an unexpected error. Your wallet and funds are safe
            because this app is read-only and does not ask for signatures.
          </p>

          <div className="mt-5 rounded-2xl border border-red-500/30 bg-slate-950/50 p-4">
            <p className="font-semibold text-red-200">Error detail</p>
            <p className="mt-2 break-words font-mono text-sm text-red-100/80">
              {this.state.errorMessage}
            </p>
          </div>

          <button
            type="button"
            onClick={this.handleReload}
            className="mt-6 flex items-center justify-center gap-2 rounded-2xl bg-red-300 px-5 py-3 font-semibold text-slate-950 transition hover:bg-red-200"
          >
            <RotateCcw className="h-5 w-5" />
            Reload app
          </button>
        </section>
      </main>
    );
  }
}

export default ErrorBoundary;
