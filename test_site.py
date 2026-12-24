import os
from shutil import which
from playwright.sync_api import sync_playwright

url = os.getenv("SITE_URL", "http://127.0.0.1:8080/")
with sync_playwright() as pw:
    browser = pw.webkit.launch() if os.getenv("WEBKIT") else pw.chromium.launch(executable_path=which('chromium'), args=['--no-sandbox'])
    for width in [320, 390, 1280]:
        page = browser.new_page(viewport={'width': width, 'height': 850}, has_touch=width<800)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.clock.install()
        page.goto(url)
        page.set_default_timeout(3500)
        assert page.evaluate("document.styleSheets[0].cssRules.length")
        for i in range(11):
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), i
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
        page = browser.new_page()
        page.add_init_script(setup)
        page.goto(url)
        assert '进度不保存' in page.inner_text('#progress')
        page.locator('footer .primary').press('Enter')
        assert page.get_attribute('progress', 'value') == '1'
        page.close()
    print('storage passed')

    page = browser.new_page()
    page.goto(url)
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
