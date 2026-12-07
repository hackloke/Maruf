import { EXAM_METADATA } from '../data/examQuestions';
import { ExamSubmissionRecord, formatDuration } from './examService';

export interface GoogleSheetConfig {
  spreadsheetId: string;
  spreadsheetTitle: string;
  spreadsheetUrl: string;
  sheetTitle: string;
}

const SHEETS_API_BASE = 'https://sheets.googleapis.com/v4/spreadsheets';

export const SHEET_HEADERS = [
  'No.',
  'Submission ID',
  'Student Name',
  'Student ID',
  'Score',
  'Total Marks',
  'Percentage (%)',
  'Status',
  'Answered',
  'Duration (MM:SS)',
  'Auto-Submitted',
  'Submitted At',
];

export function extractSpreadsheetId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const urlMatch = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]{10,120})/);
  if (urlMatch?.[1]) {
    return urlMatch[1];
  }

  if (/^[a-zA-Z0-9_-]{10,120}$/.test(trimmed)) {
    return trimmed;
  }

  return null;
}

function quoteSheetTitle(title: string): string {
  return `'${title.replace(/'/g, "''")}'`;
}

function buildRow(rec: ExamSubmissionRecord, rowIndex: number): (string | number)[] {
  const passed = rec.percentage >= EXAM_METADATA.passPercentage ? 'Passed' : 'Below Pass';
  const submittedAtStr = rec.submittedAt
    ? rec.submittedAt.toLocaleString('en-GB', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    : '';

  return [
    rowIndex,
    rec.id,
    rec.studentName,
    rec.studentId,
    rec.score,
    rec.totalQuestions,
    rec.percentage,
    passed,
    rec.answeredCount,
    formatDuration(rec.durationSeconds),
    rec.autoSubmitted ? 'Time Elapsed (Auto)' : 'Manual',
    submittedAtStr,
  ];
}

async function parseSheetsError(res: Response): Promise<string> {
  try {
    const data = await res.json();
    const message = data?.error?.message;
    if (typeof message === 'string' && message.length > 0) {
      return message;
    }
  } catch {
    // fallback
  }
  return `Google Sheets API error (${res.status})`;
}

export async function createResultsSpreadsheet(
  accessToken: string,
): Promise<GoogleSheetConfig> {
  const title = `Almaruf Organization — Website Design Exam Results (${new Date().toISOString().slice(0, 10)})`;
  const sheetTitle = 'Exam Results';

  const res = await fetch(SHEETS_API_BASE, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: { title },
      sheets: [
        {
          properties: {
            title: sheetTitle,
            gridProperties: {
              frozenRowCount: 1,
            },
          },
        },
      ],
    }),
  });

  if (!res.ok) {
    throw new Error(await parseSheetsError(res));
  }

  const created = await res.json();
  const spreadsheetId = String(created.spreadsheetId);
  const spreadsheetUrl =
    String(
      created.spreadsheetUrl ||
        `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`,
    );

  // Write the header row into the newly created spreadsheet
  const headerRange = `${encodeURIComponent(quoteSheetTitle(sheetTitle))}!A1:L1`;
  const headerRes = await fetch(
    `${SHEETS_API_BASE}/${spreadsheetId}/values/${headerRange}?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        values: [SHEET_HEADERS],
      }),
    },
  );

  if (!headerRes.ok) {
    throw new Error(await parseSheetsError(headerRes));
  }

  return {
    spreadsheetId,
    spreadsheetTitle: String(created.properties?.title || title),
    spreadsheetUrl,
    sheetTitle,
  };
}

export async function inspectExistingSpreadsheet(
  accessToken: string,
  urlOrId: string,
): Promise<GoogleSheetConfig> {
  const spreadsheetId = extractSpreadsheetId(urlOrId);
  if (!spreadsheetId) {
    throw new Error(
      'Invalid Google Sheet URL or Spreadsheet ID. Please paste the full Google Sheet link.',
    );
  }

  // Always fetch spreadsheet metadata first to discover the actual first tab title
  const res = await fetch(
    `${SHEETS_API_BASE}/${spreadsheetId}?fields=spreadsheetId,spreadsheetUrl,properties.title,sheets.properties.title`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  );

  if (!res.ok) {
    throw new Error(await parseSheetsError(res));
  }

  const meta = await res.json();
  const firstSheetTitle =
    meta?.sheets?.[0]?.properties?.title || 'Sheet1';

  return {
    spreadsheetId: String(meta.spreadsheetId),
    spreadsheetTitle: String(meta.properties?.title || 'Exam Results Sheet'),
    spreadsheetUrl: String(
      meta.spreadsheetUrl ||
        `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`,
    ),
    sheetTitle: String(firstSheetTitle),
  };
}

/**
 * Collates missing student submissions into the connected Google Sheet without duplicates.
 * Reads Column B (Submission IDs) first so already-recorded rows are never duplicated.
 */
export async function collateNewSubmissionsToSheet(
  accessToken: string,
  config: GoogleSheetConfig,
  submissions: ExamSubmissionRecord[],
): Promise<{ appendedCount: number; totalInSheet: number }> {
  const tab = quoteSheetTitle(config.sheetTitle);

  // 1. Read existing Submission IDs in column B (plus A1 to verify header exists)
  const checkRange = `${encodeURIComponent(tab)}!A1:B2000`;
  const readRes = await fetch(
    `${SHEETS_API_BASE}/${config.spreadsheetId}/values/${checkRange}`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  );

  if (!readRes.ok) {
    throw new Error(await parseSheetsError(readRes));
  }

  const readData = await readRes.json();
  const existingRows: string[][] = Array.isArray(readData.values)
    ? readData.values
    : [];

  const existingIds = new Set<string>();
  for (let i = 1; i < existingRows.length; i++) {
    const idCell = existingRows[i]?.[1];
    if (idCell) existingIds.add(String(idCell).trim());
  }

  // Ensure header row is present if the sheet is completely empty
  let currentDataRowCount = Math.max(0, existingRows.length - 1);
  if (existingRows.length === 0) {
    const headerRange = `${encodeURIComponent(tab)}!A1:L1`;
    const headerRes = await fetch(
      `${SHEETS_API_BASE}/${config.spreadsheetId}/values/${headerRange}?valueInputOption=USER_ENTERED`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ values: [SHEET_HEADERS] }),
      },
    );
    if (!headerRes.ok) {
      throw new Error(await parseSheetsError(headerRes));
    }
    currentDataRowCount = 0;
  }

  // Sort oldest-first so the Google Sheet reads cleanly in chronological arrival order
  const chronological = [...submissions].sort(
    (a, b) => (a.submittedAt?.getTime() ?? 0) - (b.submittedAt?.getTime() ?? 0),
  );

  const missing = chronological.filter((rec) => !existingIds.has(rec.id));
  if (missing.length === 0) {
    return { appendedCount: 0, totalInSheet: existingIds.size };
  }

  const rowsToAppend = missing.map((rec, idx) =>
    buildRow(rec, currentDataRowCount + idx + 1),
  );

  const appendRange = `${encodeURIComponent(tab)}!A:L`;
  const appendRes = await fetch(
    `${SHEETS_API_BASE}/${config.spreadsheetId}/values/${appendRange}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        values: rowsToAppend,
      }),
    },
  );

  if (!appendRes.ok) {
    throw new Error(await parseSheetsError(appendRes));
  }

  return {
    appendedCount: rowsToAppend.length,
    totalInSheet: existingIds.size + rowsToAppend.length,
  };
}
