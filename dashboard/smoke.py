from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path="/usr/bin/chromium")
    for width in [390, 1440]:
        page = browser.new_page(viewport={"width":width,"height":900})
        errors = []
        page.on("pageerror", lambda err: errors.append(str(err)))
        page.goto("http://127.0.0.1:4173/")
        page.wait_for_timeout(550)
        assert not errors, errors
        assert page.locator("canvas").count()==2
        assert page.evaluate("document.documentElement.scrollWidth") <= width
        for n in range(14):
            page.select_option("select",str(n))
            assert page.locator(".tick").count()==6
        page.select_option("select","8")
        page.locator(".tick").nth(1).click()
        assert "exit" in page.locator(".pair").nth(3).inner_text()
        page.get_by_text("Play",exact=True).click()
        page.wait_for_timeout(1500)
        page.get_by_text("Pause",exact=True).click()
        assert "block" in page.locator(".pair").nth(3).inner_text()
        page.locator(".tick").nth(4).click()
        assert "enter" in page.locator(".pair").nth(3).inner_text()
        for link in page.locator('a[href^="./"]').all():
            assert page.request.get(link.evaluate("a=>a.href")).ok
        assert not errors,errors
        print(width,"passed")
        page.screenshot(path=f"/tmp/tt{width}.png")
    browser.close()
