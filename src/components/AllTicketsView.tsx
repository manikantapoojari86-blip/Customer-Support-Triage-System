import { Eye, RotateCcw, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  ALL_CATEGORIES,
  ALL_PRIORITIES,
  ALL_SENTIMENTS,
  ALL_TEAMS,
  PRIORITY_LABELS,
  type TicketRecord,
} from '../types/ticket';
import { CopyReplyButton, PriorityText, SentimentText } from './TicketBadges';

interface AllTicketsViewProps {
  tickets: TicketRecord[];
  loading: boolean;
}

export function AllTicketsView({ tickets, loading }: AllTicketsViewProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [sentimentFilter, setSentimentFilter] = useState('All');
  const [teamFilter, setTeamFilter] = useState('All');
  const [selectedTicket, setSelectedTicket] = useState<TicketRecord | null>(null);

  const filteredTickets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tickets.filter((ticket) => {
      if (categoryFilter !== 'All' && ticket.category !== categoryFilter) return false;
      if (priorityFilter !== 'All' && ticket.priority !== priorityFilter) return false;
      if (sentimentFilter !== 'All' && ticket.sentiment !== sentimentFilter) return false;
      if (teamFilter !== 'All' && ticket.team !== teamFilter) return false;
      if (
        q &&
        !ticket.ticket_text.toLowerCase().includes(q) &&
        !ticket.reply.toLowerCase().includes(q) &&
        !String(ticket.id).includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [tickets, search, categoryFilter, priorityFilter, sentimentFilter, teamFilter]);

  const hasActiveFilters =
    search.trim() !== '' ||
    categoryFilter !== 'All' ||
    priorityFilter !== 'All' ||
    sentimentFilter !== 'All' ||
    teamFilter !== 'All';

  const resetFilters = () => {
    setSearch('');
    setCategoryFilter('All');
    setPriorityFilter('All');
    setSentimentFilter('All');
    setTeamFilter('All');
  };

  return (
    <div className="space-y-5">
      {/* Filter Toolbar */}
      <section className="rounded-xl bg-[#0F1A2E] border border-[#1E2E4A] p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="lg:col-span-2 relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ticket text, reply, or ID..."
              aria-label="Search tickets"
              className="w-full rounded-lg border border-[#25385A] bg-[#070D19] pl-9 pr-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
            className="rounded-lg border border-[#25385A] bg-[#070D19] px-3 py-2 text-sm text-slate-100 focus:border-blue-500 focus:outline-none"
          >
            <option value="All">All Categories</option>
            {ALL_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            aria-label="Filter by priority"
            className="rounded-lg border border-[#25385A] bg-[#070D19] px-3 py-2 text-sm text-slate-100 focus:border-blue-500 focus:outline-none"
          >
            <option value="All">All Priorities</option>
            {ALL_PRIORITIES.map((pri) => (
              <option key={pri} value={pri}>
                {PRIORITY_LABELS[pri]}
              </option>
            ))}
          </select>

          <select
            value={sentimentFilter}
            onChange={(e) => setSentimentFilter(e.target.value)}
            aria-label="Filter by sentiment"
            className="rounded-lg border border-[#25385A] bg-[#070D19] px-3 py-2 text-sm text-slate-100 focus:border-blue-500 focus:outline-none"
          >
            <option value="All">All Sentiments</option>
            {ALL_SENTIMENTS.map((sen) => (
              <option key={sen} value={sen}>
                {sen}
              </option>
            ))}
          </select>

          <select
            value={teamFilter}
            onChange={(e) => setTeamFilter(e.target.value)}
            aria-label="Filter by team"
            className="rounded-lg border border-[#25385A] bg-[#070D19] px-3 py-2 text-sm text-slate-100 focus:border-blue-500 focus:outline-none"
          >
            <option value="All">All Teams</option>
            {ALL_TEAMS.map((team) => (
              <option key={team} value={team}>
                {team}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <span className="tabular-nums">
            Showing <span className="font-mono text-slate-200">{filteredTickets.length}</span> of{' '}
            <span className="font-mono text-slate-200">{tickets.length}</span> stored tickets
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-blue-400 hover:text-blue-300 font-medium cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      </section>

      {/* Results Table */}
      <section className="rounded-xl bg-[#0F1A2E] border border-[#1E2E4A] overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[...Array(5)].map((_, idx) => (
              <div
                key={idx}
                className="h-11 rounded-lg bg-[#132038] animate-pulse"
                aria-hidden="true"
              />
            ))}
          </div>
        ) : filteredTickets.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-slate-200">No matching tickets found</p>
            <p className="text-xs text-slate-400 mt-1">
              {tickets.length === 0
                ? 'Submit a ticket or load the sample dataset from the Dashboard.'
                : 'Try adjusting your category, priority, sentiment, or team filters.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#1E2E4A] bg-[#0B1527] text-xs font-medium text-slate-400">
                  <th className="py-3 px-4 w-20">Ticket ID</th>
                  <th className="py-3 px-4 min-w-[260px]">Ticket Description</th>
                  <th className="py-3 px-4 whitespace-nowrap">Category</th>
                  <th className="py-3 px-4 whitespace-nowrap">Priority</th>
                  <th className="py-3 px-4 whitespace-nowrap">Sentiment</th>
                  <th className="py-3 px-4 whitespace-nowrap">Team</th>
                  <th className="py-3 px-4 min-w-[240px]">Drafted Reply</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A2945] text-sm">
                {filteredTickets.map((ticket) => (
                  <tr key={ticket.id} className="hover:bg-[#132038]/60 transition-colors">
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-400 tabular-nums align-top">
                      #{ticket.id}
                    </td>
                    <td className="py-3.5 px-4 text-slate-200 max-w-sm align-top">
                      <p className="line-clamp-2 leading-relaxed">{ticket.ticket_text}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium text-slate-200 whitespace-nowrap align-top">
                      {ticket.category}
                    </td>
                    <td className="py-3.5 px-4 align-top">
                      <PriorityText priority={ticket.priority} />
                    </td>
                    <td className="py-3.5 px-4 align-top">
                      <SentimentText sentiment={ticket.sentiment} />
                    </td>
                    <td className="py-3.5 px-4 text-xs text-sky-300 whitespace-nowrap align-top">
                      {ticket.team}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-300 max-w-sm align-top">
                      <p className="line-clamp-2 leading-relaxed">{ticket.reply}</p>
                    </td>
                    <td className="py-3.5 px-4 text-right align-top">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedTicket(ticket)}
                          className="inline-flex items-center gap-1 rounded-md border border-[#25385A] bg-[#0B1527] px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-[#162644] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Inspect</span>
                        </button>
                        <CopyReplyButton text={ticket.reply} compact />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Ticket Detail Modal */}
      {selectedTicket && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ticket-modal-title"
        >
          <div className="w-full max-w-2xl rounded-xl bg-[#0F1A2E] border border-[#25385A] p-6 space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-[#1E2E4A] pb-4">
              <div>
                <h3 id="ticket-modal-title" className="text-base font-semibold text-white">
                  Ticket #{selectedTicket.id} Details
                </h3>
                <p className="font-mono text-xs text-slate-400 mt-1 tabular-nums">
                  {selectedTicket.created_at}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                className="rounded-md p-1.5 text-slate-400 hover:bg-[#162644] hover:text-white cursor-pointer"
                aria-label="Close detail dialog"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-xs text-slate-400">Category</p>
                <p className="mt-1 font-medium text-white">{selectedTicket.category}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Priority</p>
                <div className="mt-1">
                  <PriorityText priority={selectedTicket.priority} />
                </div>
              </div>
              <div>
                <p className="text-xs text-slate-400">Sentiment</p>
                <div className="mt-1">
                  <SentimentText sentiment={selectedTicket.sentiment} />
                </div>
              </div>
              <div>
                <p className="text-xs text-slate-400">Team</p>
                <p className="mt-1 font-medium text-sky-300">{selectedTicket.team}</p>
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-400 mb-2">Customer Ticket</p>
              <p className="rounded-lg border border-[#1E2E4A] bg-[#070D19] p-4 text-sm text-slate-200 leading-relaxed">
                {selectedTicket.ticket_text}
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <p className="text-xs font-medium text-slate-400">Drafted First Reply</p>
                <CopyReplyButton text={selectedTicket.reply} compact />
              </div>
              <p className="rounded-lg border border-[#1E2E4A] bg-[#070D19] p-4 text-sm text-slate-200 leading-relaxed">
                {selectedTicket.reply}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
