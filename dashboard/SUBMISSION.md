# TwinTape · 0xBobby review packet

## Upstream pull request draft

**Community strategy · TwinTape confirms BTC impulses across two tapes and tests feed failure**

### What and why

A corrupted candle can trigger a valid order. TwinTape asks whether an independent observation can block that order while still allowing an exit during loss of confirmation. The C# strategy pairs completed BTCUSDT minute candles by event time, enforces arrival and spread limits and trades only the primary cash simulator. The experiment changes the observed price without changing the execution bar. We use scripted faults, direct spot klines and a separate historical archive. Arrival times are modeled.

All native changes are confined to examples/community/bobbyxor-twintape. No core changes or new .NET packages. The separate dashboard is optional.

### Evidence and limitations

- Six-minute CLI recovery case, four fills, 2.01 USDT fees, 9,987.99 USDT final account value and 12.01 USDT maximum drawdown. Starting cash is 10,000 USDT across both venues.
- Across 14 synthetic fixtures the guard blocked 15 of 42 impulse candidates. Two vetoes were legitimate differences. The basis veto cost 2.986 USDT.
- Research archive, March 1–7, 2024 UTC. The guard vetoed 5 of 19 candidates, reduced drawdown and lost 1.90437390 USDT more than baseline. Nine of 16 activity-matched controls did better. No historical fault labels or evidence of profitability.
- Direct Binance and Bybit spot klines over the same week. One veto reduced the loss from 23.0564 to 18.8340 USDT. Median matched loss was 20.8741. The primary series matches the archive, so these results are dependent.
- FIIT STU archived prices, modeled arrival times, futures-source data mapped to cash simulation. Source, citation, SHA-256 and normalization are in the README. No live trading.

### Reproduction

Use upstream 0cc833dadc17d5e616a2109f1c7f184541184ab8 with the native folder from aa8dc7c1a8946048b427c3189de7a44df54fa70f. Run from the repository root.

```bash
bash examples/community/bobbyxor-twintape/reproduce.sh --all
```

The default run without --all requires no historical download. The extended run exercises 29 xUnit cases, CLI loading, repeated synthetic comparisons and 288 retained study ledgers. Timing, arrival ties, revisions, primary gaps, one-percent close loss, maximum holding time and independent exits have targeted tests.

**AI disclosure** — OpenAI Codex assisted with architecture, code, test design, research, running experiments, documentation and presentation. Before posting, describe the human review and reproduction you actually completed. Confirm the current contest disclosure terms and your right to submit.

## DoraHacks draft

**TwinTape — Fault-Tolerant Algorithmic Trading**

What happens when the trading signal is wrong but the exchange still works? TwinTape checks a BTC impulse against a second venue before entering, while exits can proceed without that venue. Its native Bytex replay compares the original signal, a confirmation gate and randomized filters matched on activity. A false spike changes only the strategy’s observation. The underlying execution price stays clean.

The gate blocked a fabricated entry and allowed an exit during a reference outage. It also missed a profitable trade when two legitimate prices differed. On one week of Binance and Bybit prices the guard reduced drawdown in both studies. It lost less than baseline on direct spot feeds and more using the archive reference. The same primary prices underlie both studies. Neither shows a profit. The project includes C# plugin source, reproducible fault fixtures, independent accounting checks and a static research dashboard.

Include the AI disclosure above, upstream PR URL and video. Add a hosted URL only after verifying it.

## Personal review and submission checklist

- [ ] Explain the difference between close time and delivery time. At a tie, only a reference delivered first qualifies. Confirm that a close-based stop cannot protect against a total primary outage.
- [ ] Reproduce the experiment yourself. Explain why matching activity uses full-window counts and why passing fault tests does not establish an investment edge.
- [ ] Recheck the [organizer rules](https://github.com/BYTEX-TRADE/bytex/blob/main/.github/hackathon/README.md), [DoraHacks terms](https://dorahacks.io/hackathon/bytex-trading-engine/detail), registration, Discord membership, AI disclosure and personal authorship. Confirm January 6, 2027 at 23:59 UTC.
- [ ] Compare upstream main with the engine pin and inspect new overlapping submissions. PR #1648 uses ETH confirmation for BTC. TwinTape tests same-asset faults with clean execution, reference-independent exits and matched controls.
- [ ] Review both diffs and authorize publication to bobbyxor/bytex. Push branches separately without force. Only feat/twintape should target BYTEX-TRADE/bytex main.
- [ ] Verify AWS eligibility, pricing and no out-of-pocket exposure before hosting. Use dashboard/README.md. Keep the native submission independent of deployment.
- [ ] Personally review and open the PR, link it through DoraHacks and verify receipt. Check reviewer comments regularly through the deadline. Organizers can close the reviewed PR without merging.

## Release validation

The pinned upstream Release build with the contribution produced zero warnings and errors. Eight solution projects passed 7,912 tests with 24 skipped and zero failures. The initial upstream-only environment had 7,910 passes. Two additional configuration discovery cases account for the difference. The 29 TwinTape tests ran separately. Both direct spot and archive runs matched their stored SHA-256 pins. Registration and Discord membership are user-confirmed. Publication, deployment, recording and submission remain pending.
