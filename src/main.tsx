import { Component, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

/** Évite l’écran blanc quand un chunk JS ne charge pas (déploiement / cache) ou autre erreur globale hors React. */
function installAssetFailureFallback(root: HTMLElement) {
  const show = (title: string, detail: string) => {
    root.innerHTML = `<div style="padding:2rem;font-family:system-ui,sans-serif;max-width:560px;line-height:1.5;background:#f4efe6;color:#121820;min-height:100vh;box-sizing:border-box">
      <h1 style="font-size:1.15rem;margin:0 0 10px">${title}</h1>
      <pre style="font-size:12px;white-space:pre-wrap;word-break:break-word;background:#e8e0d4;padding:12px;border-radius:8px;margin:0">${detail.replace(/</g, "&lt;")}</pre>
      <p style="font-size:13px;color:#333;margin-top:16px">Try <strong>Cmd+Shift+R</strong> (Mac) or <strong>Ctrl+Shift+R</strong> (Windows) to reload without cache.</p>
    </div>`;
  };

  window.addEventListener("error", (event) => {
    const t = event.target;
    if (t instanceof HTMLScriptElement && t.src) {
      show("Failed to load script", t.src);
    }
  });

  window.addEventListener("unhandledrejection", (event) => {
    const msg = String(
      event.reason instanceof Error ? event.reason.message : event.reason ?? "",
    );
    if (/chunk|dynamically imported module|Importing a module script failed/i.test(msg)) {
      show("Failed to load part of the app", msg || "dynamic import");
    }
  });
}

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

installAssetFailureFallback(el);

try {
  createRoot(el).render(
    <RootErrorBoundary>
      <App />
    </RootErrorBoundary>,
  );
} catch (e) {
  const msg = e instanceof Error ? e.message : String(e);
  el.innerHTML = `<div style="padding:2rem;font-family:system-ui,sans-serif"><h1 style="font-size:1.15rem">Bootstrap error</h1><pre style="font-size:12px;white-space:pre-wrap">${msg.replace(/</g, "&lt;")}</pre></div>`;
}
