# TwinTape Market Integrity Research Platform

TwinTape compares simulated trading decisions across two BTCUSDT feeds. Explore injected data faults and historical observations alongside the [native strategy](https://github.com/bobbyxor/bytex/tree/feat/twintape/examples/community/bobbyxor-twintape) at aa8dc7c1a8946048b427c3189de7a44df54fa70f. Node 24.22.3. Run from dashboard/ with `npm ci`, `npm run build` and `python3 -m http.server 4173 --bind 127.0.0.1 -d dist`. Run `python3 smoke.py` with Playwright and /usr/bin/chromium on Linux. The output directory for a static host is dashboard/dist. No backend, runtime secrets or exchange access.

The evidence directory is a snapshot from feat/twintape. Download the source archive and extract at the root of the pinned upstream checkout. The archive was built using `git archive --format=zip aa8dc7c1a8946048b427c3189de7a44df54fa70f examples/community/bobbyxor-twintape`. When updating, reproduce the experiment before decompressing runs.json.gz, spot.json.gz and study.json.gz into public/evidence and copying comparison.csv, result.json and README.md and rebuilding the archive. The chart reads the same runs.json offered for download. Refresh the overview totals and scenario descriptions when changing fixtures.

The chart samples combined USDT equity at each primary decision deadline. The table shows full-run statistics even during playback. SIM candle extrema equal the open/close extrema. Blue REF points show only observations available at the decision. The browser never executes Bytex.

## AWS Amplify static hosting

Only proceed after separate deployment approval and account-level confirmation that Basic hosting, builds and transfers incur no out-of-pocket cost or paid upgrade.

1. In Amplify Hosting create an app named `twintape`. Authorize the Amplify GitHub App for `bobbyxor/bytex` alone. Select only `twintape-platform` and enable monorepo mode with root `dashboard`.
2. Set or verify `AMPLIFY_MONOREPO_APP_ROOT=dashboard`. Paste [the build specification](./amplify.yml) into the console build settings. This file lives in the app directory, so do not rely on automatic repository-root discovery. Run `npm ci` and `npm run build` from the app root. Publish `dist` relative to that directory.
3. Enable automatic builds on the production branch only. Leave branch auto-discovery, PR previews and backend provisioning off. Use the supplied HTTPS hostname. No application secrets or personal access token are required.
4. Check the deployed commit, HTTPS and all four routes. Compare the hosted evidence hashes against the approved build. Each future push to this branch triggers a build, so review changes and remaining allowances first.

For manual verification, the static ZIP contains index.html at its root with assets, licenses and evidence alongside it.

## Browser regression

The smoke test visits every synthetic decision and every historical candidate. It checks playback, all historical seeds, rendered canvases, table values and exact downloaded bytes at 390 and 1440 CSS pixels. It uses a local Chromium executable and Python Playwright. Use a fresh server on port 4173. The browser performs display formatting only. Python Decimal and Bytex are the verification sources.

## Navigation and release checks

Use #lab/spike for the default fault, #history for both historical studies and #reproduce for the full command and evidence. Select events with the timeline, chart or scrubber. Space toggles transport and arrow keys step when focus is outside an interactive control. Historical charts show all candidates in signal order. Neither the full-run statistics nor later points drive native decisions.

Build from dashboard/ so the Vite checksum manifest resolves public/evidence. Compare source.zip and the decompressed studies with the native branch before release. Keep the entire dist tree, including the icon and licenses. Use hash routes without server rewrites. Playwright runs against Chromium on loopback. Pass an alternative local URL as the first argument to smoke.py. Test real device accessibility and HTTPS again after authorized deployment.

The legacy recording utility belongs to the previous layout. Video production is deferred until public links are verified.
