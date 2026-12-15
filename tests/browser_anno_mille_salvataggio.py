"""Anno Mille in classe: la partita si salva in classe dopo ogni turno e si riprende da un altro dispositivo con
pseudonimo e PIN; si può anche ricominciare. Supabase è simulato (nessuna richiesta esce dal computer)."""
import json, os, re
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright, expect
root=Path(__file__).resolve().parents[1]/"dist-gioco"
assert (root/"index.html").exists(), "run node scripts/build-gioco.cjs first"
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
server=ThreadingHTTPServer(("127.0.0.1",0),partial(Quiet,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
url=f"http://127.0.0.1:{server.server_port}/"
CODE="0F1E2D3C4B5A6978"
saves={};calls=[];online=[True]
def supabase(route):
    req=route.request;path=req.url.split(".supabase.co",1)[1];body=json.loads(req.post_data or "null")
    reply=lambda data,status=200:route.fulfill(status=status,content_type="application/json",body=json.dumps(data))
    if not online[0]:return route.abort()
    if path.startswith("/rest/v1/rpc/classroom_check"):return reply(True)
    if path.startswith("/rest/v1/rpc/classroom_standing"):return reply(None)
    if path.startswith("/rest/v1/rpc/classroom_save_game"):
        d=body["p_data"];calls.append(d);old=saves.get(body["p_player"])
        if old and not d.get("restart") and len(d["commands"])<len(old["commands"]):return reply(False)
        saves[body["p_player"]]={"seed":d["seed"],"turns":len(d["commands"]),"commands":d["commands"],"updated":"x"};return reply(True)
    if path.startswith("/rest/v1/rpc/classroom_load_game"):return reply(saves.get(body["p_player"]))
    return reply({"error":"unexpected "+path},500)
def device(browser):
    ctx=browser.new_context(viewport={"width":390,"height":844},has_touch=True);ctx.route(re.compile(r"https://[a-z]+\.supabase\.co/.*"),supabase)
    page=ctx.new_page();page.on("pageerror",lambda e:errors.append(str(e)));return page
def login(page,alias="Lupo",pin="4821"):
    page.goto(url+"#classe="+CODE)
    page.get_by_label("Pseudonimo (il tuo login)").fill(alias);page.get_by_label("PIN (da 4 a 6 cifre)").fill(pin)
    page.get_by_role("button",name="Entra in classe").click()
    expect(page.locator(".class-box")).to_contain_text("In classe come "+alias)
errors=[]
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(headless=True,executable_path=os.environ.get("PW_CHROME") or None)
        a=device(browser);login(a)
        a.get_by_role("button",name="Inizia a giocare").click();a.get_by_role("button",name="Salta").click();a.get_by_role("button",name="Continua").click()
        a.locator(".option").first.click()
        a.locator("#orders .order",has=a.locator(".order-title",has_text="Rotazione triennale")).click()
        a.locator("#orders .order",has=a.locator(".order-title",has_text="Vendi le eccedenze")).click()
        a.get_by_role("button",name="Conferma il turno").click()
        expect(a.locator("h1")).to_have_text("Com’è andata")
        a.get_by_role("button",name="Vai al turno 2").click()
        expect(a.locator("#cloud")).to_contain_text("Partita salvata in classe (turno 1)")
        assert len(saves)==1 and list(saves.values())[0]["turns"]==1, saves
        # Altro dispositivo: stesso pseudonimo e PIN -> ritrova la partita
        b=device(browser);login(b)
        expect(b.locator("#cloud")).to_contain_text("riprendi dal turno 1")
        b.get_by_role("button",name="Continua la partita").click()
        expect(b.locator(".mission-time strong")).to_have_text("Turno 2 di 6 del capitolo")
        # PIN diverso = altra persona, nessuna partita
        c=device(browser);login(c,"Lupo","9999")
        expect(c.get_by_role("button",name="Inizia a giocare")).to_be_visible()
        # Senza rete: la partita resta sul dispositivo e il gioco non si blocca
        online[0]=False
        if b.locator(".option").count():b.locator(".option").first.click()
        b.locator("#orders .order",has=b.locator(".order-title",has_text="Vendi le eccedenze")).click()
        b.locator("#orders .order",has=b.locator(".order-title",has_text="Festa del patrono")).click()
        b.get_by_role("button",name="Conferma il turno").click()
        expect(b.locator("h1")).to_have_text("Com’è andata")
        b.get_by_role("button",name="Vai al turno 3").click()
        expect(b.locator("#cloud")).to_contain_text("Salvataggio in classe non riuscito")
        online[0]=True
        # Ricominciare in classe azzera anche il salvataggio in classe
        b.locator("#brand").click()
        b.get_by_role("button",name="Ricomincia da capo").click();b.get_by_role("button",name="Tocca di nuovo per cancellare la partita e ricominciare").click()
        expect(b.get_by_role("button",name="Inizia a giocare")).to_be_visible()
        b.wait_for_timeout(500)
        assert calls[-1].get("restart") is True and calls[-1]["commands"]==[], calls[-1]
        assert list(saves.values())[0]["turns"]==0
        assert not errors, errors
        browser.close()
finally:
    server.shutdown()
print("SALVATAGGIO-OK")
