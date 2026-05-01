import type { ReactElement } from "react";
import { describe, it, beforeEach, expect, vi } from "vitest";
import { render, screen, waitFor, fireEvent, act } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { AllCountriesYieldChart } from "@/components/chart/AllCountriesYieldChart";
import { FrenchDissolutionZoom } from "@/components/chart/FrenchDissolutionZoom";
import { FrenchRepricingSinceECB2022 } from "@/components/chart/FrenchRepricingSinceECB2022";
import { OneYearYieldChangeSignedLog } from "@/components/chart/OneYearYieldChangeSignedLog";
import { OneYearHallOfFame } from "@/components/chart/OneYearHallOfFame";
import { FranceYieldRankChart } from "@/components/chart/FranceYieldRankChart";
import { WhyThisWebsitePage } from "@/components/workspace/WhyThisWebsitePage";
import { LabEntryPage } from "@/components/workspace/LabEntryPage";
import { April15LeaguePage } from "@/components/workspace/April15LeaguePage";
import { NiceFiguresPage } from "@/components/workspace/NiceFiguresPage";
import CustomAnalysis from "@/pages/CustomAnalysis";
import NotFound from "@/pages/NotFound";
import Index from "@/pages/Index";
import { useAppStore, type WorkspacePanel, MAX_WORKSPACE_PANEL } from "@/store/useAppStore";
import { LAST_DATE } from "@/data/yields";
import { messages } from "@/i18n/messages";
import type { AppLocale } from "@/i18n/locale";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

function wrap(ui: ReactElement, route = "/") {
  return (
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
    </QueryClientProvider>
  );
}

describe("i18n parity", () => {
  it("French and English message catalogs share the same keys", () => {
    const enKeys = new Set(Object.keys(messages.en));
    const frKeys = new Set(Object.keys(messages.fr));
    const missingInFr = [...enKeys].filter((k) => !frKeys.has(k));
    const missingInEn = [...frKeys].filter((k) => !enKeys.has(k));
    expect(missingInFr, `Missing in fr: ${missingInFr.join(", ")}`).toEqual([]);
    expect(missingInEn, `Missing in en: ${missingInEn.join(", ")}`).toEqual([]);
  });
});

describe("chart panels mount without throwing", () => {
  beforeEach(() => {
    useAppStore.setState({
      date: LAST_DATE,
      workspacePanel: 0,
      playing: false,
      locale: "en",
    });
  });

  const cases: { name: string; el: ReactElement }[] = [
    { name: "AllCountriesYieldChart", el: <AllCountriesYieldChart /> },
    { name: "FrenchDissolutionZoom", el: <FrenchDissolutionZoom /> },
    { name: "FrenchRepricingSinceECB2022", el: <FrenchRepricingSinceECB2022 /> },
    { name: "OneYearYieldChangeSignedLog", el: <OneYearYieldChangeSignedLog /> },
    { name: "OneYearHallOfFame", el: <OneYearHallOfFame /> },
    { name: "FranceYieldRankChart", el: <FranceYieldRankChart /> },
    { name: "April15LeaguePage", el: <April15LeaguePage /> },
    { name: "NiceFiguresPage", el: <NiceFiguresPage /> },
    { name: "WhyThisWebsitePage", el: <WhyThisWebsitePage /> },
  ];

  for (const { name, el } of cases) {
    it(name, () => {
      const { unmount } = render(wrap(el));
      expect(screen.queryByText(/Panel error/i)).toBeNull();
      unmount();
    });
  }

  it("LabEntryPage (needs Router for Link)", () => {
    const { unmount } = render(wrap(<LabEntryPage />));
    expect(screen.queryByText(/Panel error/i)).toBeNull();
    unmount();
  });
});

describe("routes", () => {
  beforeEach(() => {
    useAppStore.setState({
      date: LAST_DATE,
      workspacePanel: 0,
      playing: false,
      locale: "en",
    });
  });

  it("custom analysis page renders", async () => {
    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={["/custom-analysis"]}>
          <Routes>
            <Route path="/custom-analysis" element={<CustomAnalysis />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );
    await waitFor(() => {
      expect(document.body.textContent?.length).toBeGreaterThan(50);
    });
  });

  it("not found renders", () => {
    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={["/nope"]}>
          <Routes>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );
    expect(screen.getByRole("heading", { level: 1 })).toBeTruthy();
  });

  it(
    "index: dismiss splash and cycle workspace panels without error boundary",
    async () => {
      vi.useFakeTimers();
      render(
        <QueryClientProvider client={queryClient}>
          <MemoryRouter initialEntries={["/"]}>
            <Routes>
              <Route path="/" element={<Index />} />
            </Routes>
          </MemoryRouter>
        </QueryClientProvider>,
      );

      await act(async () => {
        vi.advanceTimersByTime(2000);
      });
      const start = screen.getByRole("button", { name: /start/i });
      expect(start).not.toBeDisabled();
      await act(async () => {
        fireEvent.click(start);
      });
      vi.useRealTimers();

      await waitFor(
        () => {
          expect(screen.queryByText(messages.en["splash.title"])).toBeNull();
        },
        { timeout: 15_000 },
      );

      for (let p = 0; p <= MAX_WORKSPACE_PANEL; p++) {
        await act(async () => {
          useAppStore.getState().setWorkspacePanel(p as WorkspacePanel);
        });
        await waitFor(
          () => {
            expect(screen.queryByText(/Panel error/i)).toBeNull();
          },
          { timeout: 15_000 },
        );
      }
    },
    60_000,
  );

  it("index in French locale still dismisses splash", async () => {
    useAppStore.setState({ locale: "fr" as AppLocale });
    vi.useFakeTimers();
    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={["/"]}>
          <Routes>
            <Route path="/" element={<Index />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );
    await act(async () => {
      vi.advanceTimersByTime(2000);
    });
    const labelFr = messages.fr["splash.start"];
    const btn = screen.getByRole("button", { name: labelFr });
    expect(btn).not.toBeDisabled();
    await act(async () => {
      fireEvent.click(btn);
    });
    vi.useRealTimers();
    await waitFor(() => {
      expect(screen.queryByRole("button", { name: labelFr })).toBeNull();
    });
  });
});
