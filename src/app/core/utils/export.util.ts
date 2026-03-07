export interface SpreadsheetColumn {
  key: string;
  header: string;
}

export function exportToCsv<T>(
  data: T[],
  columns: SpreadsheetColumn[],
  fileName: string
): void {
  if (!data.length) return;

  const headers = columns.map((c) => c.header);

  const rows = data.map((row: any) =>
    columns.map((c) => escapeCsvCell(String(row[c.key] ?? '')))
  );

  const csv = [headers, ...rows].map((r) => r.join(',')).join('\n');

  const blob = new Blob(['\uFEFF' + csv], {
    type: 'text/csv;charset=utf-8;',
  });

  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `${fileName}.csv`;
  link.click();

  URL.revokeObjectURL(url);
}

function escapeCsvCell(value: string): string {
  const escaped = value.replace(/"/g, '""');
  return `"${escaped}"`;
}