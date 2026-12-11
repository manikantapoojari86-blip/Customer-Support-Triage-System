import {
  ALL_CATEGORIES,
  ALL_PRIORITIES,
  PRIORITY_LABELS,
  type AnalyticsResponse,
} from '../types/ticket';
import {
  CategoryBarChart,
  PriorityDoughnutChart,
  SentimentDoughnutChart,
  TeamBarChart,
} from './ChartsSection';

export function AnalyticsView({ analytics }: { analytics: AnalyticsResponse | null }) {
  const total = analytics?.total_tickets ?? 0;

  const pct = (count: number) => {
    if (total === 0) return '0.0%';
    return `${((count / total) * 100).toFixed(1)}%`;
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-xl bg-[#0F1A2E] border border-[#1E2E4A] p-6">
          <h2 className="text-base font-semibold text-white">Category Volume</h2>
          <p className="text-xs text-slate-400 mt-0.5 mb-5">
            SQLite count aggregated by ticket category
          </p>
          <CategoryBarChart byCategory={analytics?.by_category ?? {}} />
        </section>

        <section className="rounded-xl bg-[#0F1A2E] border border-[#1E2E4A] p-6">
          <h2 className="text-base font-semibold text-white">Urgency / Priority Distribution</h2>
          <p className="text-xs text-slate-400 mt-0.5 mb-5">
            SQLite count across P1 Critical to P4 Low
          </p>
          <PriorityDoughnutChart byPriority={analytics?.by_priority ?? {}} />
        </section>

        <section className="rounded-xl bg-[#0F1A2E] border border-[#1E2E4A] p-6">
          <h2 className="text-base font-semibold text-white">Customer Sentiment Breakdown</h2>
          <p className="text-xs text-slate-400 mt-0.5 mb-5">
            Tone distribution across Positive, Neutral, and Frustrated tickets
          </p>
          <SentimentDoughnutChart bySentiment={analytics?.by_sentiment ?? {}} />
        </section>

        <section className="rounded-xl bg-[#0F1A2E] border border-[#1E2E4A] p-6">
          <h2 className="text-base font-semibold text-white">Routing Load by Support Team</h2>
          <p className="text-xs text-slate-400 mt-0.5 mb-5">
            Assigned queue volume per specialist support team
          </p>
          <TeamBarChart byTeam={analytics?.by_team ?? {}} />
        </section>
      </div>

      {/* Exact Tabular Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-xl bg-[#0F1A2E] border border-[#1E2E4A] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#1E2E4A]">
            <h3 className="text-sm font-semibold text-white">Category Summary Table</h3>
          </div>
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#1E2E4A] bg-[#0B1527] text-xs font-medium text-slate-400">
                <th className="py-2.5 px-6">Category</th>
                <th className="py-2.5 px-6 text-right">Count</th>
                <th className="py-2.5 px-6 text-right">Share</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1A2945]">
              {ALL_CATEGORIES.map((category) => {
                const count = analytics?.by_category?.[category] ?? 0;
                return (
                  <tr key={category}>
                    <td className="py-3 px-6 text-slate-200">{category}</td>
                    <td className="py-3 px-6 text-right font-mono text-slate-200 tabular-nums">
                      {count}
                    </td>
                    <td className="py-3 px-6 text-right font-mono text-slate-400 tabular-nums">
                      {pct(count)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>

        <section className="rounded-xl bg-[#0F1A2E] border border-[#1E2E4A] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#1E2E4A]">
            <h3 className="text-sm font-semibold text-white">Priority Summary Table</h3>
          </div>
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#1E2E4A] bg-[#0B1527] text-xs font-medium text-slate-400">
                <th className="py-2.5 px-6">Priority Level</th>
                <th className="py-2.5 px-6 text-right">Count</th>
                <th className="py-2.5 px-6 text-right">Share</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1A2945]">
              {ALL_PRIORITIES.map((priority) => {
                const count = analytics?.by_priority?.[priority] ?? 0;
                return (
                  <tr key={priority}>
                    <td className="py-3 px-6 text-slate-200">{PRIORITY_LABELS[priority]}</td>
                    <td className="py-3 px-6 text-right font-mono text-slate-200 tabular-nums">
                      {count}
                    </td>
                    <td className="py-3 px-6 text-right font-mono text-slate-400 tabular-nums">
                      {pct(count)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}
