# Matrice di riuso V2 — audit iniziale e inventario da completare

Audit iniziale del 2 dicembre 2026. Consultati direttamente sorgenti e documenti elencati sotto; analisi statica, non collaudo. La PR F02-01 deve completare l'inventario sul tree reale, fissare i commit (non soltanto main), leggere dipendenze, test, licenze, PR aperte e prove CI. Per ogni nuova funzione cercare prima tutte le repo pertinenti nel catalogo centrale; non limitarsi ai nomi di questa tabella. Non copiare sorgenti private in un repo pubblico senza autorizzazione esplicita e verifica contenuto/licenza.

Legenda: C = conservare, E = estrarre/parametrizzare, V = valutare con prova di parità, R = riferimento, N = nuovo solo se assente. I path sono verificati direttamente salvo indicazione «catalogo»/«inventario #23»; tali candidati vanno letti prima dell'adozione.

| Sorgente | API, funzione o asset | Decisione iniziale / controllo |
|---|---|---|
| Feudo II agricoltura.js | rotation, harvest, balance | C/E: mantenere formule e test; rendere colture, unità e parametri dati, non stringhe italiane nel core. Blob 6cbce718da22c84c3f87187f301a8cc203b680d0. |
| Feudo II economia.js | initial, season, assess, replay, conditions, event, terms, trade, specialize, govern | C/E: unico ledger, regole validate, estrarre dalla sequenza scene. Prima golden test; verificare limiti su popolazione, accumulazione e costi. Mai due motori sullo stock. |
| Feudo II PR #24 campi-game.js, campi-ui.js, economia.js | fieldCampaign, harvests, seed, draft, adapter, continuità | V/C: bozza aperta; leggere patch, test e docs/DECISIONE-RIUSO.md; sei raccolti non diventano sottogioco separato. |
| Feudo II pianificazione.js | plan, stations, metriche, forecast | E: anteprime e pannelli, stessa funzione di risoluzione; togliere ID scene e stringhe dal nucleo. |
| Feudo II engine.js, storia.js | EpicaEngine e scene, scelte | R/E: narrazione, tutorial e dialoghi; non riutilizzare come loop economico. |
| Feudo II cronaca.js, mappa.js, mappa-asset.js (inventario #23) | situation/reaction/turn/ending/achievements; mapState/markup/changes; miniature | E: proiezioni pure, cronaca causale, dati storici separati; SVG passivo e token. |
| Feudo II locale.js | get/set/pick/apply/bind/normalize | E: preferenza persistente, dir/lang; rendere configurabili lingue, chiavi e fallback. |
| Feudo II classifica.js | check, submit, login, signup, activate, sessions, results, create, close, validAlias, randomCode, hashCode | E: riusare API/adattatore; game e max ora fissi a feudo-ii/8, non riusare come score campagna. Parametrizzare trasporto e game key. Verificare RPC/RLS e migrazioni reali. |
| Feudo II classe-studente.js | join/leave, #classe, validazione, localStorage | E: attualmente pannello details e submit al termine quiz; rendere ingresso obbligatorio per classe e idempotente, preservare salvataggi; evitare reset incondizionato quiz e nuova UUID al reload. |
| Feudo II docente.js | showQR, refresh, sessions, links Map, fullscreen | E: QR singolo per sessione; links Map volatile da risolvere; classifica docente per stagione/turno/checkpoint, permessi. Riusare libreria QR e test esistenti, verificare licenza/pin. |
| Feudo II verifica.js, domande.js, laboratori.js (inventario #23) | attività, feedback, shuffle, stato quiz | C/E: separati dal gioco; skill e test già disponibili, nessun quiz gate. |
| Feudo II scripts/build-site.cjs, tests, docs/QA.md (inventario #23) | allowlist, Node, Chromium | C/E: preservare esclusione reference/; eseguire effettivo build/browser e aggiornare test. |
| Feudo I sito-feudo/index.html | newState, beginTurn, ORDERS, tick, nextEv, checkCrisis, feudoScore, vIntro, vTut, vMap, renderHud, diffChips | E/R: ingresso nome, prologo, due ordini, ritmo, feedback, design mappa e font. Non copiare monolite, Google Sheets, tracking, token result o logica economica duplicata. Blob f1d603b3dfd99c02a433c6a60503e07f5965d5c8. |
| Laika src/core/turns.js | draw, validateTurnGame, initGame, turnAction, workersOf, targetsOf, committed, yieldOf, ready, shortfalls, market, projects, reserve, crises, netChanges | V/E: candidato kit principale di orchestrazione; prova di parità su costi, azioni, ledger e durata dinamica. Se non compatibile usare adapter/estratti mirati, non sostituire economia. |
| Laika docs/CREARE-UN-GIOCO.md, AGENTS.md | pack schemaVersion/contentVersion, condizioni/mutazioni dichiarative, effects e trigger, metodo incarichi | R/E: configurazione neutra, separazione pack e core, PR sequenziali e gate. I bivi aciclici delle scene non sono il ciclo gestionale ricorrente. |
| Laika src/core schema/engine/queue/chain (citati in #24) | validazione, replay, code di conseguenze | V: leggere API effettive e test, non inventare firme. |
| Laika bottega/README.md, catalogo.json e temi.json | catalogo, token, SVG, figure, movimenti, scene compiler | V/E: controllare epoca/diritti e confrontare asset singoli; solo quelli compatibili con medioevo. Non importare interi set russi o regia pesante. |
| Laika scripts/allievo-finto.cjs | Playwright, touch viewport, screenshot e trascrizione | E: automatizzare campagne reali e misurare ritmo, non simulare solo funzioni JS. |
| corso-arabofoni engine/local-progress.js | createLocalProgressStore, validazione, storage iniettato | E: pattern persistenza generico, versioning e porte; adattare schema gioco, non ricopiare progressi corso. |
| corso-arabofoni scripts/check-boundaries.js | findViolations | E: test confini core/pack/UI e lingue; adattare ai moduli reali, coprire dipendenze DOM/rete. |
| corso-arabofoni engine/exercise-registry.js, exercise-evaluators.js, milestone.js, tests/browser-*.mjs (catalogo) | valutazione pura, test browser | V: eventuale estrazione quiz/attività separate; no riscrittura se già adeguate. |
| laboratorio-ele src/engine/progress.js (catalogo) | noteAttempt, evidenze, hint, errore | V: modello evidenze tutorial e verifica, non importare punteggi/telemetria. |
| laboratorio-ele worker/auth.js e worker/index.js (catalogo) | autorizzazione, rate limit, validazione progressi | R: principi di sicurezza, non aggiungere secondo backend o login PIN agli studenti. |
| proteotipo worker/questionario.ts | parseSubmission, LIMITS | R/E: validazione server bounded, non importare schema questionari; Blob 732b5386071a32c1f4cc0c7cf9f236de404ae432. |
| design-exp kit/composizione, identita, movimento (catalogo) | griglia, token, tipografia, reduced motion | V: estratti compatibili, non cambiare identità Feudo. |
| corso-arabofoni engine/structural.css (catalogo) | layout attività responsive | V: per UI riusabile senza portare CSS globale. |
| m_app sw.js | cache shell, versioning | V: solo se necessario per ripresa offline, niente cache dati studenti o risposte API; attenzione a build stale. |
| videogioco-scuola src (catalogo) | architettura TypeScript, Phaser, test | R/V: consultare pattern pertinenti, non importare Phaser se SVG e JS bastano. |
| linguaggio-comunita, epica-romanzo (docs/RIUSO) | motore EpicaEngine, CSS e reference | R/C: preservare provenienza e asset approvati; non pubblicare reference/ e non ripristinare linearità. |
| Supabase, schema reale e migrazioni Feudo II | auth docente, sessioni, ranking | V: leggere repository e istanza autorizzata, skill e docs attuali prima di modificare; nessun nuovo backend a priori. |
| Altri repo didattici del catalogo, nuovi inventari per repo | UI, renderer, motori, classifica, QA | V: enumerare e registrare candidati e motivi di esclusione in F02-01, con ricerca GitHub e codice/test. |

## Prova di parità richiesta F02-01/02

Confrontare sulla stessa configurazione e seed: V1 cinque decisioni (regressione), #24 sei raccolti e prosecuzione, loop Feudo I, Laika turns, adapter proposto. Testare costi aggregati, ordini illegali, previsioni, raccolto unico, conservazione risorse, effetti differiti, salvataggi, crash/reload e mappa. Documentare tabella funzionalità → sorgente canonica → test → esito → scelta. Non scegliere il kit in base al nome; no fork integrale se rompe il modello. Verificare licenze anche per gli asset. Per i moduli nuovi scrivere un contratto e fixture neutra; il pack Feudo è l'unico luogo dove entrano Medioevo e testi specifici.

## Fonti

- [Inventario PR #23](https://github.com/halmob01/Sito-anno-mille/pull/23), [decisione PR #24](https://github.com/halmob01/Sito-anno-mille/blob/feature/campi-sei-raccolti/docs/DECISIONE-RIUSO.md), [motore](https://github.com/halmob01/Sito-anno-mille/blob/main/economia.js)
- [Feudo I](https://github.com/halmob01/sito-feudo/blob/main/index.html)
- [Laika turns](https://github.com/halmob01/laika/blob/main/src/core/turns.js), [Bottega](https://github.com/halmob01/laika/blob/main/bottega/README.md), [allievo finto](https://github.com/halmob01/laika/blob/main/scripts/allievo-finto.cjs)
- [Autocorso inventario](https://github.com/halmob01/autocorso/blob/main/docs/INVENTARIO-RIUSO.md), [Autocorso AGENTS](https://github.com/halmob01/autocorso/blob/main/AGENTS.md)
- [corso-arabofoni persistenza](https://github.com/halmob01/corso-arabofoni/blob/main/engine/local-progress.js), [confini](https://github.com/halmob01/corso-arabofoni/blob/main/scripts/check-boundaries.js)

Questa matrice non sostituisce docs/COMPONENTI-RIUTILIZZABILI.md: integrare i due inventari evitando duplicazioni dopo #23. Il presente è audit iniziale di fonti selezionate, non una scansione esaustiva delle repo né una convalida di runtime.

## Integrazioni F02-01

Vedi [baseline, commit e decisione](F02-01-BASELINE.md). Il template modulare `sito-game-template1` (045975ab71e90b045a37d92a776d6bb53939d6ff) è la fonte prioritaria per onboarding/tutorial/HUD/prologo SVG e ordini; `sito-gioco-modernit-` condivide almeno README e motore identici. Non copiare auth client o Google Sheets. Laika: estratti/adattatori, non secondo motore; Bottega licenza non confermata, nessun asset importato. Bilancio-competenze: valutare BC05/06 per gestione revisioni (non fondere log di partita arbitrariamente). Le voci locali A01–A18 sono ora in docs/COMPONENTI-RIUTILIZZABILI.md. La CI osservata non sostituisce le prove di parità della nuova architettura.

## Revisione temporale approvata

F02-02 deve riusare season() come kernel di ciclo produttivo, non come stagione di campagna. Laika è candidato per orchestrazione, condizioni, RNG ed effetti; non assumere che il suo numero di turni equivalga a tempo storico. #24 fornisce la fixture annuale iniziale; estendere configurazione e orologio, non replicare il motore. Test di equivalenza tra raggruppamento pluriennale e cicli singoli a politiche uguali, interruzioni/resume, costi una tantum, confini stagione, replay e fixture neutra. Vedi PIANO-PR §2.1.

## Integrazione F02-02 (in revisione)

Recuperata la #24 al commit 47f44a3e6a27bf3bb5d08012d27344592a25d1bc; resolveCycle è condiviso fra fieldCampaign legacy e adapter V2. Orchestratore generico nuovo (core/campaign.js) con porte di dominio, senza importare turnAction di Laika. RNG del ramo #24 già proveniente da Laika. Test neutral e check confini ispirati ai test dei kit esistenti. Proiezione ledger del pack, nessuna duplicazione del bilancio. UI #24 e template restano candidati di F02-03/04. Vedi contratto [F02-02-CAMPAIGN-CORE.md](F02-02-CAMPAIGN-CORE.md); esiti nuova CI da verificare.

## F02-03

Adattati campi-ui.js e stili field-game della #24, renderer mappa e locale locali; motore unico E.season e core multiscala. Nuovo controller core/session.js con porta storage ispirata a corso-arabofoni; niente sorgente privato. La preview non usa backend o asset Bottega. Prologo e nome dal template in F02-04. Vedi F02-03-CAMPI-SURVIVAL.md per fonti e prove previste.

## F02-04

Riusati vIntro/vTut del template come pattern, renderer agricolo V2 montabile, sessione storage-injected, mappa, classifica.js request/auth e QR vendor. Core/classroom.js parametrico e rankRows condiviso, SQL campaign staged su schema privato separato da quiz; schema reale verificato in sola lettura. Vedi F02-04-CLASSROOM-TUTORIAL.md. Nessun nuovo backend a pagamento o Google Sheets; nessuna modifica alla produzione. Test Node, RPC double browser e Postgres fixture da osservare.

## F02-05

Laika workersOf/targetsOf/recount/yieldOf riletti al commit fissato; adattamento per pool interi invece di token per persona in core/workforce.js. Recuperato vincolo agricolo di economia e pattern di anteprima lavoro/beni di pianificazione.js. Unico kernel di produzione, moduli demografia e policy specifici del pack. Fixture neutra e test di conservazione aggiunti. V2 conservata, V3 con namespace/versione separati. Vedi F02-05-POPULATION-LABOR.md.

## F02-06

Riletti trade/govern/season in economia e offerOpen/openMarket/turnAction buy in Laika. Recuperate nozioni di capacità e costi; core/market.js puro adatta risoluzione pluriennale a flussi con un solo ledger agricolo. Mappa e UI preesistenti, nuova policy import/rotta. V4 separata da v2/v3, nessuna migrazione o backend reale modificato. Vedi F02-06-TRADE.md.

## F02-07

Riletti committed, progress/work e done di Laika main blob 4f6e0ede4733ff33fd17c933b5a9c44a69f36206 (vecchio ref audit 404). Core/projects adatta il lifecycle a un pool di lavoro aggregato; pack urban parametrizza 7 progetti. Riuso E.season, core/workforce e market, asset e mappa Feudo già presenti. Un ledger. V5 separata, no deploy. Vedi F02-07-CONSTRUCTION-URBAN.md.

## F02-08

#32 preferita a #33 concorrente e integrata dopo CI verde. Recuperati terms/govern e season, interruzioni/replay del core, gruppi workforce e UI. core/relations.js puro, pack politics; costi politici nel ledger, nessun secondo motore. V6 distinta. Vedi F02-08-SOCIETY-POLITICS.md.

## F02-09–11

Riuso event-deck puro, renderer mappa/asset locali, identità Feudo I, pannelli details e cronaca di risoluzioni. core/scoring.js aggregazione parametrica, pack score separato, harness scripts/simulate-campaign.cjs usa il motore reale e pattern QA Laika. Contratto e risultati in F02-11-BALANCE.md. Nessun nuovo motore, nessun asset importato.
