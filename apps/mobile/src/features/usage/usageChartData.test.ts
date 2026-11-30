import { describe, expect, it, vi } from "vite-plus/test";

import { buildChartDays } from "./usageChartData";

vi.mock("./usageProviders", () => ({ PROVIDER_ORDER: ["codex", "claude"] }));

describe("mobile usage chart", () => {
  const days = ["2025-12-29", "2025-12-30", "2025-12-31", "2026-01-01", "2026-01-02"];
  const daily = [
    {
      day: days[0]!,
      costUsd: 2,
      totalTokens: 10,
      byProvider: new Map([["codex" as const, { costUsd: 2, totalTokens: 10 }]]),
    },
    {
      day: days[1]!,
      costUsd: 3,
      totalTokens: 20,
      byProvider: new Map([["claude" as const, { costUsd: 3, totalTokens: 20 }]]),
    },
    {
      day: days[4]!,
      costUsd: 0,
      totalTokens: 7,
      byProvider: new Map([["codex" as const, { costUsd: 0, totalTokens: 7 }]]),
    },
  ];

  it("fits long histories to the available columns without losing unpriced usage or empty days", () => {
    const chart = buildChartDays(days, daily, "tokens", 3);
    expect(chart.map((column) => column.day)).toEqual([days[0], days[2], days[4]]);
    expect(chart.map((column) => column.total)).toEqual([30, 0, 7]);
    expect(chart[0]?.values).toEqual([
      { provider: "codex", value: 10 },
      { provider: "claude", value: 20 },
    ]);
    expect(buildChartDays(days, daily, "cost", 3).map((column) => column.total)).toEqual([5, 0, 0]);
    expect(buildChartDays(days, daily, "tokens", 1).map((column) => column.total)).toEqual([37]);
    expect(buildChartDays(days, daily, "tokens", 10).map((column) => column.total)).toEqual([
      10, 20, 0, 0, 7,
    ]);
    expect(buildChartDays([], [], "tokens", 3)).toEqual([]);
  });
});
