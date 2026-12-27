# Review packet · 0xBobby

## Proposed upstream PR

**Community strategy · TwinTape, testing BTC spot entries under independent feed faults**

TwinTape checks an impulse against a second simulated BTC/USDT venue and reserves exits for the execution tape. A paired baseline isolates the confirmation decision. The synthetic spike changes only the strategy observation. Engine fills remain on the clean execution path. The legitimate premium case shows a cost of confirmation.

The change is confined to examples/community/bobbyxor-twintape. Run `bash examples/community/bobbyxor-twintape/reproduce.sh` from the repository root. Fourteen xUnit cases exercise both modes and reverse insertion. The CLI recovery result ends at 9,987.99 USDT with four fills and a 12.01 USDT drawdown. The short paths test decision behavior, with no historical or profitability claim.

AI disclosure — OpenAI Codex assisted with design, implementation, generated fixtures, testing and documentation. Add the author's own review and reproduction details after completing them.

## Proposed DoraHacks description

TwinTape investigates what happens when an algorithm trusts a bad candle. I compare the same one-minute BTC/USDT spot impulse with and without a second venue check in Bytex. In 14 deterministic synthetic scenarios, the guard blocked 15 of 42 candidate entries, including two legitimate differences. It let an existing position close during a reference outage. In one legitimate price gap, confirmation cost 2.986 USDT. The open-source replay includes a native plugin, exact data, independent ledger checks and a static visual lab. The next research question is how this trade-off changes with real dual-exchange timing.

Attach the upstream PR link, disclosure and reviewed demo. Confirm the organizer's current terms first.

## Silent walkthrough and suggested narration

Use the 40-second screen sequence or record the following steps in the static site. Each cue lasts five seconds.

- 00 · Open Spike. “TwinTape asks whether a second market feed can catch an unreliable trading signal.”
- 05 · Minute 3. “The strategy sees 51,000. Execution stays at 50,050. The guard blocks entry.”
- 10 · Recovery, minute 2. “The reference goes dark. The primary candle still closes the position.”
- 15 · Minute 3. “A fresh buy signal arrives without confirmation. Only the baseline buys.”
- 20 · Minute 5. “A matching reference returns. Both strategies can enter again.”
- 25 · Basis, minute 3. “A genuine price difference can also trip the guard.”
- 30 · Show the comparison. “Here it misses a profitable trade worth almost three USDT.”
- 35 · Recovery report. “These are synthetic Bytex replays. Download the evidence and reproduce every fill.”

## Before submission

- [ ] Read the native source and reproduce from a fresh checkout. Explain arrival versus close time, clean execution, exit independence and missed trades.
- [ ] Check upstream main and updated community guidance. Review new commits before integrating. Run broad regression checks on the submission revision.
- [ ] Verify Discord membership, DoraHacks registration, eligibility, AI disclosure, licensing and any newly overlapping contributions. Confirm January 6, 2027 at 23:59 UTC.
- [ ] Check GitHub attribution, source rights and both branch diffs. Publish the reviewed branches separately. Only feat/twintape targets BYTEX-TRADE/bytex main.
- [ ] Verify the AWS plan, allowances and pricing before enabling any hosting. Use only approved no-cost static Amplify hosting. Test HTTPS and evidence links.
- [ ] Personally open the PR, attach its URL to the DoraHacks entry, verify submission and monitor organizer feedback. A reviewed PR may close without merge.
