import os
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from shutil import which
from playwright.sync_api import sync_playwright

url = os.getenv("SITE_URL", "http://127.0.0.1:8080/")
offline = bool(os.getenv("OFFLINE"))
errors, requests = [], []


def new_page(**options):
    page = browser.new_page(offline=offline, **options)
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    if offline:
        page.on("request", lambda req: requests.append(req.url))
    return page


with TemporaryDirectory(prefix="六弦入门 ") as folder, sync_playwright() as pw:
    if offline:
        with ZipFile("dist/Guitar-offline.zip") as archive:
            assert archive.namelist() == ["Guitar.html"]
            path = Path(archive.extract("Guitar.html", folder))
        assert path.read_bytes() == Path("dist/Guitar.html").read_bytes()
        url = path.as_uri()

    browser = pw.webkit.launch() if os.getenv("WEBKIT") else pw.chromium.launch(executable_path=which('chromium'), args=['--no-sandbox'])
    print(browser.browser_type.name, browser.version, url)
    for width in [320, 390, 1280]:
        options = dict(viewport={'width': width, 'height': 850},
                       has_touch=width < 800, is_mobile=width < 800)
        if browser.browser_type.name == 'webkit' and width == 390:
            options = pw.devices['iPhone 13']
        page = new_page(**options)
        page.clock.install()
        page.goto(url)
        if offline:
            assert page.evaluate("!navigator.onLine && location.protocol === 'file:'")
        def shot(name):
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            if os.getenv("SHOTS") and width != 390:
                page.screenshot(path=f"docs/{name}-{width}.png", full_page=True)

        shot("home")
        page.locator('.library button').press('Enter')
        shot("theme")
        page.locator('.measure').last.locator('button').click()
        page.locator('.reader .primary').press('Enter')
        assert page.input_value('#phrase') == '1'
        assert '第 9 小节' in page.inner_text('#note')
        for part in range(3):
            page.select_option('#phrase', str(part))
            assert page.locator('.measure').count() == 8
            for bar in page.locator('.measure').all():
                assert sum(int(b.get_attribute("data-duration"))
                           for b in bar.locator("button").all()) == 8
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        for btn in page.locator('.measure').nth(6).locator('button').all():
            btn.tap() if width < 800 else btn.click()
            assert btn.get_attribute('aria-pressed') == 'true'
        assert page.evaluate("""() => Object.entries(pitchMap).every(([key,[s,f]]) =>
          [64,59,55][s-1] + f === ({C:72,D:74,E:76,F:77,G:79,A:81})[key]-17)""")
        page.click('.brand')
        page.get_by_text('双和弦换指 →').click()
        shot("pair")
        assert '食指留在 2 弦 1 品' in page.inner_text('#moves')
        assert '中指留在 4 弦 2 品' in page.inner_text('#moves')
        page.locator('main .primary').press('Enter')
        assert '已换 1 次' in page.inner_text('output')
        page.get_by_text('清零', exact=True).click()
        assert '已换 0 次' in page.inner_text('output')
        page.locator('select').first.select_option('G')
        page.locator('select').last.select_option('D')
        assert '没有可原位保留' in page.inner_text('#moves')
        page.click('.brand')
        page.click('.welcome button')
        page.set_default_timeout(3500)
        assert page.evaluate("document.styleSheets[0].cssRules.length")
        for i in range(11):
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), i
            assert page.evaluate('innerWidth') == width
            if width < 800:
                assert page.evaluate("""Array.from(document.querySelectorAll('select'))
                    .every(el => parseFloat(getComputedStyle(el).fontSize) >= 16)""")
            assert '过关自查' in page.inner_text('main')
            assert not page.locator('aside').count()
            if i == 4 and os.getenv("SHOTS"):
                page.screenshot(path=f"docs/{width}.png", full_page=True)
            if i == 0:
                page.locator('.row button').last.press('Enter')
                assert '品丝' in page.inner_text('.tip')
            if i == 1:
                assert page.locator('section text').all_text_contents()[1::2]==list('EADGBE')
            if i == 4:
                for j,(s,f) in enumerate([(1,0),(3,2),(2,1),(4,2)]):
                    btn = page.locator('.tab button').nth(j)
                    btn.tap() if width<800 else btn.click()
                    assert btn.get_attribute('aria-pressed') == 'true'
                    marker = page.locator('#board circle')
                    assert int(marker.get_attribute('cy'))==24+(s-1)*29
                    assert int(marker.get_attribute('cx'))==(43+60*f if f else 41)
            if i == 5:
                s=(int(page.get_attribute('section circle','cy'))-25)//32
                f=int(page.locator('section text').last.text_content())
                a,b=page.locator('section select').all()
                a.select_option(index=(s+1)%6)
                page.click('section button')
                page.get_by_role('button', name='重试').click()
                a.select_option(index=s)
                b.select_option(index=f)
                page.click('section button')
                assert '答对' in page.inner_text('[role=status]')
                assert '1 / 2 次 · 待复练 1 题' in page.inner_text('#stats')
                page.click('#practice button')
                assert int(page.get_attribute('section circle','cy')) == 25 + 32*s
                assert int(page.locator('section text').last.text_content()) == f
                a.select_option(index=s)
                b.select_option(index=f)
                page.click('section button')
                assert '2 / 3 次 · 待复练 0 题' in page.inner_text('#stats')
                page.click('.brand')
                page.get_by_text('继续学习 →').click()
                assert '弦与品小测' in page.inner_text('h1')
            if i>=6:
                expected=['022000','x02210','x32010','320003','xx0232'][i-6]
                fingers=['023000','002310','032010','210003','000132'][i-6]
                for j,f in enumerate(expected):
                    marker=page.locator(f'section text[x="{40+44*j}"]').last
                    assert marker.text_content()=={'x':'×','0':'○'}.get(f,fingers[j])
                    if f in '123':
                        assert int(marker.get_attribute('y'))==26+44*int(f)
                start = page.locator('#timer button').first
                start.focus()
                key = page.keyboard.press
                key('Enter')
                page.clock.fast_forward(5000)
                key('Space')
                frozen = page.inner_text('#timer b')
                assert frozen != '30 秒' and start.inner_text() == '继续'
                page.clock.fast_forward(33000)
                assert page.inner_text('#timer b') == frozen
                key('Enter')
                page.clock.fast_forward(2000)
                assert page.inner_text('#timer b') != frozen
                key('Tab')
                key('Enter')
                assert page.inner_text('#timer b') == '30 秒'
                assert page.inner_text(':focus') == '开始'
                key('Enter')
                page.clock.fast_forward(31000)
                assert '2 / 3' in page.inner_text('#timer')
                assert page.inner_text(':focus') == '开始'
                key('Tab')
                key('Tab')
                key('Enter')
                assert '3 / 3' in page.inner_text('#timer')
                key('Enter')
                page.clock.fast_forward(31000)
                assert page.inner_text(':focus') == '再练一次'
                key('Enter')
                assert '1 / 3' in page.inner_text('#timer')
                key('Enter')
                page.locator('section>.row button').first.focus()
                page.clock.fast_forward(31000)
                assert page.inner_text(':focus') == '需要再练'
                key('Enter')
                page.reload()
                assert page.get_attribute('section>.row button','aria-pressed')=='true'
            page.click('footer .primary')
        assert page.get_attribute('progress','value')=='11'
        assert page.locator('aside:focus input').count() == 3
        page.reload()
        assert '5 分钟复练' in page.inner_text('aside')
        assert not errors, errors
        print(width,'passed')
        page.close()

    for setup in [
        "Object.defineProperty(window,'localStorage',{get(){throw Error()}})",
        "Storage.prototype.setItem = () => { throw Error() }",
        "localStorage.setItem('sixStrings.v1','{')",
        """localStorage.setItem('sixStrings.v1','{"index":"map","D":1}')""",
        "localStorage.setItem('sixStrings.v1','[]')",
    ]:
        page = new_page()
        page.add_init_script(setup)
        page.goto(url)
        assert '进度不保存' in page.inner_text('#progress')
        page.click('.welcome button')
        page.locator('footer .primary').press('Enter')
        assert page.get_attribute('progress', 'value') == '1'
        page.close()
    print('storage passed')

    page = new_page()
    page.goto(url)
    page.locator('.welcome button').press('Enter')
    for step in range(11):
        for _ in range(45):
            page.keyboard.press('Tab')
            if page.locator('footer .primary:focus').count():
                break
        assert page.locator('footer .primary:focus').count(), step
        page.keyboard.press('Enter')
    assert page.locator('aside:focus').count()
    page.keyboard.press('Tab')
    page.keyboard.press('Space')
    assert page.locator('aside input').first.is_checked()
    print('keyboard passed')
    browser.close()
    assert not errors, errors
    if offline:
        unexpected = [u for u in requests if u.split("#")[0] != url]
        assert requests and not unexpected, unexpected
        print(len(requests), "local document loads, 0 external requests, 0 JS errors")
