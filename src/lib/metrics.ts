// What the app has buttons for. `id` is written to the CSV, so don't change
// one after you have recorded data with it.
export const METRICS = [
  { id: "coffee", label: "Coffee", unit: "cup" },
  { id: "tea", label: "Tea", unit: "cup" },
] as const;

export type MetricId = (typeof METRICS)[number]["id"];

/** `timestamp` is local time with its UTC offset: 2026-12-28T08:10:00+02:00 */
export type Entry = { id: string; timestamp: string; metric: string };
