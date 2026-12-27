# TwinTape Market Integrity Lab

Static companion to the native contribution at e0565fac47ef368e25613d08781daec53798480c. Node 24.22.3. Run from dashboard/ with `npm ci`, `npm run build` and `python3 -m http.server 4173 --bind 127.0.0.1 -d dist`. Run `python3 smoke.py` with Playwright and /usr/bin/chromium on Linux. The output directory for a static host is dashboard/dist. No backend, runtime secrets or exchange access.

The evidence directory is a snapshot from feat/twintape. Download the source archive and extract at the root of the pinned upstream checkout. The archive was built using `git archive --format=zip e0565fac47ef368e25613d08781daec53798480c examples/community/bobbyxor-twintape`. When updating, reproduce the experiment before copying runs.json, result.json and README.md and rebuilding the archive. The chart reads the same runs.json offered for download. Refresh the overview totals and scenario descriptions when changing fixtures.

The chart samples combined USDT equity at each primary decision deadline. The table shows full-run statistics even during playback. SIM candle extrema equal the open/close extrema. Blue REF points show only observations available at the decision. The browser never executes Bytex.
