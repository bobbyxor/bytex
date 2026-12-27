"""Run against the local static production build."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path("public/evidence")
cases = json.loads((root / "runs.json").read_text())[1::2]
cases_baseline = json.loads((root / "runs.json").read_text())[::2]
study = json.loads((root / "study.json").read_text())
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path="/usr/bin/chromium")
    for width in [390, 1440]:
        page = browser.new_page(viewport={"width": width, "height": 920})
        errors = []
        page.on("pageerror", lambda err: errors.append(str(err)))
        page.on("requestfailed", lambda req: errors.append(req.url))
        page.goto("http://127.0.0.1:4173/")
        page.wait_for_selector("canvas")
        page.set_default_timeout(5000)
        for i, case in enumerate(cases):
            page.select_option("#scenario", str(i))
            for j, event in enumerate(case["Decisions"]):
                page.locator(".minute").nth(j).click()
                assert page.locator("strong").inner_text() == event["Health"]
                assert page.locator(".pair code").nth(3).inner_text() == event["Action"]
                assert page.locator(".pair code").nth(2).inner_text() == cases_baseline[i]["Decisions"][j]["Action"]
            assert page.locator("canvas").count() == 2
            assert page.evaluate("document.documentElement.scrollWidth") <= width
            assert page.evaluate("""Array.from(document.querySelectorAll('canvas')).every(c =>
                c.width > 150 && c.height > 100 && c.toDataURL().length > 4000)""")
            page.select_option('[aria-label="Control seed"]', index=15)
            assert page.locator(".meter").last.inner_text().endswith(
                f'{study[i]["runs"][-1]["EndingBalance"]-10000:.4f}')
        page.select_option("#scenario", "8")
        page.locator('input[type=range]').fill("1")
        page.get_by_text("Play", exact=True).click()
        page.wait_for_timeout(1500)
        page.get_by_text("Pause", exact=True).click()
        assert page.locator(".pair code").nth(3).inner_text() == "block"
        page.locator(".minute").last.click()
        page.get_by_text("Replay", exact=True).click()
        page.get_by_text("Pause", exact=True).click()
        assert page.locator('input[type=range]').input_value() == "0"
        page.get_by_text("Historical replay", exact=True).click()
        for i, event in enumerate(study[-1]["candidates"]):
            page.get_by_label(f"Candidate {i+1}", exact=True).click()
            assert page.locator(".pair code").nth(1).inner_text() == event["Health"]
        for i, run in enumerate(study[-1]["runs"][2:]):
            page.select_option('[aria-label="Control seed"]', index=i)
            assert page.locator(".pair code").last.inner_text() == run["actions"][-1]
        assert page.evaluate("document.documentElement.scrollWidth") <= width
        for link in page.locator('a[href^="./"]').all():
            url = link.evaluate("a=>a.href")
            with page.expect_download() as download:
                link.click()
            assert download.value.path().read_bytes() == (root / url.split("/")[-1]).read_bytes()
            response = page.request.get(url)
            assert response.ok and response.body() == (root / url.split("/")[-1]).read_bytes()
        page.get_by_text("Fault laboratory", exact=True).click()
        assert page.locator("canvas").count() == 2
        assert not errors, errors
        print(width, "passed")
        page.close()
    browser.close()
