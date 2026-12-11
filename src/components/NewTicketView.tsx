import { AlertTriangle, Eraser, Loader2, Send } from 'lucide-react';
import { useState } from 'react';
import { triageSingleTicket } from '../services/api';
import type { TicketRecord } from '../types/ticket';
import { CopyReplyButton, PriorityText, SentimentText } from './TicketBadges';

interface NewTicketViewProps {
  onTicketCreated: (ticket: TicketRecord) => void;
}

const QUICK_EXAMPLES = [
  {
    label: 'Double Payment',
    text: 'I paid $42.50 for my dinner combo on your app and my bank statement shows two identical settled charges! Please refund the duplicate charge urgently.',
  },
  {
    label: 'Missing Delivery',
    text: 'The courier marked my electronics order as delivered 40 minutes ago, but nothing arrived at my doorstep and the tracking photo is blank.',
  },
  {
    label: 'Login 2FA Lockout',
    text: 'I am locked out of my fintech wallet because the SMS verification code never arrives on my phone after switching carriers.',
  },
  {
    label: 'Error 500 Crash',
    text: 'Every time I tap Checkout in your mobile app on iOS, it crashes immediately with HTTP Error 500.',
  },
];

export function NewTicketView({ onTicketCreated }: NewTicketViewProps) {
  const [ticketText, setTicketText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TicketRecord | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = ticketText.trim();
    if (trimmed.length < 5) {
      setError('Please enter a customer support ticket of at least 5 characters.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const record = await triageSingleTicket(trimmed);
      setResult(record);
      onTicketCreated(record);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to triage ticket.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClear = () => {
    setTicketText('');
    setError(null);
    setResult(null);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Input Form */}
      <section className="lg:col-span-7 rounded-xl bg-[#0F1A2E] border border-[#1E2E4A] p-6">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-white">Triage Single Customer Ticket</h2>
          <p className="text-sm text-slate-400 mt-1">
            Paste a customer message below to classify category, assign P1–P4 urgency, detect
            sentiment, route to the right team, and draft an instant reply via Gemini AI.
          </p>
        </div>

        <div className="mb-4">
          <p className="text-xs font-medium text-slate-400 mb-2">Quick Scenario Presets</p>
          <div className="flex flex-wrap gap-2">
            {QUICK_EXAMPLES.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setTicketText(preset.text);
                  setError(null);
                }}
                className="rounded-md border border-[#25385A] bg-[#0B1527] px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-[#15233D] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="single-ticket-input"
              className="block text-xs font-medium text-slate-300 mb-2"
            >
              Customer Support Ticket Text
            </label>
            <textarea
              id="single-ticket-input"
              rows={7}
              value={ticketText}
              onChange={(e) => setTicketText(e.target.value)}
              placeholder="Paste the customer email, chat transcript, or support request here..."
              className="w-full rounded-lg border border-[#25385A] bg-[#070D19] px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 leading-relaxed"
            />
            <div className="mt-1.5 flex items-center justify-between text-xs text-slate-400">
              <span>Validated via Pydantic &amp; stored in SQLite</span>
              <span className="font-mono tabular-nums">{ticketText.length} chars</span>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200"
            >
              <AlertTriangle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Send className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{submitting ? 'Classifying...' : 'Triage Ticket'}</span>
            </button>

            <button
              type="button"
              onClick={handleClear}
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg border border-[#25385A] bg-[#132038] px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-[#1A2B4B] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Eraser className="h-4 w-4" aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>
        </form>
      </section>

      {/* Right: Output Panel */}
      <section className="lg:col-span-5 rounded-xl bg-[#0F1A2E] border border-[#1E2E4A] p-6">
        <h3 className="text-base font-semibold text-white mb-4">Classification Output</h3>

        {!result ? (
          <div className="rounded-lg border border-dashed border-[#25385A] bg-[#0B1527] p-8 text-center">
            <p className="text-sm text-slate-300 font-medium">Awaiting Ticket Submission</p>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
              Submit a ticket on the left to inspect its structured JSON classification, assigned
              support team, and drafted first reply.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex items-center justify-between text-xs text-slate-400 pb-3 border-b border-[#1E2E4A]">
              <span className="font-mono text-slate-200 tabular-nums">Ticket #{result.id}</span>
              <span className="font-mono tabular-nums">{result.created_at}</span>
            </div>

            <dl className="grid grid-cols-2 gap-4">
              <div>
                <dt className="text-xs text-slate-400">Category</dt>
                <dd className="mt-1 text-sm font-semibold text-white">{result.category}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Priority</dt>
                <dd className="mt-1">
                  <PriorityText priority={result.priority} />
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Sentiment</dt>
                <dd className="mt-1">
                  <SentimentText sentiment={result.sentiment} />
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Assigned Team</dt>
                <dd className="mt-1 text-sm font-medium text-sky-300">{result.team}</dd>
              </div>
            </dl>

            <div className="pt-4 border-t border-[#1E2E4A]">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-medium text-slate-300">Drafted First Reply</span>
                <CopyReplyButton text={result.reply} compact />
              </div>
              <p className="rounded-lg border border-[#1E2E4A] bg-[#070D19] p-4 text-sm text-slate-200 leading-relaxed">
                {result.reply}
              </p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
