import { ArrowRight, Loader2, Sparkles } from 'lucide-react';
import type { ActiveSection, AnalyticsResponse, TicketRecord } from '../types/ticket';
import { CategoryBarChart, PriorityDoughnutChart } from './ChartsSection';
import { CopyReplyButton, PriorityText, SentimentText } from './TicketBadges';

interface DashboardViewProps {
  analytics: AnalyticsResponse | null;
  recentTickets: TicketRecord[];
  loadingSamples: boolean;
  onLoadSamples: () => void;
  onNavigate: (section: ActiveSection) => void;
}

export function DashboardView({
  analytics,
  recentTickets,
  loadingSamples,
  onLoadSamples,
  onNavigate,
}: DashboardViewProps) {
  const totalTickets = analytics?.total_tickets ?? 0;
  const urgentCount =
    (analytics?.by_priority?.P1 ?? 0) + (analytics?.by_priority?.P2 ?? 0);
  const frustratedCount = analytics?.by_sentiment?.Frustrated ?? 0;
  const activeTeams = Object.values(analytics?.by_team ?? {}).filter((v) => v > 0).length;

  return (
    <div className="space-y-6">
      {/* KPI Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-xl bg-[#0F1A2E] border border-[#1E2E4A] p-5">
          <p className="text-xs font-medium text-slate-400">Total Triaged Tickets</p>
          <p className="mt-2 font-mono text-3xl font-semibold text-white tabular-nums">
            {totalTickets}
          </p>
          <p className="mt-1 text-xs text-slate-400">Persisted in SQLite database</p>
        </div>

        <div className="rounded-xl bg-[#0F1A2E] border border-[#1E2E4A] p-5">
          <p className="text-xs font-medium text-slate-400">Urgent Queue (P1 &amp; P2)</p>
          <p className="mt-2 font-mono text-3xl font-semibold text-amber-400 tabular-nums">
            {urgentCount}
          </p>
          <p className="mt-1 text-xs text-slate-400">Critical and high-priority tickets</p>
        </div>

        <div className="rounded-xl bg-[#0F1A2E] border border-[#1E2E4A] p-5">
          <p className="text-xs font-medium text-slate-400">Frustrated Sentiment</p>
          <p className="mt-2 font-mono text-3xl font-semibold text-rose-400 tabular-nums">
            {frustratedCount}
          </p>
          <p className="mt-1 text-xs text-slate-400">Requires rapid empathetic response</p>
        </div>

        <div className="rounded-xl bg-[#0F1A2E] border border-[#1E2E4A] p-5">
          <p className="text-xs font-medium text-slate-400">Active Support Teams</p>
          <p className="mt-2 font-mono text-3xl font-semibold text-sky-400 tabular-nums">
            {activeTeams}
          </p>
          <p className="mt-1 text-xs text-slate-400">Out of 6 specialist routing teams</p>
        </div>
      </div>

      {/* Empty State Banner or Quick Action Strip */}
      {totalTickets === 0 ? (
        <div className="rounded-xl bg-[#0F1A2E] border border-[#1E2E4A] p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-white">
              No tickets stored in SQLite yet
            </h2>
            <p className="text-sm text-slate-300 max-w-2xl">
              Load 36 realistic sample tickets through the live Google Gemini classification pipeline,
              or submit your own support ticket to populate the dashboard charts.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onLoadSamples}
              disabled={loadingSamples}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
            >
              {loadingSamples ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{loadingSamples ? 'Classifying 36 Tickets...' : 'Load Sample Tickets'}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('new-ticket')}
              className="inline-flex items-center gap-2 rounded-lg border border-[#25385A] bg-[#132038] px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-[#192A48] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Triage Single Ticket</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}

      {/* Chart.js Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 rounded-xl bg-[#0F1A2E] border border-[#1E2E4A] p-6">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="text-base font-semibold text-white">
                Ticket Volume by Category
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Live SQLite distribution across all 6 support categories
              </p>
            </div>
            <span className="font-mono text-xs text-slate-400 tabular-nums">
              {totalTickets} total
            </span>
          </div>
          <CategoryBarChart byCategory={analytics?.by_category ?? {}} />
        </section>

        <section className="lg:col-span-5 rounded-xl bg-[#0F1A2E] border border-[#1E2E4A] p-6">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="text-base font-semibold text-white">
                Ticket Volume by Urgency
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Priority breakdown from P1 Critical to P4 Low
              </p>
            </div>
          </div>
          <PriorityDoughnutChart byPriority={analytics?.by_priority ?? {}} />
        </section>
      </div>

      {/* Recent Triaged Tickets */}
      <section className="rounded-xl bg-[#0F1A2E] border border-[#1E2E4A] overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 border-b border-[#1E2E4A]">
          <div>
            <h2 className="text-base font-semibold text-white">Recent Triaged Tickets</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Latest customer tickets classified and persisted to SQLite
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('all-tickets')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-400 hover:text-blue-300 transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>View All Tickets</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {recentTickets.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-slate-400">
            No triaged tickets available. Use &ldquo;Load Sample Tickets&rdquo; or submit a new
            ticket to get started.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#1E2E4A] bg-[#0B1527] text-xs font-medium text-slate-400">
                  <th className="py-3 px-4 w-20">ID</th>
                  <th className="py-3 px-4 min-w-[260px]">Ticket Description</th>
                  <th className="py-3 px-4 whitespace-nowrap">Category</th>
                  <th className="py-3 px-4 whitespace-nowrap">Priority</th>
                  <th className="py-3 px-4 whitespace-nowrap">Sentiment</th>
                  <th className="py-3 px-4 whitespace-nowrap">Assigned Team</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A2945] text-sm">
                {recentTickets.slice(0, 6).map((ticket) => (
                  <tr key={ticket.id} className="hover:bg-[#132038]/60 transition-colors">
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-400 tabular-nums">
                      #{ticket.id}
                    </td>
                    <td className="py-3.5 px-4 text-slate-200 max-w-md">
                      <p className="line-clamp-2 leading-relaxed">{ticket.ticket_text}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium text-slate-200 whitespace-nowrap">
                      {ticket.category}
                    </td>
                    <td className="py-3.5 px-4">
                      <PriorityText priority={ticket.priority} />
                    </td>
                    <td className="py-3.5 px-4">
                      <SentimentText sentiment={ticket.sentiment} />
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-300 whitespace-nowrap">
                      {ticket.team}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <CopyReplyButton text={ticket.reply} compact />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
