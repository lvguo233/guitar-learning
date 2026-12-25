"""Optional local-only smoke test in a headless Qt WebEngine browser."""
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from PyQt6.QtCore import QEventLoop, QTimer, QUrl
from PyQt6.QtWidgets import QApplication
from PyQt6.QtWebEngineCore import (
    QWebEnginePage, QWebEngineProfile, QWebEngineSettings,
    QWebEngineUrlRequestInterceptor, qWebEngineChromiumVersion,
)


class LocalOnly(QWebEngineUrlRequestInterceptor):
    def __init__(self, path):
        super().__init__()
        self.path = path
        self.loads = 0
        self.blocked = []

    def interceptRequest(self, info):
        url = info.requestUrl()
        if url.isLocalFile() and url.toLocalFile() == str(self.path):
            self.loads += 1
        else:
            info.block(True)
            self.blocked.append(url.toString())


class Browser(QWebEnginePage):
    def javaScriptConsoleMessage(self, level, message, line, source):
        if level == self.JavaScriptConsoleMessageLevel.ErrorMessageLevel:
            errors.append((message, line))

    def wait_for(self, start):
        loop = QEventLoop()
        result = []

        def done(value):
            result.append(value)
            loop.quit()

        timer = QTimer()
        timer.setSingleShot(True)
        timer.timeout.connect(loop.quit)
        timer.start(15000)
        start(done)
        if not result:
            loop.exec()
        timer.stop()
        assert result and result[0] is True, (result, errors)
        assert not errors, errors

    def navigate(self, target):
        def start(done):
            self.loadFinished.connect(done)
            if target:
                self.load(target)
            else:
                self.triggerAction(self.WebAction.Reload)
        self.wait_for(start)
        self.loadFinished.disconnect()

    def check(self, code):
        self.wait_for(lambda done: self.runJavaScript("(() => {" + code + "})()", done))


app = QApplication(sys.argv)
errors = []
with TemporaryDirectory(prefix="六弦入门 ") as folder:
    with ZipFile("dist/Guitar-offline.zip") as archive:
        assert archive.namelist() == ["Guitar.html"]
        path = Path(archive.extract("Guitar.html", folder))
    assert path.read_bytes() == Path("dist/Guitar.html").read_bytes()
    url = QUrl.fromLocalFile(str(path))
    print("Qt WebEngine Chromium", qWebEngineChromiumVersion(), url.toString())
    profile = QWebEngineProfile()
    guard = LocalOnly(path)
    profile.setUrlRequestInterceptor(guard)
    page = Browser(profile)
    page.navigate(url)
    page.check("""
        if (location.protocol !== 'file:' || !$('.welcome') || !document.styleSheets.length)
            return false;
        $('.welcome button').click();
        $('footer .primary').click();
        return $('progress').value === 1 && $('h1').textContent === '琴弦与标准调弦';
    """)
    page.navigate(None)
    page.check("""
        if ($('progress').value !== 1 || $('h1').textContent !== '琴弦与标准调弦')
            return false;
        $('.brand').click();
        $('.pair button').click();
        $('main .primary').click();
        if (!$('output').textContent.includes('已换 1 次')) return false;
        $('.brand').click();
        document.querySelectorAll('.pair button')[1].click();
        $('section .primary').click();
        if (!$('#stats').textContent.includes('/ 1 次')) return false;
        $('.brand').click();
        $('.library button').click();
        $('.reader .primary').click();
        return document.querySelectorAll('.measure').length === 8 &&
            document.querySelectorAll('.strings button')[1].ariaPressed === 'true';
    """)
    print("home, lesson, reload, exchange, quiz, library passed")
    page.settings().setAttribute(QWebEngineSettings.WebAttribute.LocalStorageEnabled, False)
    page.navigate(url)
    page.navigate(None)
    page.check("""
        $('.welcome button').click();
        $('footer .primary').click();
        return $('#progress').textContent.includes('进度不保存') && $('progress').value === 1;
    """)
    assert guard.loads >= 3 and not guard.blocked, guard.blocked
    print("disabled storage passed,", guard.loads, "local loads, 0 other requests, 0 JS errors")
    del page
