"""Capture the production page at localhost with captions, without a microphone."""
import subprocess
from playwright.sync_api import sync_playwright

scenes = [
    (1, 2, 0, "TwinTape  /  Can a second BTC feed catch a false signal?"),
    (1, 2, 337, "The strategy sees 51,000. Execution stays at 50,050. The guard blocks entry."),
    (8, 1, 337, "Reference outage  /  Both accounts can still exit on a red primary candle."),
    (8, 2, 337, "The next impulse lacks confirmation. Only the baseline buys."),
    (8, 4, 337, "Recovery  /  Matching candles allow a new entry at minute five."),
    (11, 2, 337, "A genuine price difference can trigger the same veto as a fault."),
    (11, 5, 982, "In this fixture, confirmation sacrifices 2.986 USDT in gains."),
    (14, 0, 303, "Historical replay  /  10,080 pairs of Binance and Bybit candles."),
    (14, 0, 530, "TwinTape lost 1.90 USDT more than baseline. Nine matched controls did better."),
    (14, 0, 1010, "These archived prices have no fault labels. The arrival times are modeled."),
    (14, 0, 2000, "Reproduce the native Bytex runs using the source, tests and pinned inputs."),
]
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/chromium')
    page = browser.new_page(viewport={'width': 1440, 'height': 900})
    page.goto("http://127.0.0.1:4173/")
    page.wait_for_selector('canvas')
    page.evaluate("""() => {
      const caption=document.createElement('div')
      caption.id='caption'
      caption.style.cssText='position:fixed;bottom:0;left:0;right:0;background:#07121f;color:white;border-top:2px solid #6aebbe;text-align:center;font:500 24px/72px system-ui;z-index:100'
      document.body.appendChild(caption)
    }""")
    encoder = subprocess.Popen(['ffmpeg','-v','error','-f','image2pipe','-framerate','8','-vcodec','mjpeg',
        '-i','-','-vf','fps=24,format=yuv420p','-c:v','libx264','-crf','17','-threads','3',
        '-movflags','+faststart','TwinTape-final.mp4'],stdin=subprocess.PIPE)
    for i,(scenario,minute,y,caption) in enumerate(scenes):
        offset = page.evaluate("window.scrollY")
        if scenario < 14:
            page.select_option('#scenario', index=scenario)
            page.locator('.minute').nth(minute).evaluate('e=>e.click()')
        elif i == 7:
            page.get_by_text('Historical replay',exact=True).evaluate('e=>e.click()')
        elif i == 9:
            page.locator('button[aria-label^="Candidate"]').evaluate_all(
                """els=>els.find(e=>e.style.color==='rgb(255, 191, 114)')?.click()""")
        page.evaluate("text=>document.getElementById('caption').innerText=text",caption)
        page.wait_for_timeout(240)
        for j in range(6):
            page.evaluate("y=>window.scrollTo(0,y)",offset+(y-offset)*(j+1)/6)
            image = page.screenshot(type='jpeg', quality=95)
            encoder.stdin.write(image)
        for _ in range(34):
            encoder.stdin.write(image)
    encoder.stdin.close()
    assert encoder.wait()==0
    browser.close()
