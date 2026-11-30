import type { UsageProviderKind } from "@t3tools/contracts";
import type { DailyTotals } from "@t3tools/shared/usageMerge";

import { PROVIDER_ORDER } from "./usageProviders";

export type UsageChartMetric = "cost" | "tokens";

export interface UsageChartDay {
  readonly day: string;
  readonly values: readonly { readonly provider: UsageProviderKind; readonly value: number }[];
  readonly total: number;
}

export function buildChartDays(
  days: readonly string[],
  daily: readonly DailyTotals[],
  metric: UsageChartMetric,
  maxColumns = Number.POSITIVE_INFINITY,
): readonly UsageChartDay[] {
  const byDay = new Map(daily.map((totals) => [totals.day, totals]));
  const daysPerColumn = Math.max(1, Math.ceil(days.length / maxColumns));
  const columns: UsageChartDay[] = [];
  for (let index = 0; index < days.length; index += daysPerColumn) {
    const columnDays = days.slice(index, index + daysPerColumn);
    const values = PROVIDER_ORDER.map((provider) => {
      const value = columnDays.reduce((sum, day) => {
        const entry = byDay.get(day)?.byProvider.get(provider);
        return (
          sum + (entry === undefined ? 0 : metric === "cost" ? entry.costUsd : entry.totalTokens)
        );
      }, 0);
      return { provider, value };
    });
    columns.push({
      day: days[index]!,
      values,
      total: values.reduce((sum, entry) => sum + entry.value, 0),
    });
  }
  return columns;
}
