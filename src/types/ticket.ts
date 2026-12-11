export type TicketCategory =
  | 'Billing'
  | 'Technical Support'
  | 'Account'
  | 'Order / Delivery'
  | 'Refund'
  | 'General Inquiry';

export type TicketPriority = 'P1' | 'P2' | 'P3' | 'P4';

export type TicketSentiment = 'Positive' | 'Neutral' | 'Frustrated';

export type SupportTeam =
  | 'Billing Team'
  | 'Technical Support Team'
  | 'Account Team'
  | 'Order & Delivery Team'
  | 'Refunds Team'
  | 'General Support Team';

export const ALL_CATEGORIES: TicketCategory[] = [
  'Billing',
  'Technical Support',
  'Account',
  'Order / Delivery',
  'Refund',
  'General Inquiry',
];

export const ALL_PRIORITIES: TicketPriority[] = ['P1', 'P2', 'P3', 'P4'];

export const PRIORITY_LABELS: Record<TicketPriority, string> = {
  P1: 'P1 – Critical',
  P2: 'P2 – High',
  P3: 'P3 – Medium',
  P4: 'P4 – Low',
};

export const ALL_SENTIMENTS: TicketSentiment[] = ['Positive', 'Neutral', 'Frustrated'];

export const ALL_TEAMS: SupportTeam[] = [
  'Billing Team',
  'Technical Support Team',
  'Account Team',
  'Order & Delivery Team',
  'Refunds Team',
  'General Support Team',
];

export interface TicketRecord {
  id: number;
  ticket_text: string;
  category: TicketCategory;
  priority: TicketPriority;
  sentiment: TicketSentiment;
  team: string;
  reply: string;
  created_at: string;
}

export interface BulkFailureItem {
  index: number;
  ticket_text: string;
  error: string;
}

export interface BulkTriageResponse {
  processed_count: number;
  failed_count: number;
  results: TicketRecord[];
  failures: BulkFailureItem[];
}

export interface AnalyticsResponse {
  total_tickets: number;
  by_category: Record<string, number>;
  by_priority: Record<string, number>;
  by_sentiment: Record<string, number>;
  by_team: Record<string, number>;
}

export interface BackendHealth {
  status: string;
  database: string;
  gemini_configured: boolean;
  model: string;
}

export interface EvaluationDatasetItem {
  id: number;
  ticket_text: string;
  expected_category: TicketCategory;
  expected_priority: TicketPriority;
  expected_sentiment: TicketSentiment;
  expected_team: SupportTeam;
}

export interface EvaluationItemResult {
  id: number;
  ticket_text: string;
  expected_category: string;
  predicted_category: string | null;
  category_match: boolean;
  expected_priority: string;
  predicted_priority: string | null;
  priority_match: boolean;
  expected_sentiment: string;
  predicted_sentiment: string | null;
  sentiment_match: boolean;
  expected_team: string;
  predicted_team: string | null;
  team_match: boolean;
  reply: string | null;
  error: string | null;
}

export interface EvaluationSummary {
  total_evaluated: number;
  successful_predictions: number;
  failed_predictions: number;
  category_accuracy: number;
  priority_accuracy: number;
  sentiment_accuracy: number;
  team_accuracy: number;
  overall_exact_accuracy: number;
  items: EvaluationItemResult[];
}

export type ActiveSection =
  | 'dashboard'
  | 'new-ticket'
  | 'bulk-upload'
  | 'all-tickets'
  | 'analytics'
  | 'evaluation';
