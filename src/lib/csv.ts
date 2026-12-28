import Papa from "papaparse";

export type Row = Record<string, string>;

export const COLUMNS = ["id", "timestamp", "metric", "value", "unit", "source", "note"];
const REQUIRED = ["id", "timestamp", "metric", "value"];

/** The file isn't laid out the way the app expects, so it must not be changed. */
export class CsvFormatError extends Error {}

export function parseCsv(csv: string): { columns: string[]; rows: Row[] } {
  const { data, meta, errors } = Papa.parse<Row>(csv, {
    header: true,
    delimiter: ",",
    skipEmptyLines: true,
  });
  const columns = meta.fields ?? [];
  if (REQUIRED.some((name) => !columns.includes(name))) {
    throw new CsvFormatError("Required columns are missing");
  }
  if (errors.some((error) => error.type === "Quotes")) {
    throw new CsvFormatError("Unbalanced quotes");
  }
  return { columns, rows: data };
}

/**
 * Adds one row and leaves everything already in the file untouched. Follows the
 * file's own column order. A row whose id is already there is not added again.
 */
export function appendRow(csv: string, row: Row): string {
  const { columns, rows } = parseCsv(csv);
  if (rows.some((existing) => existing.id === row.id)) return csv;

  const line = Papa.unparse([columns.map((name) => row[name] ?? "")]);
  return `${csv}${csv.endsWith("\n") ? "" : "\n"}${line}\n`;
}
