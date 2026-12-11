import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Loader2,
  Upload,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { triageBulkTickets } from '../services/api';
import type { BulkTriageResponse } from '../types/ticket';
import { downloadSampleTicketsCsv, parseAndValidateTicketsCsv, type CsvParseResult } from '../utils/csv';
import { CopyReplyButton, PriorityText, SentimentText } from './TicketBadges';

interface BulkUploadViewProps {
  onBulkProcessed: () => void;
}

export function BulkUploadView({ onBulkProcessed }: BulkUploadViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [parsedCsv, setParsedCsv] = useState<CsvParseResult | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [response, setResponse] = useState<BulkTriageResponse | null>(null);

  const handleFile = async (file: File) => {
    setValidationError(null);
    setApiError(null);
    setResponse(null);

    if (!file.name.toLowerCase().endsWith('.csv')) {
      setParsedCsv(null);
      setFileName(null);
      setValidationError('Invalid file type. Please upload a .csv file.');
      return;
    }

    try {
      const text = await file.text();
      const parsed = parseAndValidateTicketsCsv(text);
      setFileName(file.name);
      setParsedCsv(parsed);
    } catch (err) {
      setFileName(file.name);
      setParsedCsv(null);
      setValidationError(err instanceof Error ? err.message : 'Unable to parse CSV file.');
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void handleFile(file);
    }
  };

  const handleProcessTickets = async () => {
    if (!parsedCsv || parsedCsv.validTickets.length === 0) return;
    setProcessing(true);
    setApiError(null);
    try {
      const res = await triageBulkTickets(parsedCsv.validTickets);
      setResponse(res);
      onBulkProcessed();
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Failed to process bulk CSV tickets.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl bg-[#0F1A2E] border border-[#1E2E4A] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
          <div>
            <h2 className="text-lg font-semibold text-white">Bulk CSV Ticket Upload</h2>
            <p className="text-sm text-slate-400 mt-1">
              Upload a CSV file containing a{' '}
              <span className="font-mono text-slate-200">ticket_text</span>,{' '}
              <span className="font-mono text-slate-200">ticket</span>,{' '}
              <span className="font-mono text-slate-200">description</span>, or{' '}
              <span className="font-mono text-slate-200">message</span> column.
            </p>
          </div>
          <button
            type="button"
            onClick={() => downloadSampleTicketsCsv(10)}
            className="inline-flex items-center gap-2 rounded-lg border border-[#25385A] bg-[#132038] px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-[#1A2B4B] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download Sample CSV</span>
          </button>
        </div>

        {/* Drag-and-drop dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          className={`rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
            dragActive
              ? 'border-blue-500 bg-blue-500/10'
              : 'border-[#25385A] bg-[#0B1527] hover:border-[#365180]'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                void handleFile(file);
              }
            }}
          />

          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#132038] border border-[#25385A] text-blue-400">
            <Upload className="h-5 w-5" aria-hidden="true" />
          </div>

          <p className="mt-4 text-sm font-medium text-white">
            Drag and drop your CSV file here
          </p>
          <p className="mt-1 text-xs text-slate-400">
            UTF-8 CSV format · Maximum 100 tickets per batch
          </p>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 transition-colors cursor-pointer whitespace-nowrap"
          >
            <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
            <span>Browse Files</span>
          </button>
        </div>

        {validationError && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200"
          >
            <AlertTriangle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{validationError}</span>
          </div>
        )}

        {parsedCsv && (
          <div className="mt-5 rounded-lg border border-[#1E2E4A] bg-[#0B1527] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm font-medium text-white">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                  <span>{fileName}</span>
                </div>
                <p className="text-xs text-slate-400">
                  Column: <span className="font-mono text-slate-200">{parsedCsv.detectedColumn}</span>{' '}
                  · Valid tickets:{' '}
                  <span className="font-mono text-emerald-400 tabular-nums">
                    {parsedCsv.validTickets.length}
                  </span>
                  {parsedCsv.skippedRows > 0 && (
                    <>
                      {' '}
                      · Skipped short/empty rows:{' '}
                      <span className="font-mono text-amber-400 tabular-nums">
                        {parsedCsv.skippedRows}
                      </span>
                    </>
                  )}
                </p>
              </div>

              <button
                type="button"
                onClick={handleProcessTickets}
                disabled={processing}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
              >
                {processing && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                <span>
                  {processing
                    ? `Processing ${parsedCsv.validTickets.length} Tickets...`
                    : `Process ${parsedCsv.validTickets.length} Tickets`}
                </span>
              </button>
            </div>

            <div className="border-t border-[#1E2E4A] pt-3">
              <p className="text-xs font-medium text-slate-400 mb-2">Preview (first 5 tickets)</p>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {parsedCsv.validTickets.slice(0, 5).map((item, idx) => (
                  <li key={idx} className="truncate font-mono text-[12px] text-slate-300">
                    <span className="text-slate-500 mr-2 tabular-nums">{idx + 1}.</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {apiError && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200"
          >
            <AlertTriangle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{apiError}</span>
          </div>
        )}
      </section>

      {response && (
        <section className="rounded-xl bg-[#0F1A2E] border border-[#1E2E4A] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#1E2E4A] flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold text-white">Batch Triage Results</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Processed{' '}
                <span className="font-mono text-emerald-400 tabular-nums">
                  {response.processed_count}
                </span>{' '}
                tickets · Failed{' '}
                <span className="font-mono text-rose-400 tabular-nums">
                  {response.failed_count}
                </span>
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#1E2E4A] bg-[#0B1527] text-xs font-medium text-slate-400">
                  <th className="py-3 px-4 w-20">ID</th>
                  <th className="py-3 px-4 min-w-[240px]">Ticket Description</th>
                  <th className="py-3 px-4 whitespace-nowrap">Category</th>
                  <th className="py-3 px-4 whitespace-nowrap">Priority</th>
                  <th className="py-3 px-4 whitespace-nowrap">Sentiment</th>
                  <th className="py-3 px-4 whitespace-nowrap">Team</th>
                  <th className="py-3 px-4 min-w-[240px]">Drafted Reply</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A2945] text-sm">
                {response.results.map((ticket) => (
                  <tr key={ticket.id} className="hover:bg-[#132038]/60 transition-colors">
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-400 tabular-nums">
                      #{ticket.id}
                    </td>
                    <td className="py-3.5 px-4 text-slate-200 max-w-sm">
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
                    <td className="py-3.5 px-4 text-xs text-slate-300 max-w-sm">
                      <p className="line-clamp-2 leading-relaxed">{ticket.reply}</p>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <CopyReplyButton text={ticket.reply} compact />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
