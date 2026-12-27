# TwinTape · 0xBobby review packet

## Upstream pull request draft

**Community strategy · TwinTape confirms BTC impulses across two tapes and tests feed failure**

### What and why

A corrupted candle can trigger a valid order. TwinTape asks whether an independent observation can block that order while still allowing an exit during loss of confirmation. The C# strategy pairs completed BTCUSDT minute candles by event time, enforces arrival and spread limits and trades only the primary cash simulator. The experiment changes the observed price without changing the execution bar. The two reference arrangements use scripted faults and archived Binance/Bybit prices with simulated arrival times.

All native changes are confined to examples/community/bobbyxor-twintape. No core changes or new .NET packages. The separate dashboard is optional.

### Evidence and limitations

- Six-minute CLI recovery case, four fills, 2.01 USDT fees, 9,987.99 USDT final account value and 12.01 USDT maximum drawdown. Starting cash is 10,000 USDT across both venues.
- Across 14 synthetic fixtures the guard blocked 15 of 42 impulse candidates. Two vetoes were legitimate differences. The basis veto cost 2.986 USDT.
- March 1–7, 2024 UTC. The guard vetoed 5 of 19 candidates, reduced drawdown and lost 1.90437390 USDT more than baseline. Nine of 16 activity-matched controls did better. No historical fault labels or evidence of profitability.
- FIIT STU archived prices, modeled arrival times, futures-source data mapped to cash simulation. Source, citation, SHA-256 and normalization are in the README. No live trading.

### Reproduction

Use upstream 0cc833dadc17d5e616a2109f1c7f184541184ab8 with the native folder from d4e24208b3ba8408642d856fd754e2a19e02b770. Run from the repository root.

```bash
bash examples/community/bobbyxor-twintape/reproduce.sh --history
```

The default run without --history requires no historical download. The extended run exercises 29 xUnit cases, CLI loading, repeated synthetic comparisons and 270 retained study ledgers. Timing, arrival ties, revisions, primary gaps, one-percent close loss, maximum holding time and independent exits have targeted tests.

**AI disclosure** — OpenAI Codex assisted with architecture, code, test design, research, running experiments, documentation and presentation. Before posting, describe the human review and reproduction you actually completed. Confirm the current contest disclosure terms and your right to submit.

## DoraHacks draft

**TwinTape — Fault-Tolerant Algorithmic Trading**

What happens when the trading signal is wrong but the exchange still works? TwinTape checks a BTC impulse against a second venue before entering, while exits can proceed without that venue. Its native Bytex replay compares the original signal, a confirmation gate and randomized filters matched on activity. A false spike changes only the strategy’s observation. The underlying execution price stays clean.

The gate blocked a fabricated entry and allowed an exit during a reference outage. It also missed a profitable trade when two legitimate prices differed. On one week of historical Binance and Bybit prices the guard reduced drawdown but lost more money than baseline. That trade-off is the result. The project includes a compiled C# plugin, reproducible fault fixtures, independent accounting checks and a static research dashboard.

Include the AI disclosure above, upstream PR URL and video. Add a hosted URL only after verifying it.

## Narration and recording guide

The supplied 55-second MP4 is silent with captions. For a new recording run the dashboard production server, install Python Playwright with system Chromium and FFmpeg, then run `python3 record.py` from dashboard in a directory without an existing TwinTape-final.mp4. Alternatively record these screens at 1440×900 and narrate in your own words.

| Time | Show | Narration |
|---|---|---|
| 00 | Overview | Can a second market feed catch a faulty signal? |
| 05 | Spike, minute 3 | Our strategy sees 51,000. The clean execution bar closes at 50,050. |
| 10 | Recovery, minute 2 | The reference disappears. Both accounts can still exit. |
| 15 | Minute 3 | Only the baseline buys without confirmation. |
| 20 | Minute 5 | Agreement returns. TwinTape can enter again. |
| 25 | Basis, minute 3 | A genuine venue premium can also trigger the veto. |
| 30 | Comparison | That missed trade costs almost three USDT. |
| 35 | History | We replayed one week of Binance and Bybit prices. |
| 40 | Matched controls | The guard underperformed baseline and nine of sixteen matched controls. |
| 45 | Candidate log | Arrival times are simulated. We cannot label these disagreements as faults. |
| 50 | Reproduction | Download the pinned inputs guide, source and tests to check every fill. |

## Personal review and submission checklist

- [ ] Explain the difference between close time and delivery time. At a tie, only a reference delivered first qualifies. Confirm that a close-based stop cannot protect against a total primary outage.
- [ ] Reproduce the experiment yourself. Explain why matching activity uses full-window counts and why passing fault tests does not establish an investment edge.
- [ ] Recheck the [organizer rules](https://github.com/BYTEX-TRADE/bytex/blob/main/.github/hackathon/README.md), [DoraHacks terms](https://dorahacks.io/hackathon/bytex-trading-engine/detail), registration, Discord membership, AI disclosure and personal authorship. Confirm January 6, 2027 at 23:59 UTC.
- [ ] Compare upstream main with the engine pin and inspect new overlapping submissions. PR #1648 uses ETH confirmation for BTC. TwinTape tests same-asset faults with clean execution, reference-independent exits and matched controls.
- [ ] Review both diffs and authorize publication to bobbyxor/bytex. Push branches separately without force. Only feat/twintape should target BYTEX-TRADE/bytex main.
- [ ] Verify AWS eligibility, pricing and no out-of-pocket exposure before hosting. Use dashboard/README.md. Keep the native submission independent of deployment.
- [ ] Personally review and open the PR, link it through DoraHacks and verify receipt. Check reviewer comments regularly through the deadline. Organizers can close the reviewed PR without merging.

## Validation record

At native commit c99c961 the Release solution build completed with zero warnings and errors. The eight upstream test projects passed 7,912 tests with zero failures and 24 optional integration skips. The original environment baseline was 7,910 passes and 24 skips. The two new passes are configuration discovery cases for backtest.json and result.json. The initial 23 TwinTape tests ran separately. The audit expanded coverage to 29 passing tests and repeated the 14 upstream example checks and the extended reproduction. A clean archive extraction reproduced runs.json, comparison.csv and study.json. The production browser checks passed at both widths. Hosting, personal eligibility, GitHub publication and submission are pending.
