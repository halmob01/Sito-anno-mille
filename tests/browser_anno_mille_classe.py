"""Anno Mille in classe: QR del docente, ingresso studente dal link, stesso seme per tutti, punteggio inviato una volta.
Supabase è simulato: nessuna richiesta esce dal computer."""
import json, os, re
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright, expect
root=Path(__file__).resolve().parents[1]/"dist-gioco"
out=Path(__file__).resolve().parents[1]/"visual-review"
out.mkdir(exist_ok=True)
assert (root/"docente.html").exists(), "run node scripts/build-gioco.cjs first"
server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
url=f"http://127.0.0.1:{server.server_port}/"
import hashlib, uuid
calls=[];sessions=[];classes=[];links=[];standing_on=[True];roster=[];codes=[];created_code=[]
def pid(code,alias,secret):
    b=bytearray(hashlib.sha256("|".join(["anno-mille",code,alias.strip().lower(),secret.lower()]).encode()).digest()[:16]);b[6]=(b[6]&0x0f)|0x40;b[8]=(b[8]&0x3f)|0x80
    h=bytes(b).hex();return f"{h[:8]}-{h[8:12]}-{h[12:16]}-{h[16:20]}-{h[20:]}"
def supabase(route):
    req=route.request;path=req.url.split(".supabase.co",1)[1];body=json.loads(req.post_data or "null")
    calls.append((req.method,path.split("?")[0],body))
    reply=lambda data,status=200:route.fulfill(status=status,content_type="application/json",body=json.dumps(data))
    if path.startswith("/auth/v1/token"):return reply({"access_token":"tok"})
    if path.startswith("/rest/v1/classroom_teachers"):return reply([{"user_id":"u"}])
    if path.startswith("/rest/v1/classroom_classes"):
        if req.method=="POST":
            if any(c["name"]==body["name"] for c in classes):return reply({"code":"23505"},409)
            classes.append({"id":"c%d"%(len(classes)+1),"name":body["name"],"archived_at":None});return reply([classes[-1]],201)
        if req.method=="PATCH":
            cid=path.split("id=eq.")[1];[c.update(archived_at=body["archived_at"]) for c in classes if c["id"]==cid];return route.fulfill(status=204)
        return reply(classes)
    if path.startswith("/rest/v1/classroom_class_students"):
        if req.method=="POST":
            for b in body:
                if any(r["class_id"]==b["class_id"] and r["alias"].lower()==b["alias"].lower() for r in roster):return reply({"code":"23505"},409)
            for b in body:roster.append({"id":"st%d"%(len(roster)+1),"class_id":b["class_id"],"alias":b["alias"],"ticket":str(uuid.uuid4())})
            roster.sort(key=lambda r:r["alias"])
            return route.fulfill(status=201)
        if req.method=="DELETE":
            sid=path.split("id=eq.")[1];roster[:]=[r for r in roster if r["id"]!=sid];return route.fulfill(status=204)
        return reply(roster)
    if path.startswith("/rest/v1/classroom_session_codes"):
        if req.method=="POST":codes.append(body);return route.fulfill(status=201)
        return reply(codes)
    if path.startswith("/rest/v1/classroom_class_sessions"):
        if req.method=="POST":links.append(body);return route.fulfill(status=204)
        return reply(links)
    if path.startswith("/rest/v1/classroom_sessions") and req.method=="POST":
        # nessuna durata dal sito: il database porta la sessione al 2100 (supabase/anno-mille-no-expiry.sql)
        assert body["game_key"]=="anno-mille" and body["max_score"]==100 and body["join_code_hash"].startswith("\\x") and "expires_at" not in body
        row={"id":"s%d"%(len(sessions)+1),"label":body["label"],"created_at":"2026-01-01T00:%02d:00Z"%len(sessions),"expires_at":"2100-01-01T00:00:00+00:00","closed_at":None}
        sessions.insert(0,row);return reply([row],201)
    if path.startswith("/rest/v1/classroom_sessions"):
        assert "game_key=eq.anno-mille" in path
        return reply(sessions)
    if path.startswith("/rest/v1/classroom_results"):return reply(([{"player_id":pid(created_code[0],roster[0]["alias"],roster[0]["ticket"]),"pseudonym":roster[0]["alias"],"score":55,"received_at":"x"}] if roster and created_code else [])+[{"pseudonym":"Lupo","score":71,"received_at":"x"},{"pseudonym":"Volpe","score":64,"received_at":"x"}])
    if path.startswith("/rest/v1/rpc/classroom_check"):
        assert body["p_game"]=="anno-mille";return reply(True)
    if path.startswith("/rest/v1/rpc/classroom_submit"):
        assert body["p_game"]=="anno-mille" and 0<=body["p_score"]<=100 and body["p_alias"]=="Lupo"
        return reply(True)
    if path.startswith("/rest/v1/rpc/classroom_standing"):
        assert body["p_game"]=="anno-mille" and set(body)=={"p_code","p_game","p_player"}
        if not standing_on[0]:return reply({"message":"function not found"},404)
        return reply({"total":3,"position":2,"score":body.get("score",64),"podium":[{"rank":1,"alias":"Volpe","score":90},{"rank":2,"alias":"Lupo","score":64},{"rank":3,"alias":"Orso","score":40}],"open":True})
    return reply({"error":"unexpected "+path},500)
FINISH="""seed=>{const C=AnnoMilleCampagna;let s=C.start(seed);const commands=[];
 while(C.current(s)){const t=C.current(s);const d=t.dilemma?t.dilemma.options.find(o=>C.optionAllowed(s,o)).id:null;const list=C.available(s,d);
  const a=list.find(o=>o.key==='project')??list.find(o=>o.key==='community'&&o.id!=='corvee');const b=list.find(o=>o.key!==a.key&&(o.id==='sell'||o.key==='grain'))??list.find(o=>o.key!==a.key);
  commands.push({ids:[a.id,b.id],decision:d});s=C.advance(s,[a.id,b.id],d);}
 localStorage.setItem('anno-mille:gioco:v1',JSON.stringify({version:1,seed,commands}));return C.score(s).total;}"""
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(headless=True,executable_path=os.environ.get("PW_CHROME") or None)
        ctx=browser.new_context(viewport={"width":1100,"height":900},permissions=["clipboard-read","clipboard-write"])
        ctx.route(re.compile(r"https://[a-z]+\.supabase\.co/.*"),supabase)
        errors=[]
        # Docente: accesso, sessione, QR, classifica
        t=ctx.new_page();t.on("pageerror",lambda e:errors.append(str(e)))
        t.goto(url+"docente.html")
        t.get_by_label("Email").fill("prof@example.org");t.get_by_label("Password").fill("segreta1")
        t.get_by_role("button",name="Accedi").click()
        expect(t.locator("#teacher-area")).to_be_visible()
        # Classi: ogni classe nasce con il suo QR permanente (sessione senza scadenza collegata alla classe)
        t.get_by_label("Nuova classe").fill("2B");t.get_by_role("button",name="Aggiungi la classe").click()
        expect(t.locator("#teacher-status")).to_contain_text("Classe 2B aggiunta, con il suo QR")
        expect(t.locator("#class-list li")).to_contain_text("2B — 1 sessione")
        expect(t.locator("#class-access #class-qr svg")).to_be_visible()
        assert links==[{"session_id":"s1","class_id":"c1"}], links
        assert len(codes)==1 and codes[0]["session_id"]=="s1", codes
        created_code.append(codes[0]["code"])
        link=url+"index.html#classe="+codes[0]["code"]
        expect(t.locator("#class-code")).to_have_text("Codice: "+"-".join(re.findall(".{4}",codes[0]["code"])))
        t.get_by_label("Nuova classe").fill("2B");t.get_by_role("button",name="Aggiungi la classe").click()
        expect(t.locator("#teacher-status")).to_have_text("Esiste già una classe con questo nome.")
        t.get_by_label("Nuova classe").fill("3C");t.get_by_role("button",name="Aggiungi la classe").click()
        expect(t.locator("#class-list li")).to_have_count(2)
        expect(t.locator("#roster-class option:checked")).to_have_text("3C")
        expect(t.locator("#class-list li").nth(1)).to_contain_text("3C — 1 sessione")
        assert len(codes)==2 and links[1]=={"session_id":"s2","class_id":"c2"}, links
        # Studenti della classe: aggiunta (doppioni e troppo lunghi respinti), QR personale, stato, rimozione
        t.locator("#roster-class").select_option(label="2B")
        expect(t.locator("#class-code")).to_contain_text(codes[0]["code"][:4])
        t.locator("#student-add textarea").fill("Orso, Gufo\nOrso\nuno-pseudonimo-molto-troppo-lungo")
        t.get_by_role("button",name="Aggiungi alla classe").click()
        expect(t.locator("#teacher-status")).to_contain_text("Troppo lunghi")
        t.locator("#student-add textarea").fill("Orso, Gufo\nOrso")
        t.get_by_role("button",name="Aggiungi alla classe").click()
        expect(t.locator("#roster li")).to_have_count(2)
        t.locator("#student-add textarea").fill("Orso")
        t.get_by_role("button",name="Aggiungi alla classe").click()
        expect(t.locator("#teacher-status")).to_have_text("Sono già tutti nella classe.")
        expect(t.locator("#roster li").first).to_contain_text("Gufo")
        t.locator("#refresh").click()
        expect(t.locator("#roster li").first).to_contain_text("non ancora")
        t.locator("#roster li").first.get_by_role("button",name="QR").click()
        expect(t.locator("#roster li").first.locator(".roster-qr svg")).to_be_visible()
        # tutti i link insieme, una riga per studente
        t.get_by_role("button",name="Copia tutti i link").click()
        expect(t.locator("#teacher-status")).to_contain_text("2 link copiati")
        copied=t.evaluate("()=>navigator.clipboard.readText()").split("\n")
        assert len(copied)==3 and copied[1].startswith("Gufo: "+link+"&codice=Gufo&chiave=") and copied[2].startswith("Orso: "), copied
        # stampa della scheda singola: una sola scheda, con QR e link
        t.evaluate("()=>{window.print=()=>{window.__printed=document.querySelectorAll('#cards .card').length;}}")
        t.locator("#roster li").first.get_by_role("button",name="Stampa").click()
        t.wait_for_function("()=>window.__printed===1")
        expect(t.locator("#cards .card svg")).to_have_count(1)
        assert "chiave=" in t.locator("#cards .card-link").text_content()
        # elenco unico dei link: una riga per studente
        t.evaluate("()=>{window.__printed=0;window.print=()=>{window.__printed=document.querySelectorAll('#cards li').length;}}")
        t.get_by_role("button",name="Stampa l'elenco dei link").click()
        t.wait_for_function("()=>window.__printed===2")
        expect(t.locator("#cards li").first).to_contain_text("Gufo")
        assert t.locator("#cards li .card-link").first.text_content().count("chiave=")==1
        # lo studente Gufo ha finito: il suo stato lo mostra, calcolato con la stessa identità del gioco
        t.locator("#sessions").select_option("s1")
        t.locator("#refresh").click()
        expect(t.locator("#roster li").first).to_contain_text("ha finito: 55 punti")
        # il link personale entra con un tocco, senza PIN; sul computer condiviso il link di un compagno lo sostituisce
        gufo=next(r for r in roster if r["alias"]=="Gufo");orso=next(r for r in roster if r["alias"]=="Orso")
        kc=browser.new_context(viewport={"width":1024,"height":768});kc.route(re.compile(r"https://[a-z]+\.supabase\.co/.*"),supabase)
        k=kc.new_page();k.on("pageerror",lambda e:errors.append(str(e)))
        k.goto(link+"&codice=Gufo&chiave="+gufo["ticket"])
        expect(k.locator(".class-box")).to_contain_text("Entri come Gufo")
        k.get_by_role("button",name="Entra in classe").click()
        expect(k.locator(".class-box")).to_contain_text("In classe come Gufo")
        assert k.evaluate("()=>JSON.parse(localStorage.getItem('anno-mille:classe:v1')).player")==pid(codes[0]["code"],"Gufo",gufo["ticket"])
        k.goto("about:blank");k.goto(link+"&codice=Orso&chiave="+orso["ticket"])
        expect(k.locator(".class-box.is-join")).to_contain_text("Entri come Orso")
        expect(k.locator(".class-box.is-join")).to_contain_text("era entrato Gufo")
        k.get_by_role("button",name="Entra in classe").click()
        expect(k.locator(".class-box")).to_contain_text("In classe come Orso")
        assert k.evaluate("()=>JSON.parse(localStorage.getItem('anno-mille:classe:v1')).player")==pid(codes[0]["code"],"Orso",orso["ticket"])
        kc.close()
        # rimozione con doppio tocco
        t.locator("#roster li").nth(1).get_by_role("button",name="Rimuovi").click()
        t.locator("#roster li").nth(1).get_by_role("button",name="Tocca di nuovo").click()
        expect(t.locator("#roster li")).to_have_count(1)
        t.locator("#student-add textarea").fill("Orso");t.get_by_role("button",name="Aggiungi alla classe").click()
        expect(t.locator("#roster li")).to_have_count(2)
        expect(t.locator("#sessions optgroup").first).to_have_attribute("label","2B")
        assert re.search(r"/index\.html#classe=[A-F0-9]{16}$",link),link
        expect(t.locator("#rank tr")).to_have_count(3)
        expect(t.locator("#rank tr").nth(1)).to_contain_text("Lupo")
        t.screenshot(path=str(out/"anno-mille-docente.png"),full_page=True)
        # classe creata prima di questa versione, senza sessione: un pulsante attiva QR e link, e anche Link li crea da solo
        classes.append({"id":"c9","name":"4D","archived_at":None});roster.append({"id":"st99","class_id":"c9","alias":"Aquila","ticket":str(uuid.uuid4())})
        t.locator("#refresh").click();t.locator("#roster-class").select_option(label="4D")
        expect(t.locator("#class-activate-box")).to_be_visible();expect(t.locator("#class-access")).to_be_hidden()
        n=len(codes)
        t.locator("#roster li").first.get_by_role("button",name="Link").click()
        expect(t.locator("#teacher-status")).to_have_text("Link di Aquila copiato.")
        assert len(codes)==n+1 and links[-1]["class_id"]=="c9"
        expect(t.locator("#class-access #class-qr svg")).to_be_visible()
        assert t.evaluate("()=>navigator.clipboard.readText()")==url+"index.html#classe="+codes[-1]["code"]+"&codice=Aquila&chiave="+roster[-1]["ticket"]
        # archivio
        t.locator("#roster-class").select_option(label="2B")
        t.get_by_role("button",name="Archivia").first.click()
        expect(t.locator("#class-list li")).to_have_count(2)
        t.get_by_label("Mostra anche le classi archiviate").check()
        expect(t.locator("#class-list li").first).to_contain_text("2B — 1 sessione (archiviata)")
        # nuova sessione facoltativa dal modulo: QR della sessione
        t.locator("#class-select").select_option(label="3C")
        t.get_by_label("Nome della sessione").fill("Lezione 2")
        t.get_by_role("button",name="Crea sessione e mostra il QR").click()
        expect(t.locator("#session-qr svg")).to_be_visible()
        assert sessions[0]["label"]=="3C — Lezione 2"
        code=link.split("classe=")[1]
        # Studente dal QR (telefono): il codice arriva già compilato, solo lo pseudonimo
        phone=browser.new_context(viewport={"width":390,"height":844},has_touch=True);phone.route(re.compile(r"https://[a-z]+\.supabase\.co/.*"),supabase)
        s=phone.new_page();s.on("pageerror",lambda e:errors.append(str(e)))
        s.goto(link)
        assert "classe=" not in s.url
        expect(s.locator(".class-box.is-join")).to_be_visible()
        expect(s.locator(".class-box.is-join")).to_contain_text(code[:4]+"-")
        s.screenshot(path=str(out/"anno-mille-ingresso-classe.png"))
        # PIN non valido: nessuna richiesta di ingresso
        s.get_by_label("Pseudonimo (il tuo login)").fill("Lupo");s.get_by_label("PIN (da 4 a 6 cifre)").fill("12")
        s.get_by_role("button",name="Entra in classe").click()
        expect(s.locator(".class-status")).to_have_text("Il PIN deve avere da 4 a 6 cifre.")
        s.get_by_label("PIN (da 4 a 6 cifre)").fill("4821")
        s.get_by_role("button",name="Entra in classe").click()
        expect(s.locator(".class-box")).to_contain_text("In classe come Lupo")
        seed=s.evaluate("()=>AnnoMilleApp.state().seed")
        assert seed==int(code[:8],16)%2147483000+1, seed
        # Stesso pseudonimo e PIN su un altro dispositivo = stessa identità; PIN diverso = identità diversa
        def player_of(alias,pin):
            d=browser.new_context(viewport={"width":390,"height":844});d.route(re.compile(r"https://[a-z]+\.supabase\.co/.*"),supabase)
            q=d.new_page();q.goto(link)
            q.get_by_label("Pseudonimo (il tuo login)").fill(alias);q.get_by_label("PIN (da 4 a 6 cifre)").fill(pin)
            q.get_by_role("button",name="Entra in classe").click()
            expect(q.locator(".class-box")).to_contain_text("In classe come")
            who=q.evaluate("()=>JSON.parse(localStorage.getItem('anno-mille:classe:v1')).player")
            assert "4821" not in q.evaluate("()=>JSON.stringify(localStorage)")
            d.close();return who
        mine=s.evaluate("()=>JSON.parse(localStorage.getItem('anno-mille:classe:v1')).player")
        assert player_of("Lupo","4821")==mine and player_of("lupo","4821")==mine
        assert player_of("Lupo","9999")!=mine
        # Partita finita (salvataggio simulato con le stesse regole): il punteggio parte da solo, una volta
        total=s.evaluate(FINISH,seed)
        s.reload()
        s.get_by_role("button",name="Continua la partita").click()
        expect(s.locator(".score-box")).to_contain_text(f"{total} su 100")
        expect(s.locator(".score-box .class-status")).to_have_text("Punteggio inviato al docente.")
        submits=[c for c in calls if c[1].endswith("classroom_submit")]
        assert len(submits)==1 and submits[0][2]["p_score"]==total, submits
        expect(s.locator(".standing-mine")).to_have_text("Sei in posizione 2 su 3")
        expect(s.locator(".podium li")).to_have_count(3)
        expect(s.locator(".podium li").first).to_have_text("1. Volpe — 90")
        s.screenshot(path=str(out/"anno-mille-punteggio-classe.png"),full_page=True)
        s.reload();s.get_by_role("button",name="Continua la partita").click()
        expect(s.locator(".score-box .class-status")).to_have_text("Punteggio inviato al docente.")
        assert len([c for c in calls if c[1].endswith("classroom_submit")])==1
        # Funzione non ancora nel database: il resto funziona e non compare nessun errore
        standing_on[0]=False
        s.reload();s.get_by_role("button",name="Continua la partita").click()
        expect(s.locator(".score-box .class-status")).to_have_text("Punteggio inviato al docente.")
        expect(s.locator(".standing")).to_be_hidden()
        standing_on[0]=True
        # Ricominciare in classe mantiene le stesse condizioni
        s.locator("#brand").click()
        s.get_by_role("button",name="Ricomincia da capo").click();s.get_by_role("button",name="Tocca di nuovo per cancellare la partita e ricominciare").click()
        assert s.evaluate("()=>AnnoMilleApp.state().seed")==seed
        expect(s.locator(".class-box")).to_contain_text(f"Punteggio già inviato: {total} su 100.")
        # Uscire dalla classe: doppio tocco
        s.get_by_role("button",name="Esci dalla classe").click();s.get_by_role("button",name="Tocca di nuovo per uscire dalla classe").click()
        expect(s.locator(".class-ask")).to_be_visible()
        assert not errors, errors
        browser.close()
finally:
    server.shutdown()
print("CLASSE-OK")
