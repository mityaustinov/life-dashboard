"use client";

import { useState, useSyncExternalStore } from "react";
import { METRICS, type Entry, type MetricId } from "@/lib/metrics";
import { recordCup } from "./actions";

/** The user's local time with its UTC offset, e.g. 2026-12-28T08:10:00+02:00 */
function localTimestamp(date = new Date()) {
  const pad = (n: number) => String(n).padStart(2, "0");
  const offset = -date.getTimezoneOffset();
  const hours = pad(Math.floor(Math.abs(offset) / 60));
  const minutes = pad(Math.abs(offset) % 60);
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}` +
    `${offset < 0 ? "-" : "+"}${hours}:${minutes}`
  );
}

const localDay = () => localTimestamp().slice(0, 10);

// Recheck the date when the user comes back to a page left open overnight.
function onReturn(callback: () => void) {
  document.addEventListener("visibilitychange", callback);
  return () => document.removeEventListener("visibilitychange", callback);
}

export function Tracker({ initialEntries }: { initialEntries: Entry[] }) {
  const [entries, setEntries] = useState(initialEntries);
  const [saving, setSaving] = useState(0);
  const [message, setMessage] = useState("");
  // The server doesn't know the user's time zone, so "today" is only known here.
  const today = useSyncExternalStore(onReturn, localDay, () => null);

  async function add(metric: MetricId, label: string) {
    const entry = { id: crypto.randomUUID(), timestamp: localTimestamp(), metric };
    // Count it right away, and take it back if saving fails.
    setEntries((all) => [...all, entry]);
    setSaving((n) => n + 1);
    setMessage("");

    const { saved } = await recordCup(entry).catch(() => ({ saved: false }));
    if (saved) {
      setMessage((current) => current || "Saved");
    } else {
      setEntries((all) => all.filter((e) => e.id !== entry.id));
      setMessage(`${label} wasn't saved. Reload the page and try again.`);
    }
    setSaving((n) => n - 1);
  }

  return (
    <section aria-label="Record">
      <div className="metrics">
        {METRICS.map(({ id, label }) => {
          const count = entries.filter(
            (e) => e.metric === id && today && e.timestamp.startsWith(today),
          ).length;
          return (
            <button key={id} type="button" onClick={() => add(id, label)}>
              {label}
              <span>{today ? `${count} today` : "\u00a0"}</span>
            </button>
          );
        })}
      </div>
      <p className="status" role="status">
        {saving > 0 ? "Saving…" : message}
      </p>
    </section>
  );
}
