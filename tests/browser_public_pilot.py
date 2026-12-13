"""Public site: V1 unchanged and the new game Anno Mille in campagna/. Phone first, no class entry, no network."""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright, expect
root=Path(__file__).resolve().parents[1]/"dist"
out=Path(__file__).resolve().parents[1]/"visual-review"
out.mkdir(exist_ok=True)
assert not (root/"campagna/teacher.html").exists()
server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
url=f"http://127.0.0.1:{server.server_port}/"
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(headless=True)
        page=browser.new_page(viewport={"width":390,"height":844},has_touch=True)
        external=[];errors=[]
        page.on("request",lambda r:external.append(r.url) if not r.url.startswith(url) and "fonts.g" not in r.url else None)
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.goto(url)
        page.get_by_role("link",name="Gioca ad Anno Mille: dal villaggio alla città (nuovo)").click()
        expect(page.locator("html")).to_have_attribute("data-public-pilot","true")
        expect(page.locator("h1")).to_have_text("Anno Mille")
        page.get_by_role("button",name="Inizia a giocare").click()
        for _ in range(4):
            expect(page.locator(".dots")).to_be_visible()
            page.get_by_role("button",name="Continua").click()
        expect(page.locator("h1")).to_have_text("La terra")
        page.get_by_role("button",name="Continua").click()
        # Turno 1: numeri, mappa al centro, decisione prima degli ordini
        expect(page.locator(".metric")).to_have_count(5)
        expect(page.locator(".map-pin")).to_have_count(6)
        assert page.locator(".metrics").bounding_box()["y"] < page.locator(".map-stage").bounding_box()["y"] < page.locator(".flow").bounding_box()["y"]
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
        confirm=page.get_by_role("button",name="Conferma il turno")
        expect(confirm).to_be_enabled()
        confirm.click()
        expect(page.locator("h1")).to_have_text("Com’è andata")
        expect(page.locator(".map-news")).to_contain_text("rotazione triennale")
        page.screenshot(path=str(out/"anno-mille-resoconto.png"),full_page=True)
        page.get_by_role("button",name="Vai al turno 2").click()
        expect(page.locator(".kicker").first).to_contain_text("Turno 2 di 20")
        # Salvataggio e ripresa
        page.reload()
        page.get_by_role("button",name="Continua la partita").click()
        expect(page.locator(".kicker").first).to_contain_text("Turno 2 di 20")
        saved=page.evaluate("JSON.parse(localStorage.getItem('anno-mille:gioco:v1'))")
        assert saved["version"]==1 and len(saved["commands"])==1, saved
        assert not external, external
        assert not errors, errors
        browser.close()
finally:
    server.shutdown()
