import { useState, useEffect, useRef, useCallback } from "react";
import * as ec from "echarts/core";
import { LineChart, BarChart, CandlestickChart } from "echarts/charts";
import {
  GridComponent,
  TooltipComponent,
  MarkLineComponent,
  MarkPointComponent,
} from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  RotateCcw,
  ShieldCheck,
  ShieldAlert,
  Activity,
  ArrowRight,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import {
  action,
  pairs,
  bases,
  labels,
  descriptions,
  experiments,
  histories,
  net,
  time,
  price,
  reasons,
  median,
  type Row,
  type Study,
  type Decision,
} from "./data";
import { Comparison } from "./Study";
ec.use([
  LineChart,
  CandlestickChart,
  BarChart,
  GridComponent,
  TooltipComponent,
  MarkPointComponent,
  MarkLineComponent,
  CanvasRenderer,
]);
const mint = "#5be4bb",
  cyan = "#86ccff",
  amber = "#ffc070",
  dim = "#9caec2";
function spread(d: Decision) {
  return d.Reference == null
    ? null
    : (Math.abs(d.Close - d.Reference) / d.Reference) * 10000;
}
function Chart({
  ds,
  focus,
  onPick,
  rows,
  mode,
}: {
  ds: Decision[];
  focus: number;
  onPick: (n: number) => void;
  rows?: Row[];
  mode: string;
}) {
  const el = useRef<HTMLDivElement>(null);
  const pick = useRef(onPick);
  pick.current = (n) => {
    if (Number.isInteger(n) && n >= 0 && n < ds.length) onPick(n);
  };
  const chart = useRef<ec.ECharts | null>(null);
  useEffect(() => {
    const c = ec.init(el.current!);
    chart.current = c;
    const obs = new ResizeObserver(() => c.resize());
    obs.observe(el.current!);
    c.getZr().on("click", (e) => {
      const p = [e.offsetX, e.offsetY];
      if (c.containPixel({ gridIndex: 0 }, p))
        pick.current(
          Math.round(c.convertFromPixel({ xAxisIndex: 0 }, p[0]) as number),
        );
    });
    return () => {
      obs.disconnect();
      c.dispose();
      chart.current = null;
    };
  }, []);
  useEffect(() => {
    const c = chart.current!;
    const history = !rows;
    const ts = ds.map((d, i) => (history ? "#" + (i + 1) : time(d.Second)));
    const visible = history ? ds : ds.slice(0, focus + 1);
    const line = (
      name: string,
      color: string,
      data: (number | null)[],
      dash = false,
    ) => ({
      name,
      data,
      type: "line",
      symbol: "circle",
      symbolSize: 7,
      color,
      lineStyle: { width: 2.5, type: dash ? "dashed" : "solid" },
    });
    const bar = mode === "Spread";
    const lines = bar
      ? [
          {
            type: "bar",
            name: "Divergence (bp)",
            barMaxWidth: 30,
            data: visible.map((d) => ({
              value: spread(d),
              itemStyle: {
                color: (spread(d) ?? 0) > 20 ? amber : cyan,
                borderRadius: [3, 3, 0, 0],
              },
            })),
          },
        ]
      : mode === "Prices"
        ? [
            line(
              history ? "Binance" : "Observed",
              mint,
              visible.map((d) => d.Close),
            ),
            line(
              history ? "Bybit" : "Reference",
              cyan,
              visible.map((d) => d.Reference),
              true,
            ),
          ]
        : rows!.map((r, i) => {
            let peak = r.StartingBalance;
            return line(
              i ? "TwinTape" : "Baseline",
              i ? mint : cyan,
              visible.map((d) => {
                const equity =
                  r.equity.filter((e) => e.second <= d.Second + 1).at(-1)
                    ?.Equity ?? peak;
                peak = Math.max(peak, equity);
                return mode === "Drawdown" ? peak - equity : equity;
              }),
              !i,
            );
          });
    const first = visible[focus];
    const color = first.Action === "block" ? amber : mint;
    const track = {
      silent: true,
      symbol: "none",
      label: { show: false },
      lineStyle: { color, type: "dashed" },
      data: [
        { xAxis: focus },
        ...(bar
          ? [
              {
                yAxis: 20,
                lineStyle: { color: amber },
                label: {
                  show: true,
                  formatter: "20 bp",
                  position: "insideEndTop",
                  color: amber,
                },
              },
            ]
          : []),
      ],
    };
    const tag =
      mode === "Prices"
        ? {
            symbol: "circle",
            symbolSize: 11,
            label: { show: false },
            data: visible.flatMap((d, i) =>
              d.Action === "block" || i === focus
                ? [
                    {
                      coord: [i, d.Close],
                      itemStyle: {
                        color: d.Action === "block" ? amber : mint,
                        borderWidth: 2,
                        borderColor: "#101b25",
                      },
                    },
                  ]
                : [],
            ),
          }
        : undefined;
    const series: unknown[] = lines.map((s, i) =>
      i ? s : { ...s, markLine: track, markPoint: tag },
    );
    if (rows && mode === "Prices")
      series.unshift({
        name: "Execution",
        type: "candlestick",
        barMaxWidth: 23,
        itemStyle: {
          color: "#214537",
          borderColor: "#488972",
          color0: "#263b50",
          borderColor0: "#64829e",
        },
        data: visible.map((d) => {
          const b = rows[1].input.find(
            (b) => b.venue === "SIM" && b.end === d.Second,
          )!;
          return [
            b.open,
            b.close,
            Math.min(b.open, b.close),
            Math.max(b.open, b.close),
          ];
        }),
      });
    c.setOption(
      {
        animation: !matchMedia("(prefers-reduced-motion: reduce)").matches,
        animationDuration: 240,
        animationDurationUpdate: 210,
        grid: { top: 24, bottom: 32, left: 62, right: 16 },
        textStyle: { fontFamily: "IBM Plex Mono, monospace" },
        tooltip: {
          trigger: "axis",
          confine: true,
          backgroundColor: "#0b1620",
          borderColor: "#354453",
          textStyle: { color: "#e6f2ff", fontSize: 12 },
          valueFormatter: (v: number) => price(v),
        },
        xAxis: {
          type: "category",
          data: ts,
          axisLine: { lineStyle: { color: "#364454" } },
          axisTick: { show: false },
          axisLabel: { color: dim, fontSize: 11, hideOverlap: true },
        },
        yAxis: {
          type: "value",
          scale: !bar && mode !== "Drawdown",
          splitNumber: 5,
          axisLabel: {
            color: dim,
            fontSize: 10,
            formatter: (v: number) => price(v),
          },
          splitLine: { lineStyle: { color: "#23313f", type: "dashed" } },
        },
        series,
      },
      true,
    );
  }, [ds, focus, mode, rows?.[1]]);
  return (
    <div
      className="chart"
      role="img"
      ref={el}
      aria-label={
        mode +
        " by " +
        (rows ? "minute" : "candidate") +
        ". Exact values in the selection and table below."
      }
    />
  );
}
function Transport({
  index,
  count,
  choose,
  stamp,
}: {
  index: number;
  count: number;
  choose: (i: number) => void;
  stamp: string;
}) {
  const [playing, play] = useState(false);
  const toggle = useCallback(() => {
    if (index === count - 1) choose(0);
    play((v) => !v);
  }, [index, count, choose]);
  useEffect(() => {
    if (!playing) return;
    if (index >= count - 1) {
      play(false);
      return;
    }
    const t = setTimeout(() => choose(index + 1), 1600);
    return () => clearTimeout(t);
  }, [playing, index, count, choose]);
  useEffect(() => {
    const keys = (e: KeyboardEvent) => {
      if (
        (e.target as HTMLElement).closest("input,select,button,summary,a") ||
        e.metaKey ||
        e.altKey ||
        e.ctrlKey
      )
        return;
      if (e.key === " ") {
        e.preventDefault();
        toggle();
      }
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        play(false);
        choose(
          Math.max(
            0,
            Math.min(count - 1, index + (e.key === "ArrowRight" ? 1 : -1)),
          ),
        );
      }
    };
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, [index, count, choose, toggle]);
  return (
    <div className="transport">
      <button
        disabled={!index}
        aria-label="Previous event"
        onClick={() => {
          play(false);
          choose(index - 1);
        }}
      >
        <ChevronLeft />
      </button>
      <button
        className="play"
        aria-label={playing ? "Pause" : index === count - 1 ? "Replay" : "Play"}
        onClick={toggle}
      >
        {playing ? <Pause /> : index === count - 1 ? <RotateCcw /> : <Play />}
      </button>
      <button
        disabled={index === count - 1}
        aria-label="Next event"
        onClick={() => {
          play(false);
          choose(index + 1);
        }}
      >
        <ChevronRight />
      </button>
      <input
        type="range"
        min={0}
        max={count - 1}
        value={index}
        aria-label="Replay position"
        aria-valuetext={stamp}
        onChange={(e) => {
          play(false);
          choose(+e.target.value);
        }}
      />
      <code>{stamp}</code>
    </div>
  );
}
function Lab({ start }: { start: number }) {
  const [id, setId] = useState(start);
  const [step, setStep] = useState(2);
  const [mode, setMode] = useState("Prices");
  const r = pairs[id],
    b = bases[id],
    d = r.Decisions[step],
    plain = b.Decisions[step];
  const block = d.Action === "block";
  const exec = r.input.find((x) => x.venue === "SIM" && x.end === d.Second)!;
  const ref = r.input.find(
    (x) =>
      x.venue === "REF" && x.end === d.Second && x.arrivalMs <= exec.arrivalMs,
  );
  const recovered =
    d.Action === "enter" &&
    step > 0 &&
    r.Decisions[step - 1].Reference === null;
  const title = block
    ? "Entry blocked"
    : d.Action === "exit"
      ? "Protective exit"
      : recovered
        ? "Confirmation restored"
        : d.Action === "enter"
          ? "Entry confirmed"
          : "No entry signal";
  return (
    <>
      <div className="pagehead">
        <div>
          <small>01　/　Synthetic replay</small>
          <h1>Fault Laboratory</h1>
        </div>
        <label className="selector">
          <Flask />
          <select
            aria-label="Scenario"
            value={id}
            onChange={(e) => {
              setId(+e.target.value);
              setStep(2);
              setMode("Prices");
              history.replaceState(
                null,
                "",
                "#lab/" + pairs[+e.target.value].scenario,
              );
            }}
          >
            {labels.map((s, i) => (
              <option key={s} value={i}>
                {String(i + 1).padStart(2, "0")}　{s}
              </option>
            ))}
          </select>
          <ChevronDown />
        </label>
      </div>
      <p className="lead">{descriptions[r.scenario]}</p>
      <div className="desk">
        <section className="panel plot">
          <div className="plothead">
            <h2>
              BTC / USDT <small>1m</small>
            </h2>
            <Modes
              values={["Prices", "Equity", "Drawdown"]}
              mode={mode}
              change={setMode}
            />
          </div>
          <div className="legend">
            {mode === "Prices" ? (
              <>
                <span>Observed {price(d.Close)}</span>
                <span>REF {price(d.Reference)}</span>
                <span>Execution {price(exec.close)}</span>
              </>
            ) : (
              <>
                <span>TwinTape</span>
                <span>Baseline</span>
                {mode} · USDT
              </>
            )}
          </div>
          <Chart
            rows={[b, r]}
            ds={r.Decisions}
            focus={step}
            onPick={setStep}
            mode={mode}
          />
          <Transport
            key={id}
            index={step}
            count={6}
            choose={setStep}
            stamp={time(d.Second) + " UTC"}
          />
        </section>
        <aside className="panel risk">
          <div className="verdict" aria-live="polite" key={id + "-" + step}>
            <small>Decision · {time(d.Second)} UTC</small>
            <h2 className={block ? "warning" : "positive"}>
              {block ? <ShieldAlert /> : <ShieldCheck />}
              {title}
            </h2>
            <p>
              {d.Action === "exit"
                ? "A red primary candle closes the position, regardless of reference health."
                : reasons[d.Health]}
            </p>
          </div>
          <div className="vs">
            <div>
              Baseline<b>{action(plain.Action)}</b>
            </div>
            <div>
              TwinTape
              <b className={block ? "warning" : "positive"}>
                {action(d.Action)}
              </b>
            </div>
          </div>
          <dl>
            {Object.entries({
              "Feed check": d.Health,
              "Close spread": ref ? price(spread(d)) + " bp" : "Unavailable",
              "Since REF arrival": ref
                ? exec.arrivalMs - ref.arrivalMs + " ms"
                : "Unavailable",
              "Primary repeats · run": r.DuplicatePrimaries,
            }).map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>
      <section className="panel timeline">
        <div className="sectiontop">
          <h2>Event timeline</h2>
          <small>Full run · UTC</small>
        </div>
        <div className="events">
          {r.Decisions.map((x, i) => (
            <button
              key={i}
              aria-pressed={step === i}
              onClick={() => setStep(i)}
            >
              <code>{time(x.Second)}</code>
              <strong
                className={
                  x.Action === "block"
                    ? "warning"
                    : x.Action === "wait"
                      ? ""
                      : "positive"
                }
              >
                {action(x.Action)}
              </strong>
              <span>{x.Health}</span>
            </button>
          ))}
        </div>
        <details>
          <summary>View data table · USDT</summary>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  {[
                    "Time",
                    "Observed",
                    "Reference",
                    "Execution",
                    "Baseline equity",
                    "TwinTape equity",
                  ].map((k) => (
                    <th key={k}>{k}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {r.Decisions.map((x) => (
                  <tr key={x.Second}>
                    <td>{time(x.Second)}</td>
                    <td>{price(x.Close)}</td>
                    <td>{price(x.Reference)}</td>
                    <td>
                      {price(
                        r.input.find(
                          (y) => y.venue === "SIM" && y.end === x.Second,
                        )!.close,
                      )}
                    </td>
                    {[b, r].map((u) => (
                      <td key={String(u.guard)}>
                        {net(
                          u.equity
                            .filter((z) => z.second <= x.Second + 1)
                            .at(-1)!.Equity,
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </section>
      <Comparison key={id} study={experiments[id]} />
    </>
  );
}
function Flask() {
  return <Activity aria-hidden />;
}
function Modes({
  values,
  mode,
  change,
}: {
  values: string[];
  mode: string;
  change: (s: string) => void;
}) {
  return (
    <div className="tabs">
      {values.map((s) => (
        <button key={s} onClick={() => change(s)} aria-pressed={mode === s}>
          {s}
        </button>
      ))}
    </div>
  );
}
function Historical() {
  const [source, src] = useState("Exchange spot");
  const [step, seek] = useState(0);
  const [mode, setMode] = useState("Spread");
  const [seed, choose] = useState(0);
  const s = histories[source === "Exchange spot" ? 0 : 1],
    ds = s.candidates,
    d = ds[step];
  const [base, guard, ...controls] = s.runs;
  return (
    <>
      <div className="pagehead">
        <div>
          <small>02　/　BTCUSDT · 01–07 Mar 2024</small>
          <h1>Historical Replay</h1>
        </div>
        <Modes
          values={["Exchange spot", "Research archive"]}
          mode={source}
          change={(v) => {
            src(v);
            seek(0);
            choose(0);
          }}
        />
      </div>
      <p className="lead">
        {s.scenario === "spot"
          ? "Binance spot and Bybit spot."
          : "FIIT STU archive with futures connectors and uncertain product attribution."}{" "}
        {price(s.count)} paired minutes per study. Same primary prices,
        different reference tapes. Cash simulation with modeled arrivals.
      </p>
      <div className="desk">
        <section className="panel plot">
          <div className="plothead">
            <h2>Signal comparison</h2>
            <Modes values={["Spread", "Prices"]} mode={mode} change={setMode} />
          </div>
          <div className="legend">
            {mode === "Prices" ? (
              <>
                <span>Binance · USDT</span>
                <span>Bybit · USDT</span>
              </>
            ) : (
              <>
                Absolute spread · bp <b className="warning">20 bp limit</b>
              </>
            )}
            <span>By candidate</span>
          </div>
          <Chart ds={ds} mode={mode} focus={step} onPick={seek} />
          <Transport
            key={source}
            index={step}
            count={ds.length}
            choose={seek}
            stamp={"#" + (step + 1) + " / " + ds.length}
          />
        </section>
        <aside className="panel risk">
          <div className="verdict" aria-live="polite" key={step}>
            <small>{time(d.Second, true)} UTC</small>
            <h2 className={d.Action === "block" ? "warning" : "positive"}>
              {d.Action === "block" ? <ShieldAlert /> : <ShieldCheck />}
              {action(d.Action)}
            </h2>
            <p>
              {d.Action === "wait"
                ? "A position was already open."
                : reasons[d.Health]}
            </p>
          </div>
          <dl>
            {Object.entries({
              "Binance · USDT": price(d.Close),
              "Bybit · USDT": price(d.Reference),
              Divergence: price(spread(d)) + " bp",
              Baseline: action(base.actions[step]),
              TwinTape: action(guard.actions[step]),
              ["Control " + controls[seed].seed]: action(
                controls[seed].actions[step],
              ),
            }).map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>
      <section className="panel candidates">
        <h2>{ds.length} candidate observations</h2>
        <div className="numbers">
          {ds.map((x, i) => (
            <button
              key={i}
              aria-label={"Candidate " + (i + 1) + " " + action(x.Action)}
              aria-pressed={step === i}
              className={x.Action === "block" ? "warning" : ""}
              onClick={() => seek(i)}
            >
              {i + 1}
              {x.Action === "block" ? " ×" : ""}
            </button>
          ))}
        </div>
        <p>
          × marks a veto. No exchange fault is inferred. The axis follows signal
          order, with unequal time intervals.
        </p>
      </section>
      <Comparison study={s} seed={seed} choose={choose} />
      <div className="panel note">
        <h2>Compare both sources</h2>
        <p>
          {histories.map((h, i) => (
            <span key={i}>
              {i ? "Archive" : "Exchange spot"} · Baseline{" "}
              {net(h.runs[0].EndingBalance - 10000)}, TwinTape{" "}
              {net(h.runs[1].EndingBalance - 10000)}, median control{" "}
              {net(median(h) - 10000)} USDT.
              <br />
            </span>
          ))}
          The archive guard lost more than baseline. One overlapping week cannot
          establish a trading edge.
        </p>
      </div>
    </>
  );
}
export default function Terminal({
  history,
  scenario,
}: {
  history: boolean;
  scenario?: string;
}) {
  const start = pairs.findIndex((p) => p.scenario === scenario);
  return (
    <div className="wrap page">
      {history ? <Historical /> : <Lab start={start < 0 ? 1 : start} />}
      <a className="more" href="#reproduce">
        Inspect methods and evidence <ArrowRight />
      </a>
    </div>
  );
}
