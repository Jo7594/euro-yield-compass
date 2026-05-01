import { Component, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

/** Sur Vercel / prod, une erreur non catchée = écran blanc ; on affiche au moins le message. */
class RootErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error): { error: Error } {
    return { error };
  }

  componentDidCatch(error: Error) {
    console.error("Root render error:", error);
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: "2rem", fontFamily: "system-ui,sans-serif", maxWidth: 560, lineHeight: 1.5 }}>
          <h1 style={{ fontSize: "1.25rem", marginBottom: 8 }}>Something went wrong</h1>
          <pre style={{ fontSize: 13, color: "#333", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
            {this.state.error.message}
          </pre>
          <p style={{ color: "#555", fontSize: 13, marginTop: 16 }}>
            Try a hard refresh (Cmd+Shift+R / Ctrl+Shift+R). Open the browser console (F12) for the full stack
            trace.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

const el = document.getElementById("root");
if (!el) {
  throw new Error('Missing #root in index.html');
}

createRoot(el).render(
  <RootErrorBoundary>
    <App />
  </RootErrorBoundary>,
);
