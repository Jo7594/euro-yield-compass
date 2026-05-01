import { ChevronLeft, ChevronRight } from "lucide-react";
import { MAX_WORKSPACE_PANEL, useAppStore } from "@/store/useAppStore";
import type { WorkspacePanel } from "@/store/useAppStore";
import { useT } from "@/i18n/useT";
import { cn } from "@/lib/utils";

export function WorkspacePanelNav() {
  const panel = useAppStore((s) => s.workspacePanel);
  const setPanel = useAppStore((s) => s.setWorkspacePanel);
  const t = useT();
  const pageCount = MAX_WORKSPACE_PANEL + 1;

  return (
    <>
      <div className="fixed left-1/2 top-[76px] -translate-x-1/2 z-40 flex items-center gap-1.5 rounded-full border border-border bg-background/90 px-2 py-1 shadow-soft backdrop-blur-sm">
        {Array.from({ length: pageCount }, (_, index) => {
          const page = index as WorkspacePanel;
          const isActive = panel === page;
          return (
            <button
              key={page}
              type="button"
              aria-label={t("nav.goPage", { n: index + 1 })}
              title={t("nav.pageOf", { n: index + 1, total: pageCount })}
              onClick={() => setPanel(page)}
              className={cn(
                "h-2.5 rounded-full transition-all",
                isActive
                  ? "w-6 bg-foreground"
                  : "w-2.5 bg-muted-foreground/35 hover:bg-muted-foreground/65",
              )}
            />
          );
        })}
      </div>

      <button
        type="button"
        aria-label={t("nav.prev")}
        title={t("nav.prev")}
        disabled={panel === 0}
        onClick={() => setPanel(Math.max(0, panel - 1) as WorkspacePanel)}
        className={cn(
          "fixed left-2 md:left-4 top-1/2 -translate-y-1/2 z-40",
          "h-11 w-11 rounded-full border border-border bg-background/90 backdrop-blur-sm shadow-elevated",
          "flex items-center justify-center text-foreground transition-all",
          "hover:bg-accent/60 hover:border-border-strong",
          "disabled:opacity-25 disabled:pointer-events-none",
        )}
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        type="button"
        aria-label={t("nav.next")}
        title={t("nav.next")}
        disabled={panel === MAX_WORKSPACE_PANEL}
        onClick={() => setPanel(Math.min(MAX_WORKSPACE_PANEL, panel + 1) as WorkspacePanel)}
        className={cn(
          "fixed right-2 md:right-4 top-1/2 -translate-y-1/2 z-40",
          "h-11 w-11 rounded-full border border-border bg-background/90 backdrop-blur-sm shadow-elevated",
          "flex items-center justify-center text-foreground transition-all",
          "hover:bg-accent/60 hover:border-border-strong",
          "disabled:opacity-25 disabled:pointer-events-none",
        )}
      >
        <ChevronRight className="h-5 w-5" />
      </button>
    </>
  );
}
