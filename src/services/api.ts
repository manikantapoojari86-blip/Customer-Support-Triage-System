import type {
  AnalyticsResponse,
  BackendHealth,
  BulkTriageResponse,
  EvaluationDatasetItem,
  EvaluationSummary,
  TicketRecord,
} from '../types/ticket';

export const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, '') ||
  'http://localhost:8000';

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const data = await response.json();
      if (typeof data?.detail === 'string') {
        message = data.detail;
      } else if (Array.isArray(data?.detail)) {
        message = data.detail.map((d: { msg?: string }) => d.msg || '').filter(Boolean).join('; ');
      }
    } catch {
      // Fallback to status text
      if (response.statusText) {
        message = response.statusText;
      }
    }
    throw new Error(message);
  }
  return response.json() as Promise<T>;
}

export async function checkBackendHealth(): Promise<BackendHealth> {
  const response = await fetch(`${API_BASE_URL}/api/health`);
  return handleResponse<BackendHealth>(response);
}

export async function triageSingleTicket(ticketText: string): Promise<TicketRecord> {
  const response = await fetch(`${API_BASE_URL}/api/triage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ticket_text: ticketText }),
  });
  return handleResponse<TicketRecord>(response);
}

export async function triageBulkTickets(tickets: string[]): Promise<BulkTriageResponse> {
  const response = await fetch(`${API_BASE_URL}/api/triage/bulk`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tickets }),
  });
  return handleResponse<BulkTriageResponse>(response);
}

export interface TicketFilters {
  category?: string;
  priority?: string;
  sentiment?: string;
  team?: string;
  search?: string;
}

export async function fetchTickets(filters: TicketFilters = {}): Promise<TicketRecord[]> {
  const params = new URLSearchParams();
  if (filters.category && filters.category !== 'All') params.set('category', filters.category);
  if (filters.priority && filters.priority !== 'All') params.set('priority', filters.priority);
  if (filters.sentiment && filters.sentiment !== 'All') params.set('sentiment', filters.sentiment);
  if (filters.team && filters.team !== 'All') params.set('team', filters.team);
  if (filters.search && filters.search.trim()) params.set('search', filters.search.trim());

  const query = params.toString();
  const url = `${API_BASE_URL}/api/tickets${query ? `?${query}` : ''}`;
  const response = await fetch(url);
  return handleResponse<TicketRecord[]>(response);
}

export async function fetchAnalytics(): Promise<AnalyticsResponse> {
  const response = await fetch(`${API_BASE_URL}/api/analytics`);
  return handleResponse<AnalyticsResponse>(response);
}

export async function runEvaluationDataset(
  dataset: EvaluationDatasetItem[]
): Promise<EvaluationSummary> {
  const response = await fetch(`${API_BASE_URL}/api/evaluate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ dataset }),
  });
  return handleResponse<EvaluationSummary>(response);
}
