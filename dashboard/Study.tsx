import { useState } from "react";
import { net, median, type Study } from "./data";
export function Comparison({
  study: s,
  seed,
  choose,
}: {
  study: Study;
  seed?: number;
  choose?: (i: number) => void;
}) {
  const [local, set] = useState(0);
  const [b, g, ...controls] = s.runs;
  const choice = seed ?? local;
  const selected = controls[choice];
  const better = controls.filter(
    (r) => r.EndingBalance > g.EndingBalance,
  ).length;
  const worse = controls.filter(
    (r) => r.EndingBalance < g.EndingBalance,
  ).length;
  const max = Math.max(
    1,
    ...s.runs.map((r) => Math.abs(r.EndingBalance - 10000)),
  );
  return (
    <section className="panel comparison">
      <div className="sectiontop">
        <div>
          <small>Full run · Combined accounts</small>
          <h2>Backtest comparison</h2>
        </div>
        <label>
          Control seed{" "}
          <select
            aria-label="Control seed"
            value={choice}
            onChange={(e) => (choose ?? set)(+e.target.value)}
          >
            {controls.map((c, i) => (
              <option value={i} key={i}>
                {c.seed}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="scroll" tabIndex={0} aria-label="Financial results">
        <table>
          <thead>
            <tr>
              {[
                "Strategy",
                "Blocks",
                "Orders",
                "Fills",
                "Fees",
                "Max DD",
                "Final USDT",
                "Net %",
              ].map((x) => (
                <th key={x}>{x}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[b, g, selected].map((r, i) => (
              <tr key={r.seed}>
                <td>{["Baseline", "TwinTape", "Random"][i]}</td>
                <td>{r.blocked}</td>
                <td>{r.TotalOrders}</td>
                <td>{r.fills.length}</td>
                <td>{net(r.TotalCommissions)}</td>
                <td>{net(r.MaxDrawdown)}</td>
                <td>{net(r.EndingBalance)}</td>
                <td className={r.ReturnPercent < 0 ? "loss" : ""}>
                  {net(r.ReturnPercent)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="distribution">
        <div>
          <small>Net P&amp;L · USDT</small>
          {[b, g, selected].map((r, i) => (
            <div key={r.seed} className="meter">
              <span>{["Baseline", "TwinTape", "Random"][i]}</span>
              <div>
                <div
                  style={{
                    width:
                      (Math.abs(r.EndingBalance - 10000) / max) * 100 + "%",
                  }}
                />
              </div>
              <code className={r.EndingBalance < 10000 ? "loss" : ""}>
                {net(r.EndingBalance - 10000)}
              </code>
            </div>
          ))}
        </div>
        <div>
          <small>Matched controls · {controls.length} seeds</small>
          <p>
            Median net {net(median(s) - 10000)} USDT. Against TwinTape, {better}{" "}
            did better, {worse} worse and {controls.length - better - worse}{" "}
            tied.
          </p>
        </div>
      </div>
      <details>
        <summary>How the control works</summary>
        <p>
          Each random filter matches the number of vetoes, realized blocks and
          orders. The first 16 eligible seeds are retained without selecting for
          returns. This retrospective comparison uses full-window counts.
          Different seeds can produce identical masks. Maximum drawdown (Max DD)
          and fees are in USDT.
        </p>
      </details>
    </section>
  );
}
