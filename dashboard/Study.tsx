import { useState } from "react";
import studies from "./public/evidence/study.json";

const money = (n: number) => n.toFixed(4);
const when = (t: number) =>
  new Date(t * 1000).toISOString().slice(5, 16).replace("T", " ");
export function Comparison({ index }: { index: number }) {
  const [choice, setChoice] = useState(0);
  const [focus, setFocus] = useState(0);
  const s = studies[index];
  const [base, guard, ...controls] = s.runs;
  const history = s.scenario === "history";
  const random = controls[choice];
  const ordered = controls.map((r) => r.EndingBalance).sort((a, b) => a - b);
  const median = (ordered[7] + ordered[8]) / 2;
  const d = s.candidates[focus];
  const values = [base, guard, random];
  return (
    <section className="my-4">
      <small>
        {history
          ? "01 — 07 MAR 2024　 /　 UTC"
          : "SYNTHETIC　 /　 " + s.scenario.toUpperCase()}
      </small>
      <h2 className="mt-2">
        {history ? "Binance × Bybit" : "Activity-matched control"}
      </h2>
      <p className="my-3">
        {history
          ? "10,080 pairs of BTCUSDT minute candles from the FIIT STU research archive. Archived prices feed a cash simulator. The source documents futures connectors, with exact products unverified. Arrivals are modeled."
          : "The same injected observations reach all three arms."}{" "}
        Each of 16 seeded controls vetoes the same number of candidates and
        matches TwinTape’s realized blocks and orders. Repeated masks are
        possible.
      </p>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 my-5">
        {Object.entries({
          Candidates: s.candidates.length,
          "Guard blocks": guard.blocked,
          "Guard − baseline": money(guard.EndingBalance - base.EndingBalance),
          "Median control net": money(median - 10000),
        }).map(([label, value]) => (
          <div key={label} className="stat">
            {label}
            <b>{value}</b>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3 justify-between">
        <h3>Net P&amp;L · USDT</h3>
        <label>
          Control seed　
          <select
            aria-label="Control seed"
            value={choice}
            onChange={(e) => setChoice(+e.target.value)}
          >
            {controls.map((r, i) => (
              <option key={r.seed} value={i}>
                {r.seed}
              </option>
            ))}
          </select>
        </label>
      </div>
      {values.map((r, i) => (
        <div key={r.seed} className="meter">
          <code>{["Baseline", "TwinTape", "Random"][i]}</code>
          <div>
            <div
              style={{
                width:
                  (Math.abs(r.EndingBalance - 10000) /
                    Math.max(
                      1,
                      ...s.runs.map((x) => Math.abs(x.EndingBalance - 10000)),
                    )) *
                    100 +
                  "%",
                background: ["#85a9ff", "#6aebbe", "#ffbf72"][i],
              }}
            />
          </div>
          <code>{money(r.EndingBalance - 10000)}</code>
        </div>
      ))}
      <p>
        Loss magnitude across the full run. TwinTape finished above{" "}
        {controls.filter((r) => guard.EndingBalance > r.EndingBalance).length}{" "}
        of 16 controls. This small comparison cannot establish an edge.
      </p>
      <div className="overflow-auto my-4">
        <table>
          <thead>
            <tr>
              {[
                "Account",
                "Blocks",
                "Orders",
                "Fills",
                "Fees",
                "Max DD",
                "Net %",
              ].map((x) => (
                <th key={x}>{x}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {values.map((r, i) => (
              <tr key={r.seed}>
                <td>{["Baseline", "TwinTape", "Random"][i]}</td>
                <td>{r.blocked}</td>
                <td>{r.TotalOrders}</td>
                <td>{r.fills.length}</td>
                <td>{money(r.TotalCommissions)}</td>
                <td>{money(r.MaxDrawdown)}</td>
                <td>{r.ReturnPercent.toFixed(6)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {history && (
        <>
          <hr className="my-6 border-slate-700" />
          <h3>Candidate inspection · UTC</h3>
          <div className="flex flex-wrap gap-2 mt-4">
            {s.candidates.map((c, i) => (
              <button
                aria-label={"Candidate " + (i + 1)}
                className="tick"
                aria-pressed={focus === i}
                key={i}
                onClick={() => setFocus(i)}
                style={{ color: c.Action === "block" ? "#ffbf72" : "#6aebbe" }}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <div className="grid md:grid-cols-2 gap-x-8 mt-4">
            {Object.entries({
              "Close time": when(d.Second),
              Confirmation: d.Health,
              "Binance close": d.Close,
              "Bybit close": d.Reference,
              Baseline: base.actions[focus],
              TwinTape: guard.actions[focus],
              Random: random.actions[focus],
            }).map(([k, v]) => (
              <div className="pair" key={k}>
                {k}
                <code>{v}</code>
              </div>
            ))}
          </div>
          <p className="mt-3">
            Amber marks a veto. A wait means the strategy already holds BTC. The
            gate rejected four weak reference impulses and one wide spread. No
            historical fault labels are assumed.
          </p>
        </>
      )}
    </section>
  );
}
