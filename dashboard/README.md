# TwinTape Market Integrity Lab

Static companion to the native contribution at aa8dc7c1a8946048b427c3189de7a44df54fa70f. Node 24.22.3. Run from dashboard/ with `npm ci`, `npm run build` and `python3 -m http.server 4173 --bind 127.0.0.1 -d dist`. Run `python3 smoke.py` with Playwright and /usr/bin/chromium on Linux. The output directory for a static host is dashboard/dist. No backend, runtime secrets or exchange access.

The evidence directory is a snapshot from feat/twintape. Download the source archive and extract at the root of the pinned upstream checkout. The archive was built using `git archive --format=zip aa8dc7c1a8946048b427c3189de7a44df54fa70f examples/community/bobbyxor-twintape`. When updating, reproduce the experiment before decompressing runs.json.gz, spot.json.gz and study.json.gz into public/evidence and copying comparison.csv, result.json and README.md and rebuilding the archive. The chart reads the same runs.json offered for download. Refresh the overview totals and scenario descriptions when changing fixtures.

The chart samples combined USDT equity at each primary decision deadline. The table shows full-run statistics even during playback. SIM candle extrema equal the open/close extrema. Blue REF points show only observations available at the decision. The browser never executes Bytex.

## Static deployment gate

Use the reviewed dist contents only. No backend or credentials are required by the website. Build locally with the lockfile. A manual static archive should have index.html at its root, with assets and evidence alongside it. Check licenses under the build's license report. A manual upload avoids hosted build minutes but hosting, transfers and requests can still consume credits.

Before provisioning, check the signed-in AWS Billing plan, Amplify availability in the intended region, current pricing, remaining allowances, transfer exposure and expiration. Stop if zero additional out-of-pocket cost cannot be confirmed, the service requires a paid upgrade or the plan permits paid overages. No automatic upgrades. With authorization use only Amplify static hosting and its supplied HTTPS hostname. No extra services, custom domain, server rendering or automatic deployments. After deployment verify the certificate, root page, replay, historical controls and evidence file checksums on desktop and mobile. No hosting account was changed in this preparation.

## Browser regression

The smoke test visits every synthetic decision and every historical candidate. It checks playback, all historical seeds, rendered canvases, table values and exact downloaded bytes at 390 and 1440 CSS pixels. It uses a local Chromium executable and Python Playwright. Use a fresh server on port 4173. The browser performs display formatting only. Python Decimal and Bytex are the verification sources.

## Navigation and release checks

Use #lab/spike for the default fault, #history for both historical studies and #reproduce for the full command and evidence. Select events with the timeline, chart or scrubber. Space toggles transport and arrow keys step when focus is outside an interactive control. Historical charts show all candidates in signal order. Neither the full-run statistics nor later points drive native decisions.

Build from dashboard/ so the Vite checksum manifest resolves public/evidence. Compare source.zip and the decompressed studies with the native branch before release. Keep the entire dist tree, including the icon and licenses. Use hash routes without server rewrites. Playwright runs against Chromium on loopback. Pass an alternative local URL as the first argument to smoke.py. Test real device accessibility and HTTPS again after authorized deployment.

The legacy recording utility belongs to the previous layout. Video production is deferred until public links are verified.
