"""Public site: only Anno Mille, at the root. No way into the old site. Phone first, no network."""
import os
import re
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright, expect
root=Path(__file__).resolve().parents[1]/"dist"
out=Path(__file__).resolve().parents[1]/"visual-review"
out.mkdir(exist_ok=True)
for old in ("verifica.html","engine.js","storia.js","stile.css","anno.css","classe-studente.js","preview","reference"):
    assert not (root/old).exists(), old
assert (root/"campagna/index.html").exists()
server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
url=f"http://127.0.0.1:{server.server_port}/"
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(headless=True,executable_path=os.environ.get("PW_CHROME") or None)
        page=browser.new_page(viewport={"width":390,"height":844},has_touch=True)
        external=[];errors=[]
        page.on("request",lambda r:external.append(r.url) if not r.url.startswith(url) and "fonts.g" not in r.url else None)
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.goto(url)
        expect(page.locator("h1")).to_have_text("Anno Mille")
        expect(page.locator("a[href='../'],a[href^='campagna'],a:has-text('Versione precedente')")).to_have_count(0)
        # I vecchi link (campagna/...#classe=) portano alla radice conservando il codice
        page.goto(url+"campagna/index.html#classe=0123456789ABCDEF")
        page.wait_for_url(re.compile(r"/index\.html"))
        expect(page.locator(".class-box.is-join")).to_be_visible()
        page.goto(url)
        expect(page.locator("h1")).to_have_text("Anno Mille")
        page.get_by_role("button",name="Inizia a giocare").click()
        for _ in range(4):
            expect(page.locator(".dots")).to_be_visible()
            page.get_by_role("button",name="Continua").click()
        expect(page.locator("h1")).to_have_text("La terra")
        page.get_by_role("button",name="Continua").click()
        # Turno 1: barra della missione, numeri, mappa, decisione prima degli ordini
        expect(page.locator(".mission h1")).to_have_text("La terra")
        expect(page.locator(".mission-time strong")).to_have_text("Turno 1 di 6 del capitolo")
        expect(page.locator(".mission-items li")).to_have_count(2)
        expect(page.locator(".mission-items li").first).to_contain_text("Campi divisi in")
        expect(page.locator(".mission-items li").first).to_have_class("is-open")
        expect(page.locator(".metric")).to_have_count(5)
        expect(page.locator(".map-pin")).to_have_count(6)
        expect(page.locator(".map-pin .pin-count")).to_have_count(6)
        assert page.locator(".mission").bounding_box()["y"] < page.locator(".metrics").bounding_box()["y"] < page.locator(".map-stage").bounding_box()["y"] < page.locator(".flow").bounding_box()["y"]
        # sul telefono nessun luogo della mappa esce dal riquadro
        art=page.locator(".map-art").bounding_box()
        for i in range(6):
            b=page.locator(".map-pin").nth(i).bounding_box()
            assert b["x"]>=art["x"]-1 and b["x"]+b["width"]<=art["x"]+art["width"]+1, (i,b,art)
        expect(page.locator(".step.is-active")).to_have_attribute("data-step","decide")
        page.screenshot(path=str(out/"anno-mille-turno1.png"),full_page=True)
        page.locator(".option").first.click()
        expect(page.locator(".step.is-active")).to_have_attribute("data-step","orders")
        # Un luogo della mappa filtra gli ordini
        page.locator(".map-pin",has_text="Campi").click()
        expect(page.locator(".filter")).to_contain_text("Campi")
        expect(page.locator("#orders .order-title",has_text="Rotazione triennale")).to_be_visible()
        expect(page.locator("#orders .order-title",has_text="Festa del patrono")).to_have_count(0)
        page.get_by_role("button",name="Mostra tutti gli ordini").first.click()
        page.locator("#orders .order",has=page.locator(".order-title",has_text="Rotazione triennale")).click()
        page.locator("#orders .order",has=page.locator(".order-title",has_text="Vendi le eccedenze")).click()
        expect(page.locator(".preview")).to_be_visible()
        # la mappa mostra il villaggio dopo il turno: tre campi con la rotazione
        expect(page.locator(".map-stage.is-preview .map-preview-tag")).to_be_visible()
        confirm=page.get_by_role("button",name="Conferma il turno")
        expect(confirm).to_be_enabled()
        confirm.click()
        expect(page.locator("h1")).to_have_text("Com’è andata")
        expect(page.locator(".map-news")).to_contain_text("rotazione triennale")
        page.screenshot(path=str(out/"anno-mille-resoconto.png"),full_page=True)
        page.get_by_role("button",name="Vai al turno 2").click()
        expect(page.locator(".mission-time strong")).to_have_text("Turno 2 di 6 del capitolo")
        # Salvataggio e ripresa
        page.reload()
        page.get_by_role("button",name="Continua la partita").click()
        expect(page.locator(".mission-time strong")).to_have_text("Turno 2 di 6 del capitolo")
        saved=page.evaluate("JSON.parse(localStorage.getItem('anno-mille:gioco:v1'))")
        assert saved["version"]==1 and len(saved["commands"])==1, saved
        assert not external, external
        assert not errors, errors
        browser.close()
finally:
    server.shutdown()
