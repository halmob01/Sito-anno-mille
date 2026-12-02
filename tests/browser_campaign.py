"""V2 preview: touch/mobile, decision, draft/reload, crisis, locale, and passive map."""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright, expect
root=Path(__file__).resolve().parents[1]/"dist-preview"
assert (root/"index.html").is_file()
server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
url=f"http://127.0.0.1:{server.server_port}/"
shots=Path("visual-review");shots.mkdir(exist_ok=True)
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(headless=True)
        for width,height in [(390,844),(1280,900)]:
            context=browser.new_context(viewport={"width":width,"height":height},has_touch=width<500)
            page=context.new_page();errors=[]
            page.on("pageerror",lambda e: errors.append(str(e)))
            page.goto(url)
            page.get_by_role("button",name="Esercitazione senza classifica").click()
            page.get_by_role("button",name="Salta il tutorial").click()
            expect(page.locator("#campaign-map svg")).to_be_visible()
            expect(page.locator('[data-stat="stock"] b')).to_have_text("10")
            def shot(name):
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1"),f"horizontal overflow {width}-{name}"
                page.screenshot(path=str(shots/f"v2-{width}-{name}.png"),full_page=True,animations="disabled")
            expect(page.locator(".campaign-milestones [aria-current=step]")).to_have_text("Feudo rurale")
            expect(page.locator("#forecast-scope")).to_be_visible()
            expect(page.locator("#forecast-scope")).to_have_text("Il turno copre un raccolto.")
            shot("inizio")
            page.locator('[data-order="convert"]').click()
            expect(page.locator('[data-order="tools"]')).to_be_disabled()
            expect(page.locator(".field-game-fields .field")).to_have_count(3)
            expect(page.locator("#campaign-map [data-crop]")).to_have_count(2)
            page.locator("#trade-policy").select_option("safe")
            page.reload()
            expect(page.locator('[data-order="convert"]')).to_have_attribute("aria-pressed","true")
            expect(page.locator("#trade-policy")).to_have_value("safe")
            page.locator(".field-game-harvest").click()
            expect(page.locator("#campaign-map [data-crop]")).to_have_count(3)
            page.locator('details[data-panel="turn-result"] summary').click()
            expect(page.locator("#turn-result")).to_be_visible()
            shot("primo-raccolto")
            expect(page.locator("#workforce-current")).to_be_visible()
            page.locator("#labor-policy").select_option("craft")
            expect(page.locator("#campaign-forecast")).to_contain_text("Piano di lavoro")
            expect(page.locator("#campaign-forecast")).to_contain_text("Ricavo netto botteghe")
            page.reload()
            expect(page.locator("#labor-policy")).to_have_value("craft")
            shot("lavoro")
            page.locator('details[data-panel="market-current"] summary').click()
            expect(page.locator("#market-current")).to_be_visible()
            expect(page.locator("#route-policy option[value=fair]")).to_be_disabled()
            page.locator("#import-policy").select_option("need")
            expect(page.locator("#campaign-forecast")).to_contain_text("Importazioni previste")
            page.reload()
            expect(page.locator("#import-policy")).to_have_value("need")
            shot("commercio")
            page.locator('details[data-panel="politics-current"] summary').click()
            expect(page.locator("#politics-current")).to_be_visible()
            page.locator("#governance-policy").select_option("concession")
            expect(page.locator("#campaign-forecast")).to_contain_text("Tributi previsti")
            page.reload()
            expect(page.locator("#governance-policy")).to_have_value("concession")
            shot("politica")
            expect(page.locator("#urban-current")).to_contain_text("Feudo rurale")
            expect(page.locator("[data-order=build-market]")).to_be_disabled()
            expect(page.locator("#campaign-map [data-project=market]")).to_have_count(0)
            saved=page.evaluate("localStorage.getItem('feudo-ii-campaign-preview-v7')")
            page.locator("#campaign-lang").click()
            expect(page.locator("html")).to_have_attribute("dir","rtl")
            expect(page.locator("#page-title")).to_contain_text("الإقطاعية")
            assert page.evaluate("localStorage.getItem('feudo-ii-campaign-preview-v7')")==saved
            expect(page.locator("#forecast-scope")).to_contain_text("حصادًا واحدًا")
            shot("arabo")
            page.locator("#campaign-lang").click()
            # Exercise the actual browser controller on its deterministic seed with an
            # intentionally unprotected strategy until a crisis; no synthetic snapshots.
            page.on("dialog",lambda d:d.accept())
            page.locator(".campaign-reset").click()
            page.locator("#trade-policy").select_option("sell")
            page.locator(".field-game-harvest").click()
            page.locator('details[data-panel="construction"] summary').click()
            page.locator("[data-order=build-granary]").click()
            expect(page.locator("#campaign-forecast")).to_contain_text("Lavoratori al cantiere")
            page.reload()
            expect(page.locator("[data-order=build-granary]")).to_have_attribute("aria-pressed","true")
            page.locator(".field-game-harvest").click()
            expect(page.locator("#campaign-map [data-construction=granary]")).to_have_count(1)
            expect(page.locator("#campaign-map [data-project=granary]")).to_have_count(0)
            shot("cantiere")
            page.locator(".campaign-reset").click()
            page.locator("#trade-policy").select_option("sell")
            for _ in range(10):
                if page.locator("#campaign-crisis").count() or page.locator("#campaign-end").count():break
                page.locator(".field-game-harvest").click()
            expect(page.locator("#campaign-crisis")).to_be_visible()
            shot("carestia")
            before=page.evaluate("localStorage.getItem('feudo-ii-campaign-preview-v7')")
            page.reload()
            expect(page.locator("#campaign-crisis")).to_be_visible()
            assert page.evaluate("localStorage.getItem('feudo-ii-campaign-preview-v7')")==before
            page.locator('[data-crisis="protect"]').click()
            # The next decision is either a normal turn or a later crisis in the
            # same multiyear interval. Never re-run the previous decision.
            assert page.evaluate("JSON.parse(localStorage.getItem('feudo-ii-campaign-preview-v7')).game.actions.at(-1).type")=="resume"
            shot("ripresa")
            assert not errors,errors
            context.close()
        context=browser.new_context(viewport={"width":390,"height":844},has_touch=True)
        page=context.new_page()
        page.goto(url+"?engine=8")
        expect(page.locator("#campaign-join")).to_have_count(0)
        page.get_by_role("button",name="Esercitazione senza classifica").click()
        page.get_by_role("button",name="Salta il tutorial").click()
        expect(page.locator("#council-brief")).to_be_visible()
        expect(page.locator("#trade-policy option[value=safe]")).to_contain_text("24 sacchi")
        expect(page.locator("#quick-plans button")).to_have_count(3)
        expect(page.locator("#campaign-goal")).to_be_visible()
        expect(page.locator("[data-panel=manual-plan]")).not_to_have_attribute("open","")
        expect(page.locator(".field-game-harvest")).to_be_disabled()
        page.locator('[data-quick="invest"]').click()
        expect(page.locator('[data-quick="invest"]')).to_have_attribute("aria-pressed","true")
        expect(page.locator('[data-quick="invest"]')).to_contain_text("triennale")
        assert page.evaluate("JSON.parse(localStorage.getItem('feudo-ii-campaign-preview-v8')).game.actions.length")==0
        page.reload()
        expect(page.locator('[data-quick="invest"]')).to_have_attribute("aria-pressed","true")
        page.locator(".field-game-harvest").click()
        expect(page.locator("#quick-recap")).to_be_visible()
        expect(page.locator("#campaign-goal")).to_contain_text("1/1")
        assert page.evaluate("JSON.parse(localStorage.getItem('feudo-ii-campaign-preview-v8')).game.version")==8
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1")
        page.screenshot(path=str(shots/"v8-390-quick-turn.png"),full_page=True,animations="disabled")
        assert page.evaluate("localStorage.getItem('feudo-ii-campaign-preview-v7')") is None
        page.reload()
        expect(page.locator("#council-brief")).to_be_visible()
        expect(page.locator("#campaign-board")).to_be_hidden()
        page.goto(url)
        expect(page.locator("#campaign-join")).to_be_visible()
        context.close()
        browser.close()
finally:
    server.shutdown()
