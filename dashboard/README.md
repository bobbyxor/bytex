# TwinTape Market Integrity Research Platform

TwinTape compares simulated trading decisions across two BTCUSDT feeds. Explore injected data faults and historical observations alongside the [native strategy](https://github.com/bobbyxor/bytex/tree/feat/twintape/examples/community/bobbyxor-twintape) at aa8dc7c1a8946048b427c3189de7a44df54fa70f. Node 24.22.3. Run from dashboard/ with `npm ci`, `npm run build` and `python3 -m http.server 4173 --bind 127.0.0.1 -d dist`. Run `python3 smoke.py` with Playwright and /usr/bin/chromium on Linux. The output directory for a static host is dashboard/dist. No backend, runtime secrets or exchange access.

The evidence directory is a snapshot from feat/twintape. Download the source archive and extract at the root of the pinned upstream checkout. The archive was built using `git archive --format=zip aa8dc7c1a8946048b427c3189de7a44df54fa70f examples/community/bobbyxor-twintape`. When updating, reproduce the experiment before decompressing runs.json.gz, spot.json.gz and study.json.gz into public/evidence and copying comparison.csv, result.json and README.md and rebuilding the archive. The chart reads the same runs.json offered for download. Refresh the overview totals and scenario descriptions when changing fixtures.

The chart samples combined USDT equity at each primary decision deadline. The table shows full-run statistics even during playback. SIM candle extrema equal the open/close extrema. Blue REF points show only observations available at the decision. The browser never executes Bytex.

## AWS Amplify Gen 3 static hosting

Before Create and Deploy, verify the AWS account plan, credit expiry, Basic eligibility, available shared allowances and protection against charges. Basic costs $0 per month. CloudWatch Logs are billed separately and share a free allowance. Verify that logs and any required resources cannot produce out-of-pocket costs. Stop if this cannot be established. Keep paid upgrades, overage, custom domains and additional resources off.

[Production access logs](https://docs.aws.amazon.com/amplify/latest/userguide/using-access-logs.html) default to 5% CloudWatch delivery. Prefer a staged Gen 3 CLI creation when logging must be disabled before first traffic. Only after verifying account protections, create without deploying, confirm the production branch and app root, and set both access log delivery rates to zero before deploying. From the repository root with the correct app selected, use `aws amplifygen3 logs edit --env production --access-log-cwl-sampling-rate 0 --access-log-s3-sampling-rate 0`. Verify settings and account coverage for remaining build logs. The console workflow below requires coverage from the first deployment.

1. In the [Gen 3 console](https://us-east-2.console.aws.amazon.com/amplifygen3/home) choose Deploy from GitHub. Restrict the official Amplify GitHub App to `bobbyxor/bytex`. Select `twintape-platform` for production and `twintape` as the app name.
2. Set **Root directory** to `dashboard` in the app settings. Keep [amplify.jsonc](../amplify.jsonc) at the repository root. Verify that the console shows a static Vite app with `npm ci`, `npm run build` and output `dist` relative to dashboard. Gen 3 manages Node.js 24. No adapter, application secrets, database or authentication are needed.
3. Create and Deploy starts the production deployment. Under Settings → Environments enable deploy on push for production tracking only `twintape-platform`. Disable preview deploys on push and pull request before further pushes. By default preview can track all other branches. Check both environments after saving.
4. Verify the deployment commit and supplied HTTPS hostname. Run `python3 smoke.py https://HOSTNAME/` from dashboard against the verified public origin. Check all routes, downloaded evidence hashes, build usage, logging and billing before sharing the URL.

See AWS [deployment](https://docs.aws.amazon.com/amplify/latest/userguide/deploy-your-app-app.html), [configuration migration](https://docs.aws.amazon.com/amplify/latest/userguide/migrate-app.html) and [pricing](https://docs.aws.amazon.com/amplify/latest/userguide/pricing.html).

## Browser regression

The smoke test visits every synthetic decision and every historical candidate. It checks playback, all historical seeds, rendered canvases, table values and exact downloaded bytes at 390 and 1440 CSS pixels. It uses a local Chromium executable and Python Playwright. Use a fresh server on port 4173. The browser performs display formatting only. Python Decimal and Bytex are the verification sources.

## Navigation and release checks

Use #lab/spike for the default fault, #history for both historical studies and #reproduce for the full command and evidence. Select events with the timeline, chart or scrubber. Space toggles transport and arrow keys step when focus is outside an interactive control. Historical charts show all candidates in signal order. Neither the full-run statistics nor later points drive native decisions.

Build from dashboard/ so the Vite checksum manifest resolves public/evidence. Compare source.zip and the decompressed studies with the native branch before release. Keep the entire dist tree, including the icon and licenses. Use hash routes without server rewrites. Playwright runs against Chromium on loopback. Pass an alternative local URL as the first argument to smoke.py. Test real device accessibility and HTTPS again after authorized deployment.

The legacy recording utility belongs to the previous layout. Video production is deferred until public links are verified.
