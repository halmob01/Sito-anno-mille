"""Two independent students + teacher using a deterministic RPC test double.
This tests browser wiring, not production Supabase authorization."""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright,expect
import json
root=Path(__file__).resolve().parents[1]/"dist-preview"
server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
url=f"http://127.0.0.1:{server.server_port}/"
sessions=[];players={};fail_update=[False]
def route(r):
    req=r.request
    headers={"access-control-allow-origin":"*","access-control-allow-headers":"*","access-control-allow-methods":"GET,POST,OPTIONS"}
    if req.method=="OPTIONS":
        r.fulfill(status=204,headers=headers,body="");return
    if "/auth/v1/token" in req.url:out={"access_token":"fake-teacher"}
    elif "/classroom_teachers?" in req.url:out=[{"user_id":"teacher"}]
    elif "/auth/v1/logout" in req.url:out={}
    else:
        body=req.post_data_json;op=body["p_op"];d=body["p_data"]
        if "campaign_teacher" in req.url:
            assert req.headers.get("authorization")=="Bearer fake-teacher"
            if op=="create":
                s={"id":"s1",**d,"expires":"2099-01-01T00:00:00Z","closed":None};sessions.append(s);out={"ok":True,"id":"s1"}
            elif op=="list":out={"ok":True,"sessions":sessions}
            elif op=="board":out={"ok":True,"rows":list(players.values())}
            elif op=="pause-enrollment":sessions[0]["enrollmentOpen"]=False;out={"ok":True}
            elif op=="resume-enrollment":sessions[0]["enrollmentOpen"]=True;out={"ok":True}
            elif op=="remove-player":
                for key in list(players):
                    if players[key]["player"]==d["player"]:del players[key]
                out={"ok":True}
            elif op=="close":sessions[0]["closed"]="now";out={"ok":True}
            else:raise AssertionError(op)
        else:
            assert "authorization" not in req.headers
            s=next((x for x in sessions if x["code"]==d["code"] and not x["closed"]),None)
            if not s:out={"ok":False,"error":"session-unavailable"}
            elif op=="join":
                if d["secret"] not in players:players[d["secret"]]={"player":str(len(players)+1),"alias":d["alias"],"cycle":0,"score":0,"revision":0,"status":"joined"}
                p=players[d["secret"]];out={"ok":True,"player":p["player"],"session":s["id"],"seed":s["seed"],"revision":p["revision"]}
            elif d["secret"] not in players:out={"ok":False,"error":"not-joined"}
            elif op=="board":out={"ok":True,"rows":list(players.values())}
            elif op=="update":
                if fail_update[0]:r.fulfill(status=503,headers=headers,body="");return
                p=players[d["secret"]];assert d["revision"]>=p["revision"]
                p.update({k:d[k] for k in ("revision","cycle","score","status")});out={"ok":True}
            else:raise AssertionError(op)
    r.fulfill(status=200,headers=headers,content_type="application/json",body=json.dumps(out))
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(headless=True)
        contexts=[browser.new_context(viewport={"width":390 if i else 1280,"height":844}) for i in range(3)]
        for ctx in contexts:ctx.route("https://*.supabase.co/**",route)
        teacher,a,b=[ctx.new_page() for ctx in contexts]
        teacher.goto(url+"teacher.html")
        def login():
            teacher.locator('[name=email]').fill("teacher@example.test")
            teacher.locator('[name=password]').fill("test-only")
            teacher.get_by_role("button",name="Accedi",exact=True).click()
            expect(teacher.locator("#teacher-area")).to_be_visible()
        login()
        teacher.locator('[name=label]').fill("Prima A")
        teacher.get_by_role("button",name="Crea sessione").click()
        expect(teacher.locator("#session-qr svg")).to_be_visible()
        link=teacher.locator("#session-link").get_attribute("href")
        teacher.reload();login()
        expect(teacher.locator("#session-qr svg")).to_be_visible()
        assert teacher.locator("#session-link").get_attribute("href")==link
        for p in (a,b):
            p.goto(link);expect(p.locator("#join-alias")).to_be_visible()
            expect(p.locator("#campaign-host")).to_be_hidden()
            assert p.get_by_role("button",name="Esercitazione senza classifica").count()==0
            p.locator("#join-alias").fill("Alex")
            p.get_by_role("button",name="Entra nella partita").click()
            expect(p.get_by_role("button",name="Prova il primo raccolto")).to_be_visible()
        assert len(players)==2
        a.get_by_role("button",name="Prova il primo raccolto").click()
        expect(a.locator("#tutorial-guide")).to_be_visible()
        a.locator('[data-order="convert"]').click()
        a.locator(".field-game-harvest").click()
        expect(a.get_by_role("button",name="Inizia la campagna")).to_be_visible()
        assert all(p["revision"]==0 for p in players.values())
        a.get_by_role("button",name="Inizia la campagna").click()
        expect(a.locator('[data-stat="stock"] b')).to_have_text("10")
        b.get_by_role("button",name="Salta il tutorial").click()
        expect(b.locator("#campaign-board tbody tr")).to_have_count(2)
        expect(a.locator("#campaign-board tbody tr")).to_have_count(2)
        fail_update[0]=True
        a.locator('[data-order="convert"]').click()
        a.locator(".field-game-harvest").click()
        expect(a.locator("#campaign-board [role=status]")).to_contain_text("sincronizzazione")
        fail_update[0]=False
        a.reload()
        expect(a.locator("#campaign-board [role=status]")).to_contain_text("aggiornata")
        expect(a.locator("#campaign-board tbody tr[aria-current=true]")).to_contain_text("1001")
        teacher.locator("#refresh").click()
        expect(teacher.locator("#rank tr")).to_have_count(2)
        expect(teacher.locator("#rank")).to_contain_text("1001")
        assert len(players)==2
        for p,name in [(teacher,"docente"),(a,"studente"),(b,"omonimo")]:
            assert p.evaluate("document.documentElement.scrollWidth <= innerWidth+1")
            shots=Path("visual-review");shots.mkdir(exist_ok=True)
            p.screenshot(path=str(shots/f"v2-classroom-{name}.png"),full_page=True,animations="disabled")
        teacher.on("dialog",lambda d:d.accept())
        teacher.locator("#enrollment-toggle").click()
        expect(teacher.locator("#enrollment-note")).to_contain_text("Iscrizioni sospese")
        assert teacher.locator("#session-link").get_attribute("href")==link
        teacher.locator("#rank tr").last.get_by_role("button",name="Rimuovi",exact=False).click()
        expect(teacher.locator("#rank tr")).to_have_count(1)
        teacher.locator("#enrollment-toggle").click()
        expect(teacher.locator("#enrollment-toggle")).to_have_text("Sospendi nuove iscrizioni")
        teacher.locator("#close-session").click()
        expect(teacher.locator("#qr-panel")).to_be_hidden()
        for ctx in contexts:ctx.close()
        browser.close()
finally:server.shutdown()
