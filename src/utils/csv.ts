import { SAMPLE_TICKETS } from '../data/sampleTickets';

export interface CsvParseResult {
  validTickets: string[];
  skippedRows: number;
  detectedColumn: string;
  totalRowsRead: number;
}

function parseCsvMatrix(raw: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  const text = raw.replace(/^\uFEFF/, ''); // Strip UTF-8 BOM if present

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentField += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        currentField += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      currentRow.push(currentField);
      currentField = '';
    } else if (ch === '\r' && next === '\n') {
      currentRow.push(currentField);
      rows.push(currentRow);
      currentRow = [];
      currentField = '';
      i += 1;
    } else if (ch === '\n' || ch === '\r') {
      currentRow.push(currentField);
      rows.push(currentRow);
      currentRow = [];
      currentField = '';
    } else {
      currentField += ch;
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField);
    rows.push(currentRow);
  }

  return rows.filter((row) => row.some((cell) => cell.trim().length > 0));
}

const ACCEPTED_HEADERS = ['ticket_text', 'ticket', 'description', 'message', 'text', 'issue'];

export function parseAndValidateTicketsCsv(csvText: string): CsvParseResult {
  const matrix = parseCsvMatrix(csvText);
  if (matrix.length < 2) {
    throw new Error('CSV file must include a header row and at least one ticket row.');
  }

  const headers = matrix[0].map((h) => h.trim().toLowerCase());
  let colIndex = -1;
  let detectedColumn = '';

  for (const candidate of ACCEPTED_HEADERS) {
    const idx = headers.indexOf(candidate);
    if (idx !== -1) {
      colIndex = idx;
      detectedColumn = matrix[0][idx].trim();
      break;
    }
  }

  if (colIndex === -1) {
    throw new Error(
      'Missing required header column. Expected one of: ticket_text, ticket, description, message, text, or issue.'
    );
  }

  const validTickets: string[] = [];
  let skippedRows = 0;

  for (let i = 1; i < matrix.length; i += 1) {
    const cell = (matrix[i][colIndex] ?? '').trim();
    if (cell.length >= 5) {
      validTickets.push(cell);
    } else {
      skippedRows += 1;
    }
  }

  if (validTickets.length === 0) {
    throw new Error('No valid ticket descriptions (at least 5 characters) were found in the CSV.');
  }

  return {
    validTickets,
    skippedRows,
    detectedColumn,
    totalRowsRead: matrix.length - 1,
  };
}

export function downloadSampleTicketsCsv(count = 10): void {
  const subset = SAMPLE_TICKETS.slice(0, count);
  const lines = ['ticket_text'];
  for (const ticket of subset) {
    const escaped = ticket.replace(/"/g, '""');
    lines.push(`"${escaped}"`);
  }
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'sample_support_tickets.csv';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
