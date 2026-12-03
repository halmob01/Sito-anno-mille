"""Verify the exact public pilot distribution, with no class enrollment or network."""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright, expect
root=Path(__file__).resolve().parents[1]/"dist"
assert not (root/"campagna/teacher.html").exists()
server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
url=f"http://127.0.0.1:{server.server_port}/"
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(headless=True)
        page=browser.new_page(viewport={"width":390,"height":844},has_touch=True)
        requests=[]
        page.on("request",lambda r:requests.append(r.url) if "supabase.co" in r.url else None)
        page.goto(url)
        page.get_by_role("link",name="Prova la nuova campagna di Feudo II (beta)").click()
        expect(page.locator("html")).to_have_attribute("data-public-pilot","true")
        page.goto(url+"campagna/?engine=7#classe=1111111111111111")
        expect(page.locator("#campaign-join")).to_have_count(0)
        expect(page.locator("a[href='teacher.html']")).to_have_count(0)
        page.get_by_role("button",name="Inizia a giocare").click()
        page.get_by_role("button",name="Prova il primo raccolto").click()
        page.locator('[data-quick="invest"]').click()
        expect(page.locator(".quick-commit .field-game-harvest")).to_be_visible()
        page.locator(".field-game-harvest").click()
        expect(page.locator(".campaign-stage")).to_be_hidden()
        page.get_by_role("button",name="Inizia la campagna").click()
        expect(page.locator("#quick-plans button")).to_have_count(3)
        expect(page.locator(".decision-prompt")).to_have_text("Che cosa vuoi fare?")
        assert page.locator("#quick-plans button").first.bounding_box()["y"] < page.locator("#campaign-map").bounding_box()["y"]
        expect(page.locator('[data-quick="invest"]')).to_contain_text("Dividi i campi in tre")
        expect(page.locator('[data-quick="invest"]')).to_contain_text("Dopo il raccolto")
        page.locator('[data-quick="invest"]').click()
        expect(page.locator(".quick-commit .field-game-harvest")).to_be_visible()
        page.locator(".field-game-harvest").click()
        page.reload()
        expect(page.locator("#quick-plans button")).to_have_count(3)
        assert page.evaluate("JSON.parse(localStorage.getItem('feudo-ii-campaign-preview-v8')).game.version")==8
        expect(page.locator("#campaign-board")).to_be_hidden()
        assert not requests,requests
        browser.close()
finally:
    server.shutdown()
