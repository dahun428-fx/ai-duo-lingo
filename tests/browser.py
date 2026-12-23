"""Browser regression test against a local copy of public/. No real learner data."""
import os
import shutil
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def exercise(page, url):
    page.set_default_timeout(6000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(url, wait_until="load")
    page.evaluate("navigator.serviceWorker.ready")
    page.evaluate("localStorage.setItem('seq2seq30-done', JSON.stringify(['day09']))")
    shutil.copyfile("public/sw.js", root / "sw.js")
    page.evaluate("async () => (await navigator.serviceWorker.ready).update()")
    page.wait_for_function("id => caches.keys().then(keys => keys.length===1 && keys.includes('aiduo-'+id))",
                           arg=Path("public/sw.js").read_text().split('"')[1])
    page.context.set_offline(True)
    page.reload()
    assert page.evaluate("DONE.has('day09')")
    for mode, width in [('step', 360), ('all', 1280)]:
        page.set_viewport_size(dict(width=width, height=800))
        page.evaluate("m => setReadMode(m)", mode)
        for lesson, answer, value in [('day05',1,'0.7311'), ('bp01',2,'-20'), ('sa01',0,'0.7311')]:
            page.goto(url + '#' + lesson)
            page.wait_for_function("id => document.querySelector('.deep') && byId[id].short.includes(document.querySelector('h1').innerText.split('. ').pop())", arg=lesson)
            summary = page.locator('.deep > summary')
            if mode == 'step':
                for _ in range(12):
                    if summary.is_visible():
                        break
                    page.locator('.lfoot .pri').click()
            summary.click()
            assert not page.locator('.deep .katex-error').count()
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            buttons = page.locator('.code-lab button')
            for i in range(3):
                buttons.nth(i).click()
                result = page.locator('.lab-result').inner_text()
                assert ('맞았어요' in result) == (i == answer), result
                if i == answer:
                    assert value in result
            print(mode, lesson, 'passed')
    page.goto(url + '#practice-day05')
    page.wait_for_selector('.pr-q')
    print(page.evaluate("""() => {
      let count = 0;
      const get = s => document.querySelector(s);
      for (const {id} of LESSONS) {
        renderPractice(id);
        const bank = bankFor(id);
        for (let i=0; i<bank.length; i++) {
          const q = bank.find(v => v.q === get('.pr-q').textContent);
          if (!!q.applied !== get('.pr-type').textContent.includes('응용')) throw Error(q.q);
          const pick = (sel, text) => [...document.querySelectorAll(sel)].find(b => b.lastChild.textContent === text).click();
          if (q.t === 'num') {
            get('#prnum').value = q.a;
            get('#prnum').dispatchEvent(new Event('input'));
          } else if (q.t === 'mc') pick('.pr-opt', q.o[q.a]);
          else if (q.t === 'ox') pick('.pr-oxb', q.a ? 'O':'X');
          else q.tokens.forEach(t => pick('.pr-bank button:enabled', t));
          get('#prgo').click();
          if (!get('.pr-foot.good') || !get('.pr-foot').textContent.includes(q.w)) throw Error(q.q);
          count++;
          get('#prgo').click();
        }
        if (STATS.best[id] !== 100) throw Error(id);
      }
      return {graded:count, completed:DONE.size}
    }"""))
    assert not errors, errors


with TemporaryDirectory() as tmp, sync_playwright() as pw:
    root = Path(tmp) / 'web'
    shutil.copytree('public', root)
    sw = root / 'sw.js'
    sw.write_text(sw.read_text().replace(sw.read_text().split('"')[1], 'old-version'))
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=str(root)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'))
    page = browser.new_page()
    page.route('https://**/*', lambda route: route.abort())
    exercise(page, f'http://127.0.0.1:{server.server_port}/')
    browser.close()
    server.shutdown()
