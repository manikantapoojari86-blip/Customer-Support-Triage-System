import { AlertCircle, Check, Copy, Minus, Smile, Frown } from 'lucide-react';
import { useState } from 'react';
import { PRIORITY_LABELS, type TicketPriority, type TicketSentiment } from '../types/ticket';

export function PriorityText({ priority }: { priority: TicketPriority | string }) {
  const styles: Record<string, string> = {
    P1: 'text-red-400',
    P2: 'text-amber-400',
    P3: 'text-sky-400',
    P4: 'text-slate-400',
  };
  const label = PRIORITY_LABELS[priority as TicketPriority] ?? priority;
  const colorClass = styles[priority] ?? 'text-slate-300';

  return (
    <span className={`inline-flex items-center gap-1.5 font-mono text-xs font-semibold tabular-nums whitespace-nowrap ${colorClass}`}>
      {priority === 'P1' && <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
      <span>{label}</span>
    </span>
  );
}

export function SentimentText({ sentiment }: { sentiment: TicketSentiment | string }) {
  if (sentiment === 'Frustrated') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-400 whitespace-nowrap">
        <Frown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Frustrated</span>
      </span>
    );
  }
  if (sentiment === 'Positive') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400 whitespace-nowrap">
        <Smile className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Positive</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 whitespace-nowrap">
      <Minus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>Neutral</span>
    </span>
  );
}

export function CopyReplyButton({ text, compact = false }: { text: string; compact?: boolean }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback copy
      const el = document.createElement('textarea');
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`inline-flex items-center justify-center gap-1.5 rounded-md border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
        copied
          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
          : 'border-[#25385A] bg-[#101C33] text-slate-200 hover:bg-[#162644] hover:text-white'
      } ${compact ? 'px-2.5 py-1.5' : 'px-3 py-1.5'}`}
      aria-label="Copy drafted reply"
    >
      {copied ? (
        <>
          <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Copied</span>
        </>
      ) : (
        <>
          <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Copy Reply</span>
        </>
      )}
    </button>
  );
}
