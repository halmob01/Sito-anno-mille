"""Real browser smoke test on a local server; fonts fetched from Google Fonts."""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1] / "dist"
assert (root / "index.html").is_file(), "Build the distribution first: node scripts/build-site.cjs"
server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(root)))
Thread(target=server.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{server.server_port}"
try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(headless=True)
        for width, height in [(390, 844), (1280, 900)]:
            context = browser.new_context(viewport={"width": width, "height": height})
            page = context.new_page()
            shots = Path("visual-review")
            shots.mkdir(exist_ok=True)
            def capture(name):
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1"), f"horizontal overflow: {width}-{name}"
                print(f"LAYOUT {width}-{name}: {page.evaluate('document.documentElement.scrollHeight')} px")
                page.screenshot(path=str(shots / f"{width}-{name}.png"), full_page=True, animations="disabled")
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.goto(url + "/index.html")
            page.evaluate("localStorage.setItem('feudo-ii-v2',JSON.stringify({...EpicaEngine.newSession(FeudoStory),eventSeed:0}))")
            page.reload()
            expect(page.locator("#map svg")).to_be_visible()
            expect(page.locator("#resources .resource")).to_have_count(4)
            expect(page.locator("#resources .feudo-glyph")).to_have_count(4)
            expect(page.locator("#chapterTrack span")).to_have_count(7)
            expect(page.locator("#chapterTrack [aria-current=step]")).to_have_text("Il feudo")
            expect(page.locator("#panel")).to_have_attribute("data-phase", "narrative")
            fonts = page.evaluate("""async () => { const result = {}; for (const [family, sample] of [["Alfa Slab One","FEUDO"],["Public Sans","Abitanti"],["Cairo","العربية"]]) { const faces = await document.fonts.load(`400 20px "${family}"`, sample); result[family] = faces.length > 0 && faces.every(f => f.status === "loaded"); } return result; }""")
            assert all(fonts.values()), f"Google Fonts not loaded: {fonts}"
            capture("01-inizio")
            page.locator("#ledger summary").click()
            expect(page.locator("#ledger")).to_have_attribute("open", "")
            before = page.evaluate("localStorage.getItem('feudo-ii-v2')")
            page.locator("#game-lang").click()
            expect(page.locator("html")).to_have_attribute("lang", "ar")
            expect(page.locator("html")).to_have_attribute("dir", "rtl")
            expect(page.locator("#panel h2")).to_contain_text("عالم أنسيلمو")
            assert page.evaluate("localStorage.getItem('feudo-ii-v2')") == before
            page.locator("#game-lang").click()
            expect(page.locator("html")).to_have_attribute("lang", "it")
            for _ in range(2):
                page.get_by_role("button", name="Prosegui", exact=True).click()
            expect(page.locator("#field-game")).to_be_visible()
            expect(page.locator("#field-game [data-order=convert]")).to_be_enabled()
            page.locator("#field-game [data-order=convert]").click()
            expect(page.locator("#field-game .field-game-fields")).to_have_attribute("data-system", "3")
            expect(page.locator("#field-game [data-order=tools]")).to_be_disabled()
            page.locator("#field-game [data-order=sell]").click()
            expect(page.locator("#field-game .field-game-count")).to_contain_text("2/2")
            page.locator("#game-lang").click()
            expect(page.locator("#field-game [data-order=convert]")).to_have_attribute("aria-pressed", "true")
            expect(page.locator("#field-game [data-order=sell]")).to_have_attribute("aria-pressed", "true")
            page.locator("#game-lang").click()
            page.locator("#field-game .field-game-harvest").click()
            expect(page.locator("#field-game .field-game-head")).to_contain_text("2 / 6")
            expect(page.locator("#field-game .field-game-result")).to_contain_text("Ultimo raccolto")
            for _ in range(5):
                page.locator("#field-game .field-game-harvest").click()
            expect(page.locator("#field-game .field-game-finish")).to_be_visible()
            page.locator("#field-game").get_by_role("button", name="Ricomincia con gli stessi imprevisti").click()
            expect(page.locator("#field-game .field-game-head")).to_contain_text("1 / 6")
            page.locator(".field-comparison summary").click()
            expect(page.locator("#year")).to_be_visible()
            expect(page.locator("#chapterTrack [aria-current=step]")).to_have_text("I campi")
            page.locator(".prediction").get_by_role("button", name="Triennale", exact=True).click()
            expect(page.locator(".prediction")).to_contain_text("Corretto.")
            expect(page.locator(".prediction button[aria-pressed=true]")).to_have_text("Triennale")
            expect(page.locator("#fields .field").first).to_have_attribute("data-crop", "Frumento")
            page.get_by_role("button", name="Anno 2", exact=True).click()
            expect(page.get_by_role("button", name="Anno 2", exact=True)).to_have_attribute("aria-pressed", "true")
            expect(page.locator("#fields .field").first).to_have_attribute("data-crop", "Maggese")
            expect(page.locator("#fields .field").nth(2)).to_have_attribute("data-crop", "Legumi")
            page.get_by_role("button", name="Anno 3", exact=True).click()
            expect(page.locator("#fields .field").first).to_have_attribute("data-crop", "Frumento")
            expect(page.locator("#fields .field").nth(2)).to_have_attribute("data-crop", "Maggese")
            capture("02-laboratorio")
            page.locator("#need").fill("70")
            expect(page.locator("#balance")).to_contain_text("mancano")
            expect(page.get_by_role("button", name="Prosegui", exact=True)).to_be_disabled()
            # New campaign: preserve the first chapter's actual economy.
            for i, orders in enumerate([["convert","sell"],["buy"],["sell"],["tools","buy"],["tools","buy"],["safe"]]):
                for order in orders:
                    page.locator(f"#field-game [data-order={order}]").click()
                page.locator("#field-game .field-game-harvest").click()
                if i == 0:
                    page.reload()
                    expect(page.locator("#field-game .field-game-head")).to_contain_text("2 / 6")
                    expect(page.locator("#turnLabel")).to_contain_text("1")
            expect(page.locator("#field-game .field-game-finish")).to_be_visible()
            expect(page.get_by_role("button", name="Prosegui", exact=True)).to_be_enabled()
            page.get_by_role("button", name="Prosegui", exact=True).click()
            expect(page.locator("#panel")).to_have_attribute("data-phase", "outcome")
            expect(page.locator("#turnLabel")).to_contain_text("6")
            expect(page.locator("#resources .resource").nth(2).locator("b")).to_have_text("20")
            expect(page.locator("#resources .resource").nth(3).locator("b")).to_have_text("72")
            assert page.evaluate("JSON.parse(localStorage.getItem('feudo-ii-v2')).decisions[0].plan.harvests.length") == 6
            heading = page.locator("#panel h2").inner_text()
            page.reload()
            expect(page.locator("#panel h2")).to_have_text(heading)
            page.get_by_role("button", name="Indietro", exact=True).click()
            expect(page.locator("#field-game .field-game-finish")).to_be_visible()
            page.get_by_role("button", name="Prosegui", exact=True).click()
            expect(page.locator("#turnLabel")).to_contain_text("6")
            # Exercise all original economic decisions with the carried state.
            for choice_id in ["attrezzi","fiera","borgo","patto"]:
                for _ in range(5):
                    if page.locator(f'.choices [data-choice="{choice_id}"]').count():
                        break
                    page.get_by_role("button", name="Prosegui", exact=True).click()
                page.locator(f'.choices [data-choice="{choice_id}"]').click()
                page.get_by_role("button", name="Conferma il piano", exact=True).click()
            for _ in range(5):
                if page.get_by_role("link", name="Attività conclusiva").count():
                    break
                page.get_by_role("button", name="Prosegui", exact=True).click()
            expect(page.locator("#turnLabel")).to_contain_text("10")
            expect(page.locator(".ending-chronicle details summary")).to_have_text("Cronaca dei 10 raccolti")
            expect(page.locator(".ending-chronicle details ol > li")).to_have_count(10)
            expect(page.locator(".legacy-item[data-achievement=food]")).to_contain_text("10 raccolti su 10")
            expect(page.locator(".legacy-item[data-achievement=craft]")).to_be_visible()
            assert not errors, errors
            # A saved legacy session at the original rotation decision still works.
            page.evaluate("let s=EpicaEngine.newSession(FeudoStory);for(let i=0;i<3;i++)s=EpicaEngine.advance(FeudoStory,s);localStorage.setItem('feudo-ii-v2',JSON.stringify({...s,eventSeed:0}))")
            page.reload()
            expect(page.locator("#panel")).to_have_attribute("data-phase", "decision")
            expect(page.locator(".challenge-card")).to_contain_text("Missione 1 / 5")
            expect(page.locator(".choice-tradeoff")).to_have_count(2)
            expect(page.locator(".council-voice")).to_have_count(2)
            expect(page.locator(".council [data-character=field]")).to_have_count(1)
            expect(page.locator(".council summary")).to_contain_text("Gisla")
            expect(page.locator(".scene-context")).not_to_have_attribute("open", "")
            capture("03-decisione")
            page.locator(".choices button:enabled").first.click()
            expect(page.locator("#panel")).to_have_attribute("data-phase", "outcome")
            expect(page.locator(".scene-context")).not_to_have_attribute("open", "")
            expect(page.locator(".outcome-numbers")).to_be_visible()
            expect(page.locator(".turn-results")).to_contain_text("Che cosa è cambiato?")
            expect(page.locator(".turn-moment").first).to_be_visible()
            expect(page.locator(".character-reaction")).to_contain_text("Gisla")
            expect(page.locator("#panel")).to_have_class("panel turn-committed")
            expect(page.locator(".turn-grid [data-change]")).to_have_count(4)
            expect(page.locator("#resources .resource-delta").first).to_be_visible()
            page.emulate_media(reduced_motion="reduce")
            assert page.locator(".turn-grid>div").first.evaluate("(e) => getComputedStyle(e).animationName") == "none"
            page.emulate_media(reduced_motion="no-preference")
            before = page.evaluate("localStorage.getItem('feudo-ii-v2')")
            page.locator("#game-lang").click()
            expect(page.locator(".outcome")).to_contain_text("تحتفظ الجماعة")
            assert page.evaluate("localStorage.getItem('feudo-ii-v2')") == before
            page.locator("#game-lang").click()
            blocked_seen = False
            operations_seen = 0
            for _ in range(25):
                if page.get_by_role("link", name="Attività conclusiva").count():
                    break
                if page.locator(".event-card").count():
                    expect(page.locator(".choices button")).to_have_count(3)
                    expect(page.locator(".event-card")).to_contain_text("Notizie dal territorio")
                if page.locator(".choices button:disabled").count():
                    if not blocked_seen:
                        capture("04-vincolo")
                    blocked_seen = True
                    expect(page.locator(".choice-blocked").first).to_contain_text("Non disponibile")
                choices = page.locator(".choices button:enabled")
                if choices.count():
                    before = page.evaluate("localStorage.getItem('feudo-ii-v2')")
                    choices.first.click()
                    if page.locator('.operation-board').count():
                        operations_seen += 1
                        expect(page.locator('.operation-preview')).to_contain_text('non ancora applicato')
                        expect(page.locator('.operation-bar')).to_be_visible()
                        expect(page.locator('.operation-preview')).to_have_class('operation-preview plan-updated')
                        expect(page.locator('.operation-intro .feudo-glyph')).to_be_visible()
                        expect(page.locator('.operation-workspace > .choices')).to_have_count(1)
                        expect(page.locator('.operation-workspace > .operation-board')).to_have_count(1)
                        expect(page.locator('.decision-references .arabic-support')).to_have_count(0)
                        if width == 390:
                            expect(page.locator('#reserve-slider') if page.locator('#reserve-slider').is_visible() else page.locator('#workers-slider') if page.locator('#workers-slider').is_visible() else page.locator('#terms-slider') if page.locator('#terms-slider').is_visible() else page.locator('#charter-request') if page.locator('#charter-request').is_visible() else page.locator('.operation-preview h4').first).to_be_focused()
                        if width >= 1200:
                            assert page.locator('.operation-workspace > .operation-board').bounding_box()['x'] > page.locator('.choices').bounding_box()['x']
                        page.get_by_role('button', name='Cambia piano', exact=True).click()
                        expect(page.locator('.choices button[aria-pressed=true]')).to_be_focused()
                        choices.first.click()
                        page.emulate_media(reduced_motion='reduce')
                        assert page.locator('.operation-bar>span').first.evaluate('(e) => getComputedStyle(e).animationName') == 'none'
                        page.emulate_media(reduced_motion='no-preference')
                        expect(page.locator('.choices button[aria-pressed=true]')).to_have_count(1)
                        assert page.evaluate("localStorage.getItem('feudo-ii-v2')") == before
                        if choices.count() > 1:
                            choices.last.click()
                            expect(choices.last).to_have_attribute('aria-pressed', 'true')
                            assert page.evaluate("localStorage.getItem('feudo-ii-v2')") == before
                            choices.first.click()
                        if width == 390:
                            assert page.evaluate('document.documentElement.scrollHeight') < 2400, 'operational page exceeds layout budget'
                        capture(f'operazione-{operations_seen}')
                        page.get_by_role('button', name='Conferma il piano', exact=True).click()
                        expect(page.locator('#panel')).to_have_attribute('data-phase', 'outcome')
                else:
                    page.get_by_role("button", name="Prosegui", exact=True).click()
            expect(page.get_by_role("link", name="Attività conclusiva")).to_be_visible()
            assert operations_seen == 4
            assert blocked_seen, "Expected at least one unavailable option in prudent trajectory"
            assert page.evaluate("JSON.parse(localStorage.getItem('feudo-ii-v2')).phase") == "end"
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1"), "horizontal overflow in game"
            expect(page.locator(".final-maps svg")).to_have_count(2)
            expect(page.locator(".ending-chronicle")).to_contain_text("Il destino della comunità")
            expect(page.locator(".legacy-panel")).to_contain_text("Traguardi della comunità")
            expect(page.get_by_role("button", name="Riprova con gli stessi imprevisti")).to_be_visible()
            page.locator(".ending-chronicle summary").click()
            expect(page.locator(".ending-chronicle ol li")).to_have_count(5)
            expect(page.locator(".final-resources")).to_contain_text("40 → 44")
            expect(page.locator(".final-resources")).not_to_contain_text("30 →")
            capture("05-finale")
            page.get_by_role("link", name="Attività conclusiva").click()
            expect(page.locator("#quiz input")).to_have_count(3)
            expect(page.locator("#laboratori")).to_be_hidden()
            expect(page.locator("#written")).to_be_hidden()
            capture("06-quiz")
            order = page.locator("#quiz input").evaluate_all("(els)=>els.map(e=>e.value)")
            page.locator("#quiz-lang").click()
            expect(page.locator("#quiz")).to_have_attribute("dir", "rtl")
            capture("07-arabo")
            assert order == page.locator("#quiz input").evaluate_all("(els)=>els.map(e=>e.value)")
            page.locator("#quiz-lang").click()
            correct = page.evaluate("FeudoQuestions[0].correct")
            wrong = (correct + 1) % 3
            page.locator(f'#quiz input[value="{wrong}"]').check()
            page.get_by_role("button", name="Controlla", exact=True).click()
            expect(page.locator("#result")).to_contain_text("Indizio:")
            page.reload()
            expect(page.locator("#result")).to_contain_text("Indizio:")
            assert order == page.locator("#quiz input").evaluate_all("(els)=>els.map(e=>e.value)")
            page.locator(f'#quiz input[value="{correct}"]').check()
            page.get_by_role("button", name="Controlla", exact=True).click()
            expect(page.locator("#result")).to_contain_text("Corretto.")
            page.get_by_role("button", name="Prosegui", exact=True).click()
            for i in range(1, 8):
                if i == 1:
                    page.get_by_role("button", name="Mostra soluzione", exact=True).click()
                    expect(page.locator("#result")).to_contain_text("Soluzione:")
                else:
                    c = page.evaluate(f"FeudoQuestions[{i}].correct")
                    page.locator(f'#quiz input[value="{c}"]').check()
                    page.get_by_role("button", name="Controlla", exact=True).click()
                page.get_by_role("button", name="Prosegui", exact=True).click()
            expect(page.locator("#result")).to_contain_text("6/8")
            page.reload()
            expect(page.locator("#result")).to_contain_text("6/8")
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1"), "horizontal overflow in quiz"
            ordering = page.locator("#laboratori section").first
            for label in ["Ottiene più raccolto del necessario", "Vende la parte del raccolto che non le serve", "Con il ricavato può procurarsi cibo al mercato", "Può lasciare parte del lavoro agricolo e aprire una bottega"]:
                ordering.get_by_role("button", name=label, exact=True).click()
            expect(ordering).to_contain_text("Corretto.")
            capture("08-ordinamento")
            ordering.get_by_role("button", name="Passa alla classificazione").click()
            classification = page.locator("#laboratori section").nth(1)
            classification.get_by_role("button", name="Mercato", exact=True).first.click()
            expect(classification).to_contain_text("Corretto:")
            capture("09-classificazione")
            classification.get_by_role("button", name="Passa alla risposta scritta").click()
            page.locator("#written-answer").fill("La famiglia compra il cibo al mercato.")
            page.reload()
            expect(page.locator("#written-answer")).to_have_value("La famiglia compra il cibo al mercato.")
            page.get_by_role("button", name="Concludi", exact=True).click()
            expect(page.locator("#written-status")).to_contain_text("Percorso concluso")
            capture("10-risposta")
            assert not errors, errors
            # A second, investment-oriented trajectory, reached by actual game choices.
            page.goto(url + "/index.html")
            page.evaluate("let s=EpicaEngine.newSession(FeudoStory);for(let i=0;i<3;i++)s=EpicaEngine.advance(FeudoStory,s);localStorage.setItem('feudo-ii-v2',JSON.stringify({...s,eventSeed:0}))")
            page.goto(url + "/index.html")
            desired = ["Organizza la rotazione triennale", "Scambia una parte con attrezzi agricoli", "Organizza un mercato vicino al villaggio", "Apri una bottega presso il mercato", "Negozia regole e tributi con il signore"]
            for label in desired:
                for _ in range(5):
                    if page.get_by_role("button", name=label, exact=True).count():
                        break
                    page.get_by_role("button", name="Prosegui", exact=True).click()
                page.get_by_role("button", name=label, exact=True).click()
                if page.locator(".operation-board").count():
                    page.get_by_role("button", name="Conferma il piano", exact=True).click()
            for _ in range(4):
                if page.get_by_role("link", name="Attività conclusiva").count():
                    break
                page.get_by_role("button", name="Prosegui", exact=True).click()
            expect(page.locator(".final-resources")).to_contain_text("40 → 48")
            expect(page.locator(".final-resources")).to_contain_text("0 → 2")
            expect(page.locator(".final-resources")).to_contain_text("0 → 89")
            expect(page.get_by_role("button", name="Prova un’altra strategia")).to_be_visible()
            expect(page.locator('.legacy-item[data-achievement=food]')).to_be_visible()
            expect(page.locator('.legacy-item[data-achievement=craft]')).to_be_visible()
            expect(page.locator('.legacy-item[data-achievement=rights]')).to_have_count(0)
            capture("11-finale-investimento")
            page.once("dialog", lambda dialog: dialog.accept())
            page.get_by_role("button", name="Riprova con gli stessi imprevisti").click()
            assert page.evaluate("JSON.parse(localStorage.getItem('feudo-ii-v2')).eventSeed") == 0
            assert page.evaluate("JSON.parse(localStorage.getItem('feudo-ii-v2')).decisions.length") == 0
            # Adjustable allocation is a committed economic decision.
            page.evaluate("let s=EpicaEngine.newSession(FeudoStory);for(let i=0;i<3;i++)s=EpicaEngine.advance(FeudoStory,s);localStorage.setItem('feudo-ii-v2',JSON.stringify({...s,eventSeed:0}))")
            page.goto(url + "/index.html")
            for label in desired[:2]:
                for _ in range(5):
                    if page.get_by_role("button", name=label, exact=True).count():
                        break
                    page.get_by_role("button", name="Prosegui", exact=True).click()
                page.get_by_role("button", name=label, exact=True).click()
            slider = page.locator("#reserve-slider")
            expect(slider).to_be_visible()
            before = page.evaluate("localStorage.getItem('feudo-ii-v2')")
            slider.press("End")
            expect(page.get_by_role("button", name="Conferma il piano", exact=True)).to_be_disabled()
            slider.press("Home")
            slider.press("ArrowRight")
            slider.press("ArrowRight")
            expect(slider).to_have_value("2")
            page.locator("#game-lang").click()
            expect(page.locator("#reserve-slider")).to_have_value("2")
            expect(page.locator("html")).to_have_attribute("dir", "rtl")
            page.locator("#game-lang").click()
            expect(page.locator("#reserve-slider")).to_have_value("2")
            assert page.evaluate("localStorage.getItem('feudo-ii-v2')") == before
            page.get_by_role("button", name="Conferma il piano", exact=True).click()
            assert page.evaluate("JSON.parse(localStorage.getItem('feudo-ii-v2')).decisions.at(-1).plan.reserve") == 2
            page.reload()
            assert page.evaluate("JSON.parse(localStorage.getItem('feudo-ii-v2')).decisions.at(-1).plan.reserve") == 2
            expect(page.locator("#resources .resource").nth(2).locator("b")).to_have_text("2")
            # A different seeded run: actual news, preview and persistent route cost.
            page.evaluate("let s=EpicaEngine.newSession(FeudoStory);for(let i=0;i<3;i++)s=EpicaEngine.advance(FeudoStory,s);localStorage.setItem('feudo-ii-v2',JSON.stringify({...s,eventSeed:4}))")
            page.reload()
            for label in desired[:2]:
                for _ in range(5):
                    if page.get_by_role("button", name=label, exact=True).count():
                        break
                    page.get_by_role("button", name="Prosegui", exact=True).click()
                page.get_by_role("button", name=label, exact=True).click()
                if page.locator(".operation-board").count():
                    page.get_by_role("button", name="Conferma il piano", exact=True).click()
            for _ in range(5):
                if page.locator(".event-card").count() and "ponte" in page.locator(".event-card").inner_text():
                    break
                page.get_by_role("button", name="Prosegui", exact=True).click()
            expect(page.locator(".event-card")).to_contain_text("Il ponte è crollato")
            page.reload()
            expect(page.locator(".event-card")).to_contain_text("Il ponte è crollato")
            page.get_by_role("button", name="Partecipa alle fiere di altri territori", exact=True).click()
            expect(page.locator(".operation-preview")).to_contain_text("Viaggio")
            page.get_by_role("button", name="Conferma il piano", exact=True).click()
            assert page.evaluate("JSON.parse(localStorage.getItem('feudo-ii-v2')).eventSeed") == 4
            expect(page.locator('#map [data-bridge="closed"]')).to_have_count(1)
            expect(page.locator('#map .map-shipment')).to_have_count(1)
            page.emulate_media(reduced_motion="reduce")
            assert page.locator('#map .map-shipment').evaluate("(el)=>getComputedStyle(el).animationName") == "none"
            page.emulate_media(reduced_motion="no-preference")
            page.reload()
            expect(page.locator('#map [data-bridge="closed"]')).to_have_count(1)
            expect(page.locator('#map .map-shipment')).to_have_count(0)
            for _ in range(5):
                if page.get_by_role("button", name=desired[3], exact=True).count():
                    break
                page.get_by_role("button", name="Prosegui", exact=True).click()
            page.get_by_role("button", name=desired[3], exact=True).click()
            staff = page.locator("#workers-slider")
            expect(staff).to_be_visible()
            staff.press("End")
            expect(staff).to_have_value("6")
            expect(page.locator(".operation-preview")).to_contain_text("Prossimo raccolto")
            page.get_by_role("button", name="Conferma il piano", exact=True).click()
            assert page.evaluate("JSON.parse(localStorage.getItem('feudo-ii-v2')).decisions.at(-1).plan.workers") == 6
            page.reload()
            assert page.evaluate("JSON.parse(localStorage.getItem('feudo-ii-v2')).decisions.at(-1).plan.workers") == 6
            expect(page.locator("#resources .resource").nth(1).locator("b")).to_have_text("6")
            for _ in range(5):
                if page.get_by_role("button", name=desired[4], exact=True).count():
                    break
                page.get_by_role("button", name="Prosegui", exact=True).click()
            page.get_by_role("button", name=desired[4], exact=True).click()
            terms = page.locator("#terms-slider")
            expect(terms).to_be_visible()
            before = page.evaluate("localStorage.getItem('feudo-ii-v2')")
            terms.press("Home")
            expect(terms).to_have_value("4")
            expect(page.locator(".operation-preview")).to_contain_text("Costo dell’accordo")
            assert page.evaluate("localStorage.getItem('feudo-ii-v2')") == before
            page.get_by_role("button", name="Conferma il piano", exact=True).click()
            assert page.evaluate("JSON.parse(localStorage.getItem('feudo-ii-v2')).decisions.at(-1).plan.tribute") == 4
            page.reload()
            assert page.evaluate("JSON.parse(localStorage.getItem('feudo-ii-v2')).decisions.at(-1).plan.tribute") == 4
            expect(page.locator(".turn-moments")).to_contain_text("Il tributo cambia forma")
            # Map-only contact sheets derived from reachable economic states.
            page.evaluate("""() => {
                const steps=[['rotazione','triennale'],['riserve','attrezzi'],['mercato','fiera'],['borgo','borgo'],['comune','patto']];
                const gallery=document.createElement('section');
                gallery.id='map-review';
                gallery.style.cssText='max-width:600px;width:100%;margin:auto;display:grid;gap:12px';
                for(const n of [0,2,3,5]){
                    const state=FeudoEconomy.replay(steps.slice(0,n).map(([sceneId,choiceId])=>({sceneId,choiceId})));
                    const figure=document.createElement('figure');
                    figure.style.cssText='margin:0;width:100%';
                    const caption=document.createElement('figcaption');
                    caption.textContent=['Curtis iniziale','Scambi occasionali','Mercato e fiera','Borgo artigiano'][[0,2,3,5].indexOf(n)];
                    figure.append(caption);
                    figure.insertAdjacentHTML('beforeend',FeudoMap.markup(state,'review-'+n));
                    figure.querySelector('svg').style.cssText='width:100%;height:auto;display:block';
                    gallery.append(figure);
                }
                document.querySelector('main').replaceChildren(gallery);
            }""")
            expect(page.locator("#map-review svg")).to_have_count(4)
            expect(page.locator("#map-review [data-trade-route=fair]")).to_have_count(2)
            expect(page.locator("#map-review [data-building=workshop]")).to_have_count(2)
            page.locator("#map-review").screenshot(path=str(shots / f"{width}-map-evolution.png"), animations="disabled")
            assert not errors, errors
            context.close()
            print(f"PASS Chromium {width}x{height}: game, RTL, saved quiz, scoring, navigation, overflow")
        browser.close()
finally:
    server.shutdown()
