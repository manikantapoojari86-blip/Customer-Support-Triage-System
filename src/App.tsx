import { AlertCircle, Loader2, Menu, RefreshCw, Sparkles, Terminal } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { AllTicketsView } from './components/AllTicketsView';
import { AnalyticsView } from './components/AnalyticsView';
import { BulkUploadView } from './components/BulkUploadView';
import { DashboardView } from './components/DashboardView';
import { EvaluationView } from './components/EvaluationView';
import { NewTicketView } from './components/NewTicketView';
import { Sidebar } from './components/Sidebar';
import { SAMPLE_TICKETS } from './data/sampleTickets';
import {
  API_BASE_URL,
  checkBackendHealth,
  fetchAnalytics,
  fetchTickets,
  triageBulkTickets,
} from './services/api';
import type { ActiveSection, AnalyticsResponse, BackendHealth, TicketRecord } from './types/ticket';

const SECTION_TITLES: Record<ActiveSection, string> = {
  dashboard: 'Dashboard',
  'new-ticket': 'New Ticket',
  'bulk-upload': 'Bulk Upload',
  'all-tickets': 'All Tickets',
  analytics: 'Analytics',
  evaluation: 'Evaluation',
};

export default function App() {
  const [activeSection, setActiveSection] = useState<ActiveSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [tickets, setTickets] = useState<TicketRecord[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null);
  const [health, setHealth] = useState<BackendHealth | null>(null);

  const [loadingData, setLoadingData] = useState(true);
  const [backendError, setBackendError] = useState<string | null>(null);
  const [loadingSamples, setLoadingSamples] = useState(false);
  const [sampleNotice, setSampleNotice] = useState<string | null>(null);

  const loadWorkspaceData = useCallback(async () => {
    setLoadingData(true);
    setBackendError(null);
    try {
      const [healthRes, ticketsRes, analyticsRes] = await Promise.all([
        checkBackendHealth(),
        fetchTickets(),
        fetchAnalytics(),
      ]);
      setHealth(healthRes);
      setTickets(ticketsRes);
      setAnalytics(analyticsRes);
    } catch (err) {
      setHealth(null);
      setBackendError(
        err instanceof Error
          ? err.message
          : `Unable to reach Python FastAPI backend at ${API_BASE_URL}.`
      );
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    void loadWorkspaceData();
  }, [loadWorkspaceData]);

  const handleLoadSampleTickets = async () => {
    setLoadingSamples(true);
    setSampleNotice(null);
    setBackendError(null);
    try {
      const res = await triageBulkTickets(SAMPLE_TICKETS);
      setSampleNotice(
        `Processed ${res.processed_count} sample tickets via Gemini AI and saved to SQLite.` +
          (res.failed_count > 0 ? ` (${res.failed_count} failed)` : '')
      );
      await loadWorkspaceData();
    } catch (err) {
      setBackendError(
        err instanceof Error ? err.message : 'Failed to process sample tickets.'
      );
    } finally {
      setLoadingSamples(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#070D19] text-[#E6EDF7]">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        totalTickets={analytics?.total_tickets ?? tickets.length}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-[#1A2945] bg-[#091121]/95 backdrop-blur px-6 py-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden rounded-md p-2 text-slate-300 hover:bg-[#132038] hover:text-white cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="font-display text-lg font-semibold text-white truncate">
              {SECTION_TITLES[activeSection]}
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleLoadSampleTickets}
              disabled={loadingSamples}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-500 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {loadingSamples ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>
                {loadingSamples ? 'Loading Samples...' : 'Load Sample Tickets'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => void loadWorkspaceData()}
              disabled={loadingData}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#25385A] bg-[#0F1A2E] px-3 py-2 text-xs font-medium text-slate-200 hover:bg-[#162644] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loadingData ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 max-w-[1400px] w-full mx-auto space-y-6">
          {/* Backend Connection Notice when Python FastAPI server is offline */}
          {backendError && (
            <div
              role="alert"
              className="rounded-xl border border-amber-500/40 bg-[#121D33] p-5 space-y-3"
            >
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1 flex-1">
                  <p className="text-sm font-semibold text-white">
                    Python FastAPI Backend Not Reachable ({API_BASE_URL})
                  </p>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    This frontend communicates exclusively with the independent Python FastAPI +
                    SQLite backend (no mock AI responses). Start the backend locally in VS Code
                    and click Refresh:
                  </p>
                </div>
              </div>

              <div className="rounded-lg border border-[#1E2E4A] bg-[#070D19] p-3.5 font-mono text-xs text-slate-200 flex items-start gap-2.5 overflow-x-auto">
                <Terminal className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" aria-hidden="true" />
                <pre className="whitespace-pre leading-relaxed">{`cd backend
pip install -r requirements.txt
# Add GEMINI_API_KEY to backend/.env (copied from backend/.env.example)
uvicorn main:app --reload --port 8000`}</pre>
              </div>
            </div>
          )}

          {health && !health.gemini_configured && (
            <div
              role="alert"
              className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-5 py-3.5 text-xs text-amber-200 flex items-center gap-2.5"
            >
              <AlertCircle className="h-4 w-4 text-amber-400 shrink-0" aria-hidden="true" />
              <span>
                FastAPI is running, but <span className="font-mono">GEMINI_API_KEY</span> is not
                configured in <span className="font-mono">backend/.env</span>. Add your Gemini API
                key and restart Uvicorn to classify tickets.
              </span>
            </div>
          )}

          {sampleNotice && (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-5 py-3 text-xs text-emerald-200 flex items-center justify-between gap-4">
              <span>{sampleNotice}</span>
              <button
                type="button"
                onClick={() => setSampleNotice(null)}
                className="text-emerald-300 hover:text-white font-medium cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {activeSection === 'dashboard' && (
            <DashboardView
              analytics={analytics}
              recentTickets={tickets}
              loadingSamples={loadingSamples}
              onLoadSamples={() => void handleLoadSampleTickets()}
              onNavigate={setActiveSection}
            />
          )}

          {activeSection === 'new-ticket' && (
            <NewTicketView
              onTicketCreated={() => {
                void loadWorkspaceData();
              }}
            />
          )}

          {activeSection === 'bulk-upload' && (
            <BulkUploadView
              onBulkProcessed={() => {
                void loadWorkspaceData();
              }}
            />
          )}

          {activeSection === 'all-tickets' && (
            <AllTicketsView tickets={tickets} loading={loadingData} />
          )}

          {activeSection === 'analytics' && <AnalyticsView analytics={analytics} />}

          {activeSection === 'evaluation' && <EvaluationView />}
        </main>
      </div>
    </div>
  );
}
