import { ColumnMetadata } from '../types';

export interface ParsedCSV {
  headers: string[];
  rows: Record<string, any>[];
  metadata: ColumnMetadata[];
}

export function parseCSV(csvText: string): ParsedCSV {
  const lines = csvText.split('\n').filter(line => line.trim());

  if (lines.length === 0) {
    throw new Error('CSV file is empty');
  }

  const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
  const rows: Record<string, any>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);

    if (values.length !== headers.length) {
      continue;
    }

    const row: Record<string, any> = {};
    headers.forEach((header, index) => {
      row[header] = parseValue(values[index]);
    });
    rows.push(row);
  }

  const metadata = generateMetadata(headers, rows);

  return { headers, rows, metadata };
}

function parseCSVLine(line: string): string[] {
  const values: string[] = [];
  let currentValue = '';
  let insideQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (char === '"') {
      insideQuotes = !insideQuotes;
    } else if (char === ',' && !insideQuotes) {
      values.push(currentValue.trim());
      currentValue = '';
    } else {
      currentValue += char;
    }
  }

  values.push(currentValue.trim());
  return values.map(v => v.replace(/^"|"$/g, ''));
}

function parseValue(value: string): string | number {
  const trimmed = value.trim();

  if (trimmed === '') return '';

  const num = Number(trimmed);
  if (!isNaN(num) && trimmed !== '') {
    return num;
  }

  return trimmed;
}

function generateMetadata(headers: string[], rows: Record<string, any>[]): ColumnMetadata[] {
  return headers.map(header => {
    const values = rows.map(row => row[header]).filter(v => v !== null && v !== '');
    const sampleValues = values.slice(0, 5);

    const hasNumbers = values.some(v => typeof v === 'number');
    const hasStrings = values.some(v => typeof v === 'string');

    let type = 'string';
    if (hasNumbers && !hasStrings) {
      type = 'number';
    } else if (hasNumbers && hasStrings) {
      type = 'mixed';
    }

    return {
      name: header,
      type,
      sample_values: sampleValues
    };
  });
}
