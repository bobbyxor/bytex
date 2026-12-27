"""Run against a locally served production build."""
from hashlib import sha256
from pathlib import Path
import json
import sys
from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:4173/"
files = Path("public/evidence")
load = lambda name: json.loads((files / name).read_text())
actions = dict(block="Blocked", enter="Entered", exit="Exited", wait="Wait")
errors = []


def transport():
    pos = t.locator('input[type=range]')
    button("Previous event").click()
    assert pos.input_value() == "1"
    button("Next event").click()
    button("Play").click()
    t.wait_for_function("document.querySelector('input').value === '3'")
    button("Pause").click()
    pos.focus()
    t.keyboard.press("End")
    button("Replay").click()
    button("Pause").click()
    assert pos.input_value() == "0"
    t.locator("main").focus()
    t.keyboard.press("ArrowRight")
    assert pos.input_value() == "1"


def mode(name):
    button(name).click()
    t.locator('.chart[aria-label^="'+name+'"] canvas').first.wait_for()
    assert t.locator("canvas").first.bounding_box()["width"] > 150


def comparison(study):
    select = t.locator('[aria-label="Control seed"]')
    for i, run in enumerate(study["runs"][2:]):
        select.select_option(index=i)
        cells = t.locator('[aria-label="Financial results"] tbody tr').last.locator("td").all_text_contents()
        assert int(cells[2]) == run["TotalOrders"]
        assert abs(float(cells[6]) - run["EndingBalance"]) < .000051


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path="/usr/bin/chromium")
    for width in (1440, 390, 768, 320):
        t = browser.new_page(viewport={"width": width, "height": 900},
                             has_touch=width < 800, reduced_motion="reduce" if width < 800 else "no-preference",
                             permissions=["clipboard-read", "clipboard-write"])
        t.set_default_timeout(5500)
        t.on("pageerror", lambda e: errors.append(str(e)))
        t.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
        button = lambda name: t.get_by_role("button", name=name, exact=True)
        t.goto(url)
        for page in ("overview", "lab", "history", "reproduce"):
            if page != "overview":
                t.locator('nav a[href="#'+page+'"]').click()
            t.locator("h1").wait_for()
            if page in ("lab", "history"):
                t.locator("canvas").first.wait_for()
            assert t.evaluate("document.documentElement.scrollWidth") <= width, (width, page)
            if width in (320, 768):
                continue
            if page == "overview":
                for href in t.locator('a[href^="#lab/"]').evaluate_all("els=>els.map(e=>e.hash)"):
                    t.locator('a[href="'+href+'"]').first.click()
                    assert t.locator('[aria-label=Scenario] option:checked').inner_text()
                    t.locator('nav a[href="#overview"]').click()
            if page == "lab":
                transport()
                for name in ("Equity", "Drawdown", "Prices"):
                    mode(name)
                chart = t.locator(".chart")
                (chart.tap if width == 390 else chart.click)(position={"x": 85, "y": 80})
                assert t.locator("input").input_value() == "0"
                for summary in t.locator("summary").all():
                    summary.click()
                    assert summary.locator("..").get_attribute("open") is not None
                    summary.click()
                studies = load("study.json")
                for i, row in enumerate(r for r in load("runs.json") if r["guard"]):
                    t.locator("[aria-label=Scenario]").select_option(index=i)
                    for j, event in enumerate(row["Decisions"]):
                        b = t.locator(".events button").nth(j)
                        b.click()
                        assert b.get_attribute("aria-pressed") == "true"
                        assert b.locator("strong").inner_text() == actions[event["Action"]]
                        assert t.locator("input").input_value() == str(j)
                    assert studies[i]["scenario"] == row["scenario"]
                    comparison(studies[i])
            if page == "history":
                for label, s in zip(("Exchange spot", "Research archive"), (load("spot.json")[0], studies[-1])):
                    button(label).click()
                    mode("Prices")
                    mode("Spread")
                    for j, event in enumerate(s["candidates"]):
                        t.locator(".numbers button").nth(j).click()
                        assert t.locator(".verdict h2").inner_text() == actions[event["Action"]]
                    comparison(s)
            if page == "reproduce":
                button("Copy reproduction command").click()
                assert "--all" in t.evaluate("navigator.clipboard.readText()")
                assert t.locator("details").count() == len(list(files.iterdir()))
                for item in t.locator("details").all():
                    item.locator("summary").click()
                    with t.expect_download() as download:
                        item.locator("a").click()
                    data = download.value.path().read_bytes()
                    assert (files / download.value.suggested_filename).read_bytes() == data
                    assert sha256(data).hexdigest() == item.locator("code").inner_text()
        print(width, "passed", flush=True)
        t.close()
    browser.close()
    assert not errors, errors
