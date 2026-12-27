import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import * as ec from "echarts/core";
import { LineChart, CandlestickChart } from "echarts/charts";
import { GridComponent, TooltipComponent } from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import data from "./public/evidence/runs.json";
import "./style.css";
import { Comparison } from "./Study";

ec.use([
  LineChart,
  CandlestickChart,
  GridComponent,
  TooltipComponent,
  CanvasRenderer,
]);
const cases = data.filter((x) => x.guard);
const descriptions: Record<string, string> = {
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
const mint = "#6aebbe",
  blue = "#85a9ff",
  gold = "#ffbf72";
const time = (s: number) => new Date(s * 1000).toISOString().slice(11, 16);
const fmt = (v: number) =>
  v.toLocaleString("en-US", { maximumFractionDigits: 4 });
type Row = (typeof data)[number];
function Chart({
  row,
  base,
  step,
  equity = false,
}: {
  row: Row;
  base: Row;
  step: number;
  equity?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const chart = ec.init(ref.current!, undefined, { useDirtyRect: true });
    const ds = row.Decisions.slice(0, step + 1);
    const line = (name: string, color: string, values: (number | null)[]) => ({
      type: "line",
      name,
      color,
      data: values,
      symbolSize: 8,
    });
    const series = equity
      ? [base, row].map((r, i) =>
          line(
            i ? "TwinTape" : "Baseline",
            i ? mint : blue,
            ds.map(
              (d) =>
                r.equity.filter((e) => e.second <= d.Second + 1).at(-1)
                  ?.Equity ?? null,
            ),
          ),
        )
      : [
          {
            type: "candlestick",
            name: "SIM execution",
            itemStyle: {
              color: "#22594e",
              borderColor: mint,
              color0: "#643e45",
              borderColor0: "#f89a97",
            },
            barMaxWidth: 26,
            data: ds.map((d) => {
              const b = row.input.find(
                (b) => b.end === d.Second && b.venue === "SIM",
              )!;
              return [
                b.open,
                b.close,
                Math.min(b.open, b.close),
                Math.max(b.open, b.close),
              ];
            }),
          },
          line(
            "Observed",
            gold,
            ds.map((d) => d.Close),
          ),
          line(
            "Reference",
            blue,
            ds.map((d) => d.Reference),
          ),
        ];
    chart.setOption({
      animation: false,
      grid: { left: 67, right: 22, top: 18, bottom: 32 },
      tooltip: { trigger: "axis", confine: true },
      xAxis: {
        type: "category",
        data: row.Decisions.map((d) => time(d.Second)),
        axisLabel: { color: "#9cacc1" },
        axisLine: { show: false },
      },
      yAxis: {
        type: "value",
        scale: true,
        splitNumber: 4,
        axisLabel: { color: "#9cacc1" },
        splitLine: { lineStyle: { color: "#253344" } },
      },
      series,
    });
    const observer = new ResizeObserver(() => chart.resize());
    observer.observe(ref.current!);
    return () => {
      observer.disconnect();
      chart.dispose();
    };
  }, [row, base, step, equity]);
  return (
    <div
      ref={ref}
      className={equity ? "h-48" : "h-72"}
      role="img"
      aria-label={
        equity
          ? "Combined USDT equity at decision times"
          : "Execution candles and observed closes in USDT"
      }
    />
  );
}
function App() {
  const [history, showHistory] = useState(false);
  const [index, choose] = useState(1),
    [step, seek] = useState(2),
    [playing, play] = useState(false);
  const row = cases[index],
    base = data[index * 2],
    d = row.Decisions[step];
  useEffect(() => {
    if (!playing) return;
    if (step === 5) {
      play(false);
      return;
    }
    const timer = setTimeout(() => seek(step + 1), 1300);
    return () => clearTimeout(timer);
  }, [step, playing]);
  const blocked = row.Decisions.filter((x) => x.Action === "block");
  const spread =
    d.Reference === null
      ? "—"
      : fmt((Math.abs(d.Close - d.Reference) * 10000) / d.Reference) + " bp";
  const arrival = row.input.find(
    (x) =>
      x.venue === "REF" &&
      x.end === d.Second &&
      x.arrivalMs <= d.Second * 1000 + 1000,
  );
  return (
    <>
      <header>
        <div className="wrap flex items-center justify-between">
          <b className="text-xl tracking-tight">
            <i>Ⅱ</i> TwinTape
          </b>
          <small>BYTEX 1.0.1　/　RESEARCH REPLAY</small>
        </div>
      </header>
      <div className="wrap py-8">
        <small>CASH SIMULATION　　 BTC / USDT　·　1 MIN</small>
        <h1 className="text-3xl sm:text-5xl tracking-tight font-semibold my-3">
          Market Integrity Lab
        </h1>
        <p>
          Can a second feed catch a false signal without delaying an exit?
          Compare 14 paired Bytex experiments. The guard blocked 15 of 42
          candidates, including two legitimate differences.
        </p>
        <nav className="mt-6 flex flex-wrap gap-2" aria-label="Experiment">
          <button
            className="tick"
            aria-pressed={!history}
            onClick={() => showHistory(false)}
          >
            Fault laboratory
          </button>
          <button
            className="tick"
            aria-pressed={history}
            onClick={() => {
              play(false);
              showHistory(true);
            }}
          >
            Historical replay
          </button>
        </nav>
        {history ? (
          <Comparison index={14} />
        ) : (
          <>
            <section className="my-6">
              <div className="flex flex-wrap gap-4 items-center justify-between">
                <label htmlFor="scenario">Synthetic scenario</label>
                <select
                  id="scenario"
                  value={index}
                  onChange={(e) => {
                    choose(+e.target.value);
                    seek(2);
                    play(false);
                  }}
                >
                  {cases.map((r, i) => (
                    <option key={i} value={i}>
                      {String(i + 1).padStart(2, "0")}　
                      {r.scenario.replaceAll("-", " ")}
                    </option>
                  ))}
                </select>
              </div>
              <p className="my-4">{descriptions[row.scenario]}</p>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => {
                    if (step === 5) seek(0);
                    play(!playing);
                  }}
                >
                  {playing ? "Pause" : step === 5 ? "Replay" : "Play"}
                </button>
                <input
                  aria-label="Replay minute"
                  className="w-full min-w-0"
                  type="range"
                  min="0"
                  max="5"
                  value={step}
                  onChange={(e) => {
                    play(false);
                    seek(+e.target.value);
                  }}
                />
                <code className="whitespace-nowrap">{time(d.Second)} UTC</code>
              </div>
            </section>
            <div className="grid lg:grid-cols-[2fr_1fr] gap-4">
              <section>
                <h2>Market monitor</h2>
                <div className="legend">
                  <span>SIM candles</span>
                  <span style={{ color: gold }}>Observed {fmt(d.Close)}</span>
                  <span style={{ color: blue }}>REF {d.Reference ?? "—"}</span>
                </div>
                <Chart row={row} base={base} step={step} />
              </section>
              <section>
                <h2>Risk monitor</h2>
                <strong
                  aria-live="polite"
                  style={{ color: d.Action === "block" ? gold : mint }}
                >
                  {d.Health}
                </strong>
                {Object.entries({
                  "Close spread": spread,
                  "Time since REF arrived": arrival
                    ? d.Second * 1000 + 1000 - arrival.arrivalMs + " ms"
                    : "Unavailable",
                  Baseline: base.Decisions[step].Action,
                  TwinTape: d.Action,
                  "Blocks · full run": blocked.length,
                  "Primary repeats · full run": row.DuplicatePrimaries,
                }).map(([k, v]) => (
                  <div className="pair" key={k}>
                    {k}
                    <code>{v}</code>
                  </div>
                ))}
              </section>
            </div>
            <section className="my-4">
              <h2>Decision timeline</h2>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mt-4">
                {row.Decisions.map((x, i) => (
                  <button
                    className="tick minute"
                    key={i}
                    aria-pressed={i === step}
                    onClick={() => {
                      seek(i);
                      play(false);
                    }}
                  >
                    {time(x.Second)}
                    <br />
                    <span style={{ color: x.Action === "block" ? gold : mint }}>
                      {x.Action}
                    </span>
                  </button>
                ))}
              </div>
            </section>
            <section>
              <h2>Backtest comparison</h2>
              <div className="legend">
                <span>TwinTape</span>
                <span style={{ color: blue }}>Baseline</span>Equity · USDT at
                decision times
              </div>
              <Chart row={row} base={base} step={step} equity />
              <div className="overflow-auto">
                <table>
                  <thead>
                    <tr>
                      {[
                        "Full run",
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
                    {[base, row].map((r) => (
                      <tr key={String(r.guard)}>
                        <td>{r.guard ? "TwinTape" : "Baseline"}</td>
                        {[
                          r.TotalOrders,
                          r.fills.length,
                          r.TotalCommissions,
                          r.MaxDrawdown,
                          r.EndingBalance,
                          r.ReturnPercent,
                        ].map((v, i) => (
                          <td key={i}>{fmt(v)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
            <Comparison key={index} index={index} />
          </>
        )}
        <section className="my-4">
          <h2>Reproduction center</h2>
          <p className="my-3">
            Static Bytex outputs from synthetic candles and a separate
            historical study. Buy 0.01 BTC on a 50 bp impulse. Require matching
            closes within 20 bp and a matching reference impulse. Exit on red
            SIM candles, a 1% close loss from average fill, a five-minute limit or a primary gap.
            Fees are 10 bp per fill. Correlated faults can pass. The historical
            guard lost 24.9608 USDT versus 23.0564 for baseline. No
            profitability claim.
          </p>
          <a download href="./evidence/README.md">
            Methodology
          </a>
          　
          <a download href="./evidence/runs.json">
            Replay data
          </a>
          　
          <a download href="./evidence/study.json">
            Control study
          </a>
          　
          <a download href="./evidence/comparison.csv">
            CSV
          </a>
          　
          <a download href="./evidence/result.json">
            CLI report
          </a>
          　
          <a download href="./evidence/source.zip">
            Source & tests
          </a>
          　
          <a href="https://github.com/BYTEX-TRADE/bytex/tree/0cc833dadc17d5e616a2109f1c7f184541184ab8">
            Engine pin
          </a>
          <pre className="overflow-auto mt-4">
            bash examples/community/bobbyxor-twintape/reproduce.sh --history
          </pre>
        </section>
        <small>0xBobby　/　Fault-Tolerant Algorithmic Trading</small>
      </div>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
