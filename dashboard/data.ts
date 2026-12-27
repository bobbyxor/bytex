export const descriptions: Record<string, string> = {
  clean: "Both feeds agree through three round trips.",
  spike:
    "Minute 3 · A false primary close reaches the strategy. Execution still uses the clean tape.",
  stale:
    "Minute 3 · REF arrives two seconds after close, one second past the deadline.",
  missing: "Minute 3 · A reference candle never arrives.",
  duplicate: "Minute 3 · REF sends the same candle twice.",
  reordered:
    "Minute 3 · An older reference candle arrives after the current one.",
  partial: "Minutes 1 and 5 · Intermittent gaps remove two confirmations.",
  interruption: "No reference data reaches the strategy during this replay.",
  recovery:
    "Minutes 2–4 · REF disappears. The exit still runs. Confirmation resumes at minute 5.",
  "exit-outage":
    "REF fails after entry. The primary reversal can still close the trade.",
  "joint-rally":
    "Both venues rally together. The larger move passes confirmation.",
  basis: "Minute 3 · A legitimate venue premium blocks a profitable trade.",
  disagreement: "Minute 3 · Similar closes mask different candle impulses.",
  "repeat-primary":
    "Minute 3 · A repeated primary callback is ignored by both arms.",
};
import data from "./public/evidence/runs.json";
import studies from "./public/evidence/study.json";
import spot from "./public/evidence/spot.json";
export const pairs = data.filter((r) => r.guard);
export const bases = data.filter((r) => !r.guard);
export const experiments = studies;
export const histories = [spot[0], studies.at(-1)!];
export type Row = (typeof data)[number];
export type Decision = Row["Decisions"][number];
export type Study = (typeof studies)[number];
export const labels = [
  "Clean market",
  "Artificial spike",
  "Stale reference",
  "Missing candle",
  "Duplicate event",
  "Out-of-order event",
  "Partial outage",
  "Full interruption",
  "Feed recovery",
  "Exit during outage",
  "Joint rally",
  "Venue premium",
  "Signal disagreement",
  "Repeated primary",
];
export const price = (x: number | null) =>
  x === null
    ? "Missing"
    : x.toLocaleString("en-US", { maximumFractionDigits: 2 });
export const time = (s: number, full = false) =>
  new Date(s * 1000)
    .toISOString()
    .slice(full ? 5 : 11, 16)
    .replace("T", " ");
export const net = (v: number) => v.toFixed(4).replace("-", "−");
export const action = (a: string) =>
  ({ block: "Blocked", enter: "Entered", exit: "Exited", wait: "Wait" })[a] ||
  a;
export function median(s: Study) {
  const v = s.runs
    .slice(2)
    .map((r) => r.EndingBalance)
    .sort((a, b) => a - b);
  return (v[7] + v[8]) / 2;
}
export const reasons: Record<string, string> = {
  divergent: "Spread exceeds the 20 bp limit.",
  missing: "No matching reference by the deadline.",
  duplicate: "A second copy invalidated this interval.",
  confirmed: "Both candles rose at least 50 bp and closed within tolerance.",
  "out-of-order": "An older reference arrived out of sequence.",
  "no-impulse": "The reference did not rise by 50 bp.",
};
