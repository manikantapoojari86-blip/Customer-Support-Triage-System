import { AlertTriangle, Check, Loader2, Play, X } from 'lucide-react';
import { useState } from 'react';
import { EVALUATION_DATASET } from '../data/evaluationDataset';
import { runEvaluationDataset } from '../services/api';
import type { EvaluationSummary } from '../types/ticket';

export function EvaluationView() {
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<EvaluationSummary | null>(null);

  const handleRunEvaluation = async () => {
    setRunning(true);
    setError(null);
    try {
      const result = await runEvaluationDataset(EVALUATION_DATASET);
      setSummary(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to run evaluation against FastAPI.');
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Action */}
      <section className="rounded-xl bg-[#0F1A2E] border border-[#1E2E4A] p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-white">
              Model Accuracy Evaluation (20 Ground-Truth Tickets)
            </h2>
            <p className="text-sm text-slate-300 max-w-3xl">
              Evaluates live Google Gemini predictions against 20 manually labeled customer
              support tickets using{' '}
              <span className="font-mono text-xs text-blue-300">
                Accuracy = (Correct Predictions / Total Predictions) × 100
              </span>
              . No simulated scores are displayed prior to execution.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRunEvaluation}
            disabled={running}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {running ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Play className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{running ? 'Evaluating 20 Tickets...' : 'Run Live Evaluation'}</span>
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200"
          >
            <AlertTriangle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}
      </section>

      {/* Calculated Accuracy Cards (Only shown after real evaluation runs) */}
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="rounded-xl bg-[#0F1A2E] border border-[#1E2E4A] p-5">
            <p className="text-xs font-medium text-slate-400">Category Accuracy</p>
            <p className="mt-2 font-mono text-3xl font-semibold text-white tabular-nums">
              {summary.category_accuracy.toFixed(1)}%
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {summary.items.filter((i) => i.category_match).length} / {summary.total_evaluated}{' '}
              correct
            </p>
          </div>

          <div className="rounded-xl bg-[#0F1A2E] border border-[#1E2E4A] p-5">
            <p className="text-xs font-medium text-slate-400">Priority Accuracy</p>
            <p className="mt-2 font-mono text-3xl font-semibold text-sky-400 tabular-nums">
              {summary.priority_accuracy.toFixed(1)}%
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {summary.items.filter((i) => i.priority_match).length} / {summary.total_evaluated}{' '}
              correct
            </p>
          </div>

          <div className="rounded-xl bg-[#0F1A2E] border border-[#1E2E4A] p-5">
            <p className="text-xs font-medium text-slate-400">Sentiment Accuracy</p>
            <p className="mt-2 font-mono text-3xl font-semibold text-emerald-400 tabular-nums">
              {summary.sentiment_accuracy.toFixed(1)}%
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {summary.items.filter((i) => i.sentiment_match).length} / {summary.total_evaluated}{' '}
              correct
            </p>
          </div>

          <div className="rounded-xl bg-[#0F1A2E] border border-[#1E2E4A] p-5">
            <p className="text-xs font-medium text-slate-400">Team Accuracy</p>
            <p className="mt-2 font-mono text-3xl font-semibold text-blue-400 tabular-nums">
              {summary.team_accuracy.toFixed(1)}%
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {summary.items.filter((i) => i.team_match).length} / {summary.total_evaluated}{' '}
              correct
            </p>
          </div>
        </div>
      )}

      {/* Comparison or Labeled Dataset Table */}
      <section className="rounded-xl bg-[#0F1A2E] border border-[#1E2E4A] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#1E2E4A] flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-white">
              {summary
                ? 'Predicted vs. Ground-Truth Comparison'
                : 'Manually Labeled Evaluation Dataset (20 Tickets)'}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {summary
                ? `Completed ${summary.successful_predictions} of ${summary.total_evaluated} Gemini classifications`
                : 'Click "Run Live Evaluation" above to measure actual Gemini classification accuracy.'}
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          {summary ? (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#1E2E4A] bg-[#0B1527] text-xs font-medium text-slate-400">
                  <th className="py-3 px-4 w-14">#</th>
                  <th className="py-3 px-4 min-w-[240px]">Ticket Text</th>
                  <th className="py-3 px-4">Category (Exp / Pred)</th>
                  <th className="py-3 px-4">Priority (Exp / Pred)</th>
                  <th className="py-3 px-4">Sentiment (Exp / Pred)</th>
                  <th className="py-3 px-4">Team (Exp / Pred)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A2945] text-xs">
                {summary.items.map((item) => (
                  <tr key={item.id} className="hover:bg-[#132038]/60">
                    <td className="py-3.5 px-4 font-mono text-slate-400 tabular-nums align-top">
                      {item.id}
                    </td>
                    <td className="py-3.5 px-4 text-slate-200 max-w-sm align-top">
                      <p className="line-clamp-2 leading-relaxed">{item.ticket_text}</p>
                      {item.error && (
                        <p className="mt-1 text-red-400 font-mono">{item.error}</p>
                      )}
                    </td>
                    <td className="py-3.5 px-4 align-top">
                      <ComparisonCell
                        expected={item.expected_category}
                        predicted={item.predicted_category}
                        match={item.category_match}
                      />
                    </td>
                    <td className="py-3.5 px-4 align-top">
                      <ComparisonCell
                        expected={item.expected_priority}
                        predicted={item.predicted_priority}
                        match={item.priority_match}
                      />
                    </td>
                    <td className="py-3.5 px-4 align-top">
                      <ComparisonCell
                        expected={item.expected_sentiment}
                        predicted={item.predicted_sentiment}
                        match={item.sentiment_match}
                      />
                    </td>
                    <td className="py-3.5 px-4 align-top">
                      <ComparisonCell
                        expected={item.expected_team}
                        predicted={item.predicted_team}
                        match={item.team_match}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#1E2E4A] bg-[#0B1527] text-xs font-medium text-slate-400">
                  <th className="py-3 px-4 w-14">#</th>
                  <th className="py-3 px-4 min-w-[280px]">Ticket Description</th>
                  <th className="py-3 px-4 whitespace-nowrap">Expected Category</th>
                  <th className="py-3 px-4 whitespace-nowrap">Expected Priority</th>
                  <th className="py-3 px-4 whitespace-nowrap">Expected Sentiment</th>
                  <th className="py-3 px-4 whitespace-nowrap">Expected Team</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A2945] text-xs">
                {EVALUATION_DATASET.map((row) => (
                  <tr key={row.id} className="hover:bg-[#132038]/60">
                    <td className="py-3 px-4 font-mono text-slate-400 tabular-nums">{row.id}</td>
                    <td className="py-3 px-4 text-slate-200 max-w-md">{row.ticket_text}</td>
                    <td className="py-3 px-4 text-slate-200 whitespace-nowrap">
                      {row.expected_category}
                    </td>
                    <td className="py-3 px-4 font-mono text-sky-400 whitespace-nowrap">
                      {row.expected_priority}
                    </td>
                    <td className="py-3 px-4 text-slate-300 whitespace-nowrap">
                      {row.expected_sentiment}
                    </td>
                    <td className="py-3 px-4 text-slate-300 whitespace-nowrap">
                      {row.expected_team}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
}

function ComparisonCell({
  expected,
  predicted,
  match,
}: {
  expected: string;
  predicted: string | null;
  match: boolean;
}) {
  return (
    <div className="space-y-1 whitespace-nowrap">
      <div className="text-slate-400">Exp: {expected}</div>
      <div
        className={`inline-flex items-center gap-1 font-medium ${
          match ? 'text-emerald-400' : 'text-rose-400'
        }`}
      >
        {match ? (
          <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        ) : (
          <X className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        )}
        <span>Pred: {predicted ?? 'Error'}</span>
      </div>
    </div>
  );
}
