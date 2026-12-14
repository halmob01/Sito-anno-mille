"""Sito pubblicato (indirizzo in SITE): apre la pagina come da telefono, arriva al pulsante e al primo turno, prova il rinvio
campagna/ con il codice della classe e la pagina docente. Nessun dato inviato: non si entra in nessuna classe."""
import os, re, sys
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
site=os.environ["SITE"].rstrip("/")+"/"
out=Path(os.environ.get("OUT","live-review"));out.mkdir(exist_ok=True)
errors=[];bad=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(headless=True,executable_path=os.environ.get("PW_CHROME") or None)
    ctx=b.new_context(viewport={"width":390,"height":844},has_touch=True,service_workers="block")
    page=ctx.new_page()
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.on("response",lambda r:bad.append((r.status,r.url)) if r.status>=400 and "fonts.g" not in r.url else None)
    page.goto(site+"?nocache=1")
    expect(page.locator("h1")).to_have_text("Anno Mille")
    start=page.get_by_role("button",name="Inizia a giocare")
    expect(start).to_be_visible()
    page.screenshot(path=str(out/"live-home.png"))
    assert "FEUDO II" not in page.content().upper().replace("FEUDO RURALE","")
    start.click();page.get_by_role("button",name="Salta").click();page.get_by_role("button",name="Continua").click()
    expect(page.locator(".metric")).to_have_count(5)
    expect(page.locator(".map-pin")).to_have_count(6)
    page.screenshot(path=str(out/"live-turno1.png"))
    # Il vecchio indirizzo campagna/ porta alla radice conservando il codice della classe
    p2=ctx.new_page();p2.on("pageerror",lambda e:errors.append(str(e)))
    p2.goto(site+"campagna/#classe=0123456789ABCDEF")
    p2.wait_for_url(re.compile(r"/index\.html"))
    expect(p2.locator(".class-box.is-join")).to_be_visible()
    expect(p2.get_by_label("PIN (da 4 a 6 cifre)")).to_be_visible()
    p2.screenshot(path=str(out/"live-ingresso-classe.png"))
    # Area docente
    p3=ctx.new_page();p3.on("pageerror",lambda e:errors.append(str(e)))
    p3.goto(site+"docente.html")
    expect(p3.get_by_role("button",name="Accedi")).to_be_visible()
    expect(p3.get_by_label("Email")).to_be_visible()
    p3.screenshot(path=str(out/"live-docente.png"))
    # Il vecchio sito non c'è
    r=ctx.request.get(site+"verifica.html");assert r.status==404,("verifica.html",r.status)
    b.close()
assert not errors,errors
assert not bad,bad
print("LIVE-OK")
