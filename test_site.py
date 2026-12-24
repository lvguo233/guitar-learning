from shutil import which
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'), args=['--no-sandbox'])
    for width in [320, 390, 1280]:
        page = browser.new_page(viewport={'width': width, 'height': 850}, has_touch=width<800)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.clock.install()
        page.goto('http://127.0.0.1:8080/')
        for i in range(11):
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), i
            if i == 0:
                page.locator('.row button').last.press('Enter')
                assert '品丝' in page.inner_text('.tip')
            if i == 1:
                assert page.locator('section text').all_text_contents()[1::2]==list('EADGBE')
            if i == 4:
                for j,(s,f) in enumerate([(1,0),(3,2),(2,1),(4,2)]):
                    btn = page.locator('.tab button').nth(j)
                    btn.tap() if width<800 else btn.click()
                    marker = page.locator('#board circle')
                    assert int(marker.get_attribute('cy'))==24+(s-1)*29
                    assert int(marker.get_attribute('cx'))==(43+60*f if f else 41)
            if i == 5:
                s=(int(page.get_attribute('section circle','cy'))-25)//32
                f=int(page.locator('section text').last.text_content())
                a,b=page.locator('section select').all()
                a.select_option(index=(s+1)%6)
                page.click('section button')
                page.get_by_text('重试').click()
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
                page.click('#timer button')
                page.clock.fast_forward(31000)
                assert '2 / 3' in page.inner_text('#timer')
                page.click('section>.row button')
                page.reload()
                assert page.get_attribute('section>.row button','aria-pressed')=='true'
            page.click('footer .primary')
        assert page.get_attribute('progress','value')=='11'
        assert not errors, errors
        print(width,'passed')
        page.close()
