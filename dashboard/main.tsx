import { lazy, Suspense, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  Copy,
  Download,
  FileCode2,
  Layers,
  ShieldCheck,
  SquareTerminal,
  Database,
  ExternalLink,
  ChevronRight,
  History,
  FlaskConical,
} from "lucide-react";
import "@fontsource-variable/geist/wght.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "./style.css";
import { Signal } from "./Signal";
import { pairs, experiments, histories, net, price } from "./data";
import hashes from "./hashes";
const Terminal = lazy(() => import("./Terminal"));
const nav = [
  ["overview", "Overview"],
  ["lab", "Fault Lab"],
  ["history", "Historical Replay"],
  ["reproduce", "Reproduce"],
];
const version = "0cc833dadc17d5e616a2109f1c7f184541184ab8";
const repo = "https://github.com/BYTEX-TRADE/bytex";
export function Brand() {
  return (
    <a href="#overview" className="brand">
      <img width="43" height="40" src="./mark.svg" alt="" />
      TwinTape
    </a>
  );
}
function Home() {
  const ds = pairs.flatMap((r) => r.Decisions);
  const blocks = ds.filter((d) => d.Action === "block").length;
  return (
    <>
      <div className="splash">
        <div className="wrap intro">
          <div className="pitch">
            <div className="eyebrow">
              <span className="stripe" /> Market Integrity Research Platform
            </div>
            <h1>
              Trust the signal,
              <br />
              <em>not just the price.</em>
            </h1>
            <p>
              TwinTape checks one market feed against another before a trade.
              Explore what happens when prices diverge, data goes missing, or a
              venue goes quiet.
            </p>
            <div className="actions">
              <a className="primary" href="#lab">
                <FlaskConical />
                Start fault replay
                <ArrowRight />
              </a>
              <a className="secondary" href="#reproduce">
                <BookOpen />
                Read methodology
              </a>
            </div>
          </div>
          <Signal />
        </div>
      </div>
      <section aria-label="Synthetic results" className="strip">
        <div className="wrap">
          {[
            [Layers, pairs.length, "Synthetic scenarios"],
            [
              Activity,
              ds.filter((d) => d.Candidate).length,
              "Candidate signals",
            ],
            [ShieldCheck, blocks, "Blocked entries"],
            [History, histories.length, "Historical studies"],
          ].map(([I, v, label]) => {
            const Icon = I as typeof Layers;
            return (
              <div key={String(label)}>
                <Icon />
                <b>{String(v).padStart(2, "0")}</b>
                <span>{String(label)}</span>
              </div>
            );
          })}
        </div>
      </section>
      <section className="wrap tour">
        <div className="sectiontop">
          <div>
            <small>01　/　Fault Lab</small>
            <h2>When feeds disagree</h2>
          </div>
          <a href="#lab">
            Explore all scenarios <ArrowRight />
          </a>
        </div>
        <div className="features">
          {[1, 8, 11].map((i, j) => {
            const row = pairs[i];
            const points = (key: "Close" | "Reference") =>
              row.Decisions.map((d, t) =>
                d[key] === null
                  ? ""
                  : (!t || row.Decisions[t - 1][key] === null ? "M" : "L") +
                    (12 + t * 63) +
                    " " +
                    (79 - (d[key]! - 50000) * 0.065),
              ).join(" ");
            return (
              <a key={i} href={"#lab/" + row.scenario}>
                <div className="flex items-center justify-between">
                  <small>Scenario {String(i + 1).padStart(2, "0")}</small>
                  <ArrowUpRight />
                </div>
                <svg viewBox="0 0 340 106" className="spark" aria-hidden="true">
                  <path
                    d="M0 80h340M0 49h340M0 18h340"
                    stroke="var(--line)"
                    strokeDasharray="3 5"
                  />
                  <path
                    d={points("Close")}
                    stroke="var(--mint)"
                    fill="none"
                    strokeWidth="2"
                  />
                  <path
                    d={points("Reference")}
                    stroke="var(--cyan)"
                    strokeDasharray="4 3"
                    strokeWidth="2"
                    fill="none"
                  />
                  <path
                    d="M138 7v86"
                    stroke="var(--gold)"
                    strokeDasharray="3 4"
                  />
                  <circle
                    cx="138"
                    cy={79 - (row.Decisions[2].Close - 50000) * 0.065}
                    r="4"
                    fill="var(--gold)"
                  />
                </svg>
                <h3>
                  {["Artificial spike", "Feed recovery", "Venue premium"][j]}
                </h3>
                <p>
                  {
                    [
                      "Separate a corrupted signal from the clean execution price.",
                      "Follow an open position through a reference outage.",
                      "See how confirmation can reject a profitable trade.",
                    ][j]
                  }
                </p>
              </a>
            );
          })}
        </div>
      </section>
      <section className="wrap field">
        <div>
          <small>02　/　Historical replay</small>
          <h2>One week, two outcomes</h2>
          <p>
            The guard reduced losses on exchange spot prices and increased them
            in the research archive. Both studies share the same primary
            candles.
          </p>
          <a href="#history">
            Inspect historical evidence <ArrowRight />
          </a>
        </div>
        <div className="panel figures">
          <small>BTCUSDT · Net P&amp;L / USDT</small>
          <table>
            <thead>
              <tr>
                <th>Source</th>
                <th>Baseline</th>
                <th>TwinTape</th>
              </tr>
            </thead>
            <tbody>
              {histories.map((s, i) => (
                <tr key={i}>
                  <td>{i ? "Archive" : "Spot"}</td>
                  {s.runs.slice(0, 2).map((r) => (
                    <td className="loss" key={r.seed}>
                      {net(r.EndingBalance - 10000)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
function Reproduce() {
  const [copied, set] = useState(false),
    [problem, error] = useState(false);
  const cmd = "bash examples/community/bobbyxor-twintape/reproduce.sh --all";
  async function copy() {
    try {
      await navigator.clipboard.writeText(cmd);
      set(true);
      setTimeout(() => set(false), 2000);
    } catch {
      error(true);
    }
  }
  return (
    <div className="wrap page docs">
      <small>03　/　Research protocol</small>
      <h1>Reproduce the study</h1>
      <p className="lead">
        All charts come from precomputed Bytex runs. The browser replays saved
        decisions and never submits orders.
      </p>
      <div className="split">
        <div>
          <section className="panel">
            <h2>
              <SquareTerminal />
              Run the experiments
            </h2>
            <ol>
              <li>
                Check out{" "}
                <a href={repo + "/tree/" + version}>
                  Bytex 1.0.1 <ExternalLink />
                </a>{" "}
                at <code>{version}</code>.
              </li>
              <li>
                Extract the native source ZIP at the repository root. Use Linux,
                .NET SDK 10.0.405, Python 3.12, Bash, gzip, curl and GNU
                coreutils.
              </li>
              <li>
                Run from that root. Allow network access for NuGet, GitHub and
                the public spot sources.
              </li>
            </ol>
            <div className="command">
              <code>{cmd}</code>
              <button aria-label="Copy reproduction command" onClick={copy}>
                {copied ? <Check /> : <Copy />}
              </button>
            </div>
            <span role="status">
              {copied
                ? "Copied"
                : problem
                  ? "Select the command above to copy manually."
                  : ""}
            </span>
            <p>
              Omit <code>--all</code> for synthetic only. Use{" "}
              <code>--history</code> for the archive or <code>--spot</code> for
              exchange data.
            </p>
          </section>
          <section className="panel">
            <h2>
              <ShieldCheck />
              Decision protocol
            </h2>
            <h3>01　Observe</h3>
            <p>
              One-minute BTCUSDT bars are stamped at close. Reference arrival is
              modeled at close and primary arrival one second later. Only
              matching completed candles received by the decision qualify.
              Arrival order breaks ties.
            </p>
            <h3>02　Confirm</h3>
            <p>
              A 50 bp rise from the primary open is a candidate. TwinTape
              requires the same reference impulse and no more than 20 bp of
              close divergence. The baseline uses the same primary rule without
              confirmation. The next clean pair can restore trading.
            </p>
            <h3>03　Manage risk</h3>
            <p>
              Buy 0.01 BTC when flat. Exit independently on a red primary bar, a
              1% close loss from average fill, a five-minute hold or a detected
              primary gap. A full primary outage can prevent exits. Correlated
              errors can pass both checks.
            </p>
            <h3>04　Compare</h3>
            <p>
              Each venue starts with 5,000 USDT. Only the primary trades. Market
              fills use the midpoint between close and high for buys, close and
              low for sells. Fees are 10 bp per fill. The model omits measured
              latency and order-book depth.
            </p>
          </section>
          <section className="panel">
            <h2>
              <Database />
              Data provenance
            </h2>
            <p>
              Both studies cover March 1–7, 2024 UTC with{" "}
              {price(histories[0].count)} paired minutes each. No historical
              veto is labeled a verified exchange fault.
            </p>
            <h3>Exchange spot</h3>
            <p>
              Daily{" "}
              <a href="https://github.com/binance/binance-public-data">
                Binance archives
              </a>{" "}
              and{" "}
              <a href="https://bybit-exchange.github.io/docs/v5/market/kline">
                Bybit spot klines
              </a>
              . The script checks venue metadata, archive digests, chronological
              coverage and normalized hashes.
            </p>
            <h3>Research archive</h3>
            <p>
              <a href="https://github.com/fiit-ba/ML-for-arbitrage-in-cryptoexchanges/tree/777978d4810a38afe4bc457aeece1486e5c93d10">
                FIIT STU replication dataset
              </a>
              , Okasová and Košťál, IEEE ICBC 2024. The source documents futures
              connectors. Exact product attribution is uncertain. Prices are
              mapped to a cash simulator.
            </p>
          </section>
        </div>
        <aside>
          <section className="panel">
            <h2>
              <FileCode2 />
              Evidence bundle
            </h2>
            {Object.entries(hashes).map(([name, digest]) => (
              <details key={name}>
                <summary>
                  <ChevronRight />
                  {name}
                </summary>
                <small>SHA-256</small>
                <code>{digest}</code>
                <a href={"./evidence/" + name} download>
                  <Download />
                  Download {name}
                </a>
              </details>
            ))}
          </section>
          <section className="panel">
            <h2>Verification</h2>
            <p>
              29 TwinTape tests passed separately from 7,912 upstream passes and 24 skips. Python independently reconciled{" "}
              {experiments.reduce((n, s) => n + s.runs.length, 0) +
                histories[0].runs.length}{" "}
              study ledgers. Spot and archive results are separate. See the
              validation record for exact counts and limitations.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
function App() {
  const [hash, change] = useState(location.hash);
  useEffect(() => {
    const handler = () => {
      change(location.hash);
      window.scrollTo(0, 0);
      document.getElementById("content")?.focus({ preventScroll: true });
    };
    addEventListener("hashchange", handler);
    return () => removeEventListener("hashchange", handler);
  }, []);
  const [page, scenario] = hash.slice(1).split("/");
  const active = nav.find((n) => n[0] === page) ?? nav[0];
  useEffect(() => {
    document.title = active[1] + " · TwinTape Market Integrity Research Platform";
  }, [active]);
  return (
    <>
      <a
        className="skip"
        href="#content"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("content")?.focus();
        }}
      >
        Skip to content
      </a>
      <header>
        <div className="wrap">
          <Brand />
          <nav aria-label="Main">
            {nav.map(([id, name]) => (
              <a
                key={id}
                aria-current={active[0] === id ? "page" : undefined}
                href={"#" + id}
              >
                {name}
              </a>
            ))}
          </nav>
          <a className="source" href="./evidence/source.zip" download>
            <Download />
            Source code
          </a>
        </div>
      </header>
      <main id="content" tabIndex={-1}>
        {active === nav[0] ? (
          <Home />
        ) : page === "reproduce" ? (
          <Reproduce />
        ) : (
          <Suspense
            fallback={<div className="wrap page">Loading evidence…</div>}
          >
            <Terminal
              key={hash}
              history={page === "history"}
              scenario={scenario}
            />
          </Suspense>
        )}
      </main>
      <footer>
        <div className="wrap">
          <Brand />
          <span>Fault-Tolerant Algorithmic Trading · 0xBobby</span>
          <a href="#reproduce">
            Bytex 1.0.1 <ArrowUpRight />
          </a>
        </div>
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
