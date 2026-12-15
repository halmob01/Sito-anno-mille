"""Anno Mille, test finale dopo la partita: uno studente in classe svolge le quattro tappe (errori, aiuti, soluzione vista,
risposte aperte), le risposte arrivano al server; da un altro dispositivo ritrova risposte e commento del docente.
Supabase è simulato (nessuna richiesta esce dal computer)."""
import json, os, re, subprocess
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright, expect
base=Path(__file__).resolve().parents[1]
root=base/"dist-gioco"
assert (root/"index.html").exists(), "run node scripts/build-gioco.cjs first"
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
server=ThreadingHTTPServer(("127.0.0.1",0),partial(Quiet,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
url=f"http://127.0.0.1:{server.server_port}/"
CODE="0F1E2D3C4B5A6978"
SEED=(int(CODE[:8],16)%2147483000)+1
# Partita finita con la strategia prudente dei test (stesso seme della classe).
commands=json.loads(subprocess.check_output(["node","-e","""
const E=require('./gioco/economia.js'),C=require('./gioco/campagna.js');
let s=C.start(%d);const out=[];
while(C.current(s)){const t=C.current(s);const d=t.dilemma?t.dilemma.options.find(o=>C.optionAllowed(s,o)).id:null;const list=C.available(s,d);let best=null,bv=-Infinity;
 for(const a of list)for(const b of list){if(a.id>=b.id||a.key===b.key)continue;let r;try{r=C.preview(s,[a.id,b.id],d).result;}catch{continue;}
  const v=-r.gap*100+(a.key==='project'||b.key==='project'?10:0)+(a.id==='sell'||b.id==='sell'?2:0)+E.points(r.state)*.01;if(v>bv){bv=v;best=[a.id,b.id];}}
 out.push({ids:best,decision:d});s=C.advance(s,best,d);}
console.log(JSON.stringify(out));"""%SEED],cwd=base))
answers={};comments={};grades={}
SID="11111111-1111-4111-8111-111111111111"
def supabase(route):
    req=route.request;path=req.url.split(".supabase.co",1)[1];body=json.loads(req.post_data or "null")
    reply=lambda data,status=200:route.fulfill(status=status,content_type="application/json",body=json.dumps(data))
    if path.startswith("/rest/v1/rpc/classroom_check"):return reply(True)
    if path.startswith("/rest/v1/rpc/classroom_standing"):return reply(None)
    if path.startswith("/rest/v1/rpc/classroom_submit"):return reply(True)
    if path.startswith("/rest/v1/rpc/classroom_save_game"):return reply(True)
    if path.startswith("/rest/v1/rpc/classroom_load_game"):return reply(None)
    # area docente
    if path.startswith("/auth/v1/token"):return reply({"access_token":"tok"})
    if path.startswith("/rest/v1/classroom_teachers"):return reply([{"user_id":"u"}])
    if path.startswith("/rest/v1/classroom_sessions"):return reply([{"id":SID,"label":"3C — Anno Mille","created_at":"2026-01-01T00:00:00Z","expires_at":"2100-01-01T00:00:00+00:00","closed_at":None}])
    if path.startswith("/rest/v1/classroom_session_codes"):return reply([{"session_id":SID,"code":CODE}])
    if re.match(r"/rest/v1/classroom_(classes|class_sessions|class_students|results)",path):return reply([])
    if path.startswith("/rest/v1/rpc/anno_mille_test_teacher"):
        assert req.headers.get("authorization")=="Bearer tok" and body["p_data"]["id"]==SID
        op=body["p_op"]
        if op=="answers":return reply({"ok":True,"rows":[{"player":p,"alias":"Lupo","answers":{k:{**{x:v[x] for x in ("answer","correct","attempts","solutionSeen")},"at":"2026-12-15T10:00:00Z"} for k,v in m.items()},"grades":grades.get(p,{})} for p,m in answers.items()]})
        if op=="grade":grades.setdefault(body["p_data"]["player"],{})[body["p_data"]["item"]]={"grade":body["p_data"]["grade"],"comment":body["p_data"]["comment"]};return reply({"ok":True})
        if op=="clear":answers.clear();grades.clear();return reply({"ok":True})
    if path.startswith("/rest/v1/rpc/anno_mille_test"):
        assert body["p_code"]==CODE
        mine=answers.setdefault(body["p_player"],{})
        if body["p_op"]=="load":return reply({"ok":True,"answers":{k:{x:v[x] for x in ("answer","correct","attempts","solutionSeen")} for k,v in mine.items()},"comments":comments})
        d=body["p_data"];assert d["alias"]=="Lupo";old=mine.get(d["item"],{})
        mine[d["item"]]={**d,"attempts":max(d["attempts"],old.get("attempts",0)),"solutionSeen":d["solutionSeen"] or old.get("solutionSeen",False)};return reply({"ok":True})
    return reply({"error":"unexpected "+path},500)
errors=[]
def device(browser):
    ctx=browser.new_context(viewport={"width":390,"height":844},has_touch=True);ctx.route(re.compile(r"https://[a-z]+\.supabase\.co/.*"),supabase)
    page=ctx.new_page();page.on("pageerror",lambda e:errors.append(str(e)));return page
def login(page):
    page.goto(url+"#classe="+CODE)
    page.get_by_label("Pseudonimo (il tuo login)").fill("Lupo");page.get_by_label("PIN (da 4 a 6 cifre)").fill("4821")
    page.get_by_role("button",name="Entra in classe").click()
    expect(page.locator(".class-box")).to_contain_text("In classe come Lupo")
def item(page,id):return page.locator(f'[data-item="{id}"]')
def sort(page,id,groups):
    box=item(page,id)
    for text,group in groups:
        box.locator(".sort-card",has_text=text).click();box.get_by_role("button",name="Metti in: "+group).click()
    box.get_by_role("button",name="Controlla").click()
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(headless=True,executable_path=os.environ.get("PW_CHROME") or None)
        a=device(browser);login(a)
        a.evaluate("([k,v])=>localStorage.setItem(k,v)",["anno-mille:gioco:v1",json.dumps({"version":1,"seed":SEED,"commands":commands})])
        a.reload()
        a.get_by_role("button",name=re.compile("Continua|Riprendi|Inizia")).first.click()
        expect(a.locator(".test-box")).to_contain_text("Le risposte arrivano al docente")
        a.get_by_role("button",name="Inizia il test finale").click()
        # Tappa 1: diario e domanda personale (prima sbagliata, poi giusta)
        expect(a.locator(".test-final h1")).to_have_text("La tua partita")
        expect(item(a,"T1.0").locator("tr")).to_have_count(7)
        expect(item(a,"T1.0").locator("th").nth(4)).to_have_text("Rango")
        tw=a.evaluate("()=>{const w=document.querySelector('.test-diary');return [w.scrollWidth,w.clientWidth]}")
        assert tw[0]<=tw[1],tw  # la tabella sta nello schermo del telefono
        expect(item(a,"R1")).to_have_count(0)  # la domanda aperta arriva dopo
        right=a.evaluate("""()=>{const F=window.AnnoMilleTestFinale,s=window.AnnoMilleApp.state(),E=window.AnnoMilleEconomia;
          const p=window.AnnoMilleClasse.player();const g=F.growth(F.diary(s.history,E.initial(),e=>E.rank(e).id),p.player+':T1.1');return F.CHAPTER_NAMES[g.answer];}""")
        opts=item(a,"T1.1").locator(".option")
        expect(opts).to_have_count(3)
        wrong=[t for t in opts.all_inner_texts() if t.strip()!=right][0].strip()
        item(a,"T1.1").get_by_role("button",name=wrong).click()
        expect(item(a,"T1.1")).to_contain_text("Non ancora.")
        item(a,"T1.1").get_by_role("button",name=right,exact=True).click()
        expect(item(a,"T1.1")).to_contain_text("Giusto.")
        expect(item(a,"T1.1")).to_contain_text("gli abitanti sono passati da")
        if os.environ.get("SHOTS"):a.screenshot(path=os.environ["SHOTS"]+"/t1.png",full_page=True)
        item(a,"R1").locator("textarea").fill("Ho costruito il mulino: il grano è aumentato e la gente è cresciuta.")
        item(a,"R1").get_by_role("button",name="Salva la risposta").click()
        a.get_by_role("button",name="Vai alla tappa 2: Dal campo alla città").click()
        # Tappa 2: catena (prima con una tessera in più), previsione con soluzione vista, errore nella frase
        T=item(a,"T2.1")
        # Controlla sempre attivo: con tutte le 8 tessere spiega che due non servono, senza contare un tentativo
        for c in T.locator(".chain-pool .chain-card").all_inner_texts():T.locator(".chain-pool .chain-card",has_text=c[:25]).first.click()
        expect(T.locator(".chain-seq li")).to_have_count(8)
        T.get_by_role("button",name="Controlla").click()
        expect(T).to_contain_text("Hai messo 8 tessere, ma ne servono 6")
        T.get_by_role("button",name="Ricomincia").click()
        T.get_by_role("button",name="Controlla").click()
        expect(T).to_contain_text("Servono 6 tessere: ne hai messe 0")
        for text in ["I campi producono più grano di prima","Più famiglie hanno da mangiare","Avanza grano oltre","Il grano in più si vende","Il signore toglie il tributo","Il villaggio si riempie"]:
            T.locator(".chain-pool .chain-card",has_text=text).click()
        T.get_by_role("button",name="Controlla").click()
        expect(T).to_contain_text("Non ancora.")
        if os.environ.get("SHOTS"):a.screenshot(path=os.environ["SHOTS"]+"/t2-chain.png",full_page=True)
        T.get_by_role("button",name="Ricomincia").click()
        for text in ["I campi producono più grano di prima","Avanza grano oltre","Più famiglie hanno da mangiare","Alcuni lasciano i campi","Il grano in più si vende","Il villaggio si riempie"]:
            T.locator(".chain-pool .chain-card",has_text=text).click()
        T.get_by_role("button",name="Controlla").click()
        expect(T).to_contain_text("Giusto.")
        item(a,"T2.2").get_by_role("button",name=re.compile("vende molto grano")).click()
        expect(item(a,"T2.2")).to_contain_text("quanto grano resta da vendere")
        item(a,"T2.2").get_by_role("button",name="Mostra la soluzione").click()
        expect(item(a,"T2.2")).to_contain_text("Ecco la soluzione.")
        E3=item(a,"T2.3")
        E3.get_by_role("button",name="Dopo il Mille").click();E3.get_by_role("button",name="alcuni possono fare altri mestieri").click()
        expect(E3).to_contain_text("un’altra")
        E3.get_by_role("button",name="tutti continuano a fare i contadini").click();E3.get_by_role("button",name="alcuni possono fare altri mestieri").click()
        expect(E3).to_contain_text("Giusto.")
        item(a,"R2").locator("textarea").fill("Più grano, più persone, si vende il grano in più, nascono i mestieri, poi la città.")
        item(a,"R2").get_by_role("button",name="Salva la risposta").click()
        a.get_by_role("button",name="Vai alla tappa 3: Dare un nome").click()
        item(a,"T3.1").get_by_role("button",name=re.compile("quasi solo quello")).click()
        expect(item(a,"T3.1")).to_contain_text("autosussistenza")
        expect(item(a,"T3.3")).to_have_count(0)  # le parole compaiono solo dopo lo smistamento
        P="Economia di autosussistenza (prima del Mille)";D="Economia che cresce (dopo il Mille)"
        item(a,"T3.2").get_by_role("button",name="Controlla").click()
        expect(item(a,"T3.2")).to_contain_text("Mancano 7 frasi")
        sort(a,"T3.2",[("Quasi tutto si produce",P),("Le fiere",D),("poche monete",P),("Fabbri",D),("uomini e donne",P),("Le città crescono",P),("metà dei campi",P)])
        expect(item(a,"T3.2")).to_contain_text("Una frase è nel gruppo sbagliato.")
        if os.environ.get("SHOTS"):a.screenshot(path=os.environ["SHOTS"]+"/t3-sort.png",full_page=True)
        sort(a,"T3.2",[("Le città crescono",D)])
        expect(item(a,"T3.2")).to_contain_text("Giusto.")
        expect(item(a,"T3.3")).to_contain_text("Divisione del lavoro")
        a.get_by_role("button",name="Vai alla tappa 4: Un caso nuovo").click()
        item(a,"T4.1").get_by_role("button",name=re.compile("Il pane costa di più")).click()
        G="Solo nel gioco";H="Anche nella storia"
        sort(a,"T4.2",[("sacchi esatti",G),("botteghe",H),("obiettivo",G),("rotazione",H),("Mercati e fiere",H),("due ordini",G)])
        expect(item(a,"T4.2")).to_contain_text("Giusto.")
        item(a,"R3").locator("textarea").fill("Nel 1000 tutti coltivano. Poi i campi rendono di più, avanza grano, si vende, nascono i mestieri e la città. Nella mia partita il mulino ha aiutato.")
        item(a,"R3").get_by_role("button",name="Salva la risposta").click()
        expect(item(a,"T4.3")).to_contain_text("comuni")
        expect(a.locator(".test-foot")).to_contain_text("Hai finito il test")
        if os.environ.get("SHOTS"):a.screenshot(path=os.environ["SHOTS"]+"/student-end.png",full_page=True)
        # Si torna indietro e si cambia una risposta già data: le domande dopo restano visibili
        a.get_by_role("button",name="← Tappa precedente: Dare un nome").click()
        expect(a.locator("h1")).to_have_text("Dare un nome")
        item(a,"T3.1").get_by_role("button",name="Cambia la risposta").click()
        expect(item(a,"T3.1")).to_contain_text("Stai cambiando la risposta")
        expect(item(a,"T3.3")).to_contain_text("Divisione del lavoro")
        expect(a.get_by_role("button",name="Vai alla tappa 4: Un caso nuovo")).to_be_visible()
        item(a,"T3.1").get_by_role("button",name="Annulla: tieni la risposta di prima").click()
        expect(item(a,"T3.1")).to_contain_text("Giusto.")
        item(a,"T3.2").get_by_role("button",name="Cambia la risposta").click()
        sort(a,"T3.2",[("Le fiere",P)])
        expect(item(a,"T3.2")).to_contain_text("Una frase è nel gruppo sbagliato.")
        sort(a,"T3.2",[("Le fiere",D)])
        expect(item(a,"T3.2")).to_contain_text("Giusto.")
        a.get_by_role("button",name="← Tappa precedente: Dal campo alla città").click()
        T=item(a,"T2.1");T.get_by_role("button",name="Cambia la risposta").click()
        expect(T.locator(".chain-seq .chain-card")).to_have_count(6)
        T.get_by_role("button",name="Togli l’ultima").click()
        expect(T).to_contain_text("Tessere nella catena: 5 di 6")
        T.get_by_role("button",name="Annulla: tieni la risposta di prima").click()
        expect(T).to_contain_text("Giusto.")
        a.get_by_role("button",name="Vai alla tappa 3: Dare un nome").click()
        a.get_by_role("button",name="Vai alla tappa 4: Un caso nuovo").click()
        expect(a.locator(".test-foot")).to_contain_text("Hai finito il test")
        a.wait_for_timeout(300)
        mine=list(answers.values())[0]
        assert sorted(mine)==sorted(["T1.1","R1","T2.1","T2.2","T2.3","R2","T3.1","T3.2","T4.1","T4.2","R3"]),sorted(mine)
        assert mine["T1.1"]["attempts"]==2 and mine["T1.1"]["correct"] is True and not mine["T1.1"]["solutionSeen"]
        assert mine["T2.2"]["solutionSeen"] is True and mine["T2.1"]["attempts"]==2 and mine["T3.2"]["attempts"]==4
        assert mine["R1"]["answer"].startswith("Ho costruito") and mine["R1"]["correct"] is None
        # Altro dispositivo: risposte ritrovate dal server e commento del docente visibile
        comments["R1"]="Bene il mulino: spiega anche perché la gente cresce."
        b=device(browser);login(b)
        b.evaluate("([k,v])=>localStorage.setItem(k,v)",["anno-mille:gioco:v1",json.dumps({"version":1,"seed":SEED,"commands":commands})])
        b.reload();b.get_by_role("button",name=re.compile("Continua|Riprendi|Inizia")).first.click()
        b.get_by_role("button",name="Inizia il test finale").click()
        expect(item(b,"R1").locator(".teacher-comment")).to_contain_text("spiega anche perché")
        expect(item(b,"R1").locator("textarea")).to_have_value(re.compile("Ho costruito"))
        expect(b.locator(".test-stages .is-done")).to_have_count(4)
        # Docente: risposte, voto e commento, CSV per studente e per risposta, PDF (stampa) con una pagina per studente
        t=device(browser)
        t.add_init_script("window.print=()=>{window.__printed=(window.__printed||0)+1}")
        t.goto(url+"docente.html")
        t.get_by_label("Email").fill("prof@example.org");t.get_by_label("Password",exact=True).fill("password123")
        t.get_by_role("button",name="Accedi").click()
        expect(t.locator("#sessions option")).to_have_count(1)
        t.get_by_role("button",name="Carica le risposte").click()
        expect(t.locator("#test-status")).to_contain_text("1 studente ha risposto")
        row=t.locator("#test-rows tr").first
        expect(row).to_contain_text("Lupo");expect(row).to_contain_text("3/3")
        d=t.locator("#test-students details").first;d.locator("summary").click()
        expect(d).to_contain_text("T2.2 · Il mercante e il villaggio senza grano in più: soluzione vista")
        expect(d).to_contain_text("T1.1 · Capitolo con più nuovi abitanti: giusta al 2° tentativo")
        expect(d).to_contain_text("Ho costruito il mulino")
        d.get_by_label("Voto R1 Lupo").fill("7");d.get_by_label("Commento R1 Lupo").fill("Bene; collega meglio i passi.")
        d.locator(".open-answer").first.get_by_role("button",name="Salva").click()
        expect(t.locator("#test-status")).to_contain_text("Salvato R1 di Lupo")
        if os.environ.get("SHOTS"):t.screenshot(path=os.environ["SHOTS"]+"/teacher.png",full_page=True)
        assert list(grades.values())[0]["R1"]=={"grade":"7","comment":"Bene; collega meglio i passi."}
        with t.expect_download() as dl:t.get_by_role("button",name="CSV per studente").click()
        text=Path(dl.value.path()).read_text(encoding="utf-8-sig")
        assert text.splitlines()[0].startswith('"Studente";"Tappa 1"') and '"Lupo"' in text and '"7"' in text and "Ho costruito il mulino" in text, text[:400]
        with t.expect_download() as dl:t.get_by_role("button",name="CSV per risposta").click()
        lines=Path(dl.value.path()).read_text(encoding="utf-8-sig").splitlines()
        assert len(lines)==12 and any('"T2.2"' in l and '"soluzione vista"' in l for l in lines), lines[:3]
        t.get_by_role("button",name="PDF per studente").click()
        t.wait_for_function("window.__printed===1")
        expect(t.locator("#cards .report-student")).to_have_count(1)
        expect(t.locator("#cards .report-student")).to_contain_text("Voto: 7")
        expect(t.locator("#cards .report-student")).to_contain_text("Dal campo alla città")
        if os.environ.get("SHOTS"):t.emulate_media(media="print");t.screenshot(path=os.environ["SHOTS"]+"/teacher-pdf.png",full_page=True);t.emulate_media(media="screen")
        t.get_by_role("button",name="Cancella le risposte di questa sessione").click()
        t.get_by_role("button",name="Tocca di nuovo per cancellare tutte le risposte").click()
        expect(t.locator("#test-status")).to_contain_text("cancellate")
        assert not answers
        browser.close()
finally:
    server.shutdown()
assert not errors, errors
print("TEST-FINALE-OK")
