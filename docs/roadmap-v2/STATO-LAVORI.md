# Stato lavori — campagna V2

Aggiornato 2026-12-02. Questo file è il registro di consegna fra agenti. Non segnare un incarico completato se un gate non è stato eseguito o resta rosso.

## Baseline e decisioni

- PR #22 (IT/AR) integrata; #23 inventario aperta; #24 campi sei raccolti aperta in bozza (stato verificato tramite GitHub). Rileggere lo stato effettivo all'avvio.
- Audit statico iniziale: letto codice economico/agricolo/pianificazione, classe, docente, locale, sorgenti Feudo I e Laika, catalogo Autocorso, pattern persistenza/confini e altre fonti riportate nella matrice. Individuati ciclo legato alle scene, classifica oggi legata al quiz e QR non recuperabile dalla Map dopo reload. Le decisioni di prodotto sono nel piano.
- Nessun runtime, schema Supabase, deploy o dato studente modificato da questa PR documentale. Nessun test automatico o playtest eseguito in questa tranche; inventario esaustivo, commit pinning, licenze e parità sono il lavoro della F02-01.
- Prossimo incarico: **F02-01 baseline-riuso**, dopo integrazione della roadmap e riconciliazione #23; verificare #24, non cancellarla. Aprire un incarico per volta.

| Incarico | Stato | Ref / evidenze |
|---|---|---|
| F02-01 baseline-riuso | Integrata sul ramo di sviluppo; CI success | #26, 91ed4f8, run 46818104195; limiti documentati |
| F02-02 campaign-core | Integrata sul ramo di sviluppo; CI success | #27, 8e1f32a, run 46823311948 |
| F02-03 campi-survival | Integrata sul ramo di sviluppo; CI success | #28, 7c09b45, run 46824594328 |
| F02-04 onboarding-class-tutorial | Integrata sul ramo di sviluppo; CI success | #29, bdb5cbb, run 46826025579; SQL produzione non applicato |
| F02-05 population-labor | Integrata sul ramo di sviluppo; CI success | #30, 27df4c6, run 46827262072 |
| F02-06 trade | Integrata sul ramo di sviluppo; CI success | #31, 1fbf7ea, run 46828510334 |
| F02-07 construction-urban | Integrata | #32, b799e95, CI 46830018816; #33 duplicata chiusa |
| F02-08 society-politics | In revisione | feature/f02-08-society-politics, F02-08-SOCIETY-POLITICS.md |
| F02-09 events-gameplay | Bloccato da F02-08 | — |
| F02-10 ui-map | Bloccato da F02-09 | — |
| F02-11 balance-score | Bloccato da F02-10 | — |
| F02-12 classroom-release | Bloccato da F02-11 | — |

## Modello per ogni aggiornamento

Data / ID incarico / PR / commit sorgenti e destinazione / componenti recuperati, nuovi o esclusi / prove effettive e output / G1–G5 / bloccanti / da migliorare / verificati / limiti / prossimo incarico. Aggiornare in ogni PR. Riportare esplicitamente le prove non svolte. Non confondere piano, bozza, merge e pubblicazione.

## Aggiornamento F02-01

- Baseline main e #24: job GitHub Actions verificati con Node, build e Chromium success; run 46631736979 e 46703508463. Anche #23 e #25 hanno CI verde. Clone locale bloccato dal DNS.
- Inventario #23 conservato nel ramo e AGENTS riconciliato. Scoperto template modulare sito-game-template1 con prologo, tutorial e HUD; esaminati anche doppione modernità, Laika core/test e altre sorgenti. Fonti e commit in F02-01-BASELINE.md.
- Decisione: recuperare #24 e il suo ledger, estratti/adattatori di Laika, pattern UI del template, niente fork integrale. Nuovo test caratterizza la rotazione legacy e l'immutabilità; esito CI da verificare. Nessuna modifica runtime o deploy.
- Prossimo: verificare CI della PR di audit, consolidare roadmap e inventario e usare branch V2 non pubblicato per F02-02. Non dichiarare completato il gate se restano verifiche mancanti. Licenze, parità adapter, screenshot e prova studenti da svolgere nelle fasi relative.

## Decisione docente successiva all'audit

Sostituita l'ipotesi di motore annuale con campagna multiscala (stagioni e turni a durata configurabile; ciclo economico interno separato). PIANO-PR §2.1 è il contratto prevalente. Riuso, QR, prologo, classifica, mappa passiva e tutte le altre decisioni invariate. F02-02 ancora bloccata dal gate F02-01; nessuna modifica runtime. La nuova CI di #26 va verificata sul commit aggiornato prima di integrare il ramo.

## Aggiornamento F02-02

- #26 integrata nel ramo docs/roadmap-feudo-ii-campagna, non main, dopo CI 46818104195 verde. I limiti di audit e licenze persistono per le importazioni successive; nessun asset importato.
- Implementato core/campaign.js multiscala, pack Feudo, aggregazione ledger, estrazione resolveCycle dal codice #24, test neutral e regressione. Fonte e API in [F02-02-CAMPAIGN-CORE.md](F02-02-CAMPAIGN-CORE.md). Configurazione 1000–1300 provvisoria, non bilanciata; crisi con checkpoint tecnico, non dilemma completo.
- G1: confini e fixture neutra aggiunti, CI da verificare; G2: test scritti, esiti nuovi da verificare; G3: nessuna nuova UI, browser regressivo da CI; G4: nessun nuovo materiale didattico, audit IT/AR previsto; G5: registro e provenienza aggiornati, nessun deploy. Non passare a F02-03 prima del gate F02-02.

## Aggiornamento F02-03

- #27 integrata nel ramo sviluppo, run 46823311948 success, deploy skipped. Recuperato pannello #24 e adattato al core; pack survival v2, terreno e fertilità, politiche, carestia con scelte, sconfitta, mappa passiva, storage/draft e cronaca di turni. Preview separata dist-preview, non Pages. Nuovi test unit e browser in CI; esito da osservare. Documentati riuso, coefficienti ipotetici, limiti e API. Non dichiarare F02-03 integrata prima della CI. F02-04 è bloccata dal gate F02-03.

## Aggiornamento F02-04

- #28 integrata dopo CI 46824594328 verde. Recuperati renderer e sessione V2, pattern prologo/nome/tutorial template Feudo I, trasporto e auth docente, QR e polling legacy. Nuovi controller aula e ranking parametrico; SQL staged, schema reale consultato in sola lettura. Nessuna modifica dati, schema o deploy Supabase/Pages.
- G1 riuso e API documentati; G2/G3 test Node, due browser con RPC mock e Postgres isolato aggiunti, CI da osservare; G4 tutorial con motore reale e stato separato, IT/AR da rivedere; G5 inventario e log aggiornati. Prova reale Supabase, advisor, rate limit, retention e revisione in aula restano bloccanti del rilascio. Non dichiarare classifica remota operativa prima di applicazione e test autorizzati. F02-05 dopo gate e integrazione.

## Aggiornamento F02-05

- #29 integrata dopo CI 46826025579 verde (browser aula con RPC mock e SQL PostgreSQL fixture); backend reale non modificato. Pack v3 con allocazione, flussi demografici, anteprima condivisa, lavoro agricolo e produzione artigianale/ricavo mercanti. Riuso motore esistente e pattern Laika/pianificazione documentati. Namespace e classifica versionati; v2 replayabile, non migrata. Test scritti, CI da osservare. F02-06 dopo gate; nessun deploy. Coefficienti ipotetici, domanda/rotte e vera urbanizzazione da sviluppare; playtest e backend reale restano bloccanti del rilascio.

## Aggiornamento F02-06

- #30 integrata dopo CI 46827262072 verde; deploy skipped. Pack v4 con mercato locale e fiera, quote/capacità, import prima del consumo, budget riservato, prezzi senza arbitraggio puro, trasporto e materiali. Motore E.season unico; core/market.js generico, pack trade e UI esistente. V2/v3 replayabili con namespace separati; test scritti, CI da osservare. F02-07 dopo gate. Calibrazione, deterioramento scorte, playtest, backend reale ancora da verificare; nessun deploy.

## Aggiornamento F02-07

- #31 integrata dopo CI 46828510334 verde, deploy skipped. Pack v5 con 7 progetti permanenti, prerequisiti/costi/crew/manutenzione, perdita stoccaggio e razzia, effetti su produzione e mercato, classificazione insediamento per stato. Core/projects.js neutro, pattern Laika (main blob 4f6e0ed; vecchio ref 404), mappa e ledger esistenti. V2–V4 replayabili; nessuna migrazione. Test scritti, CI da osservare. F02-08 dopo gate; percorso completo standard e bilanciamento ancora da provare. Nessun deploy.

## Aggiornamento F02-08

- #32 verde e integrata, #33 concorrente chiusa senza merge; ramo conservato. Pack v6, autorità/autonomia/consenso distinti, tributi nel kernel, carta volontaria o negoziata, richieste sociali interrompono e riprendono il turno. core/relations.js neutro, ledger costi politici, UI e test aggiornati. CI da osservare. F02-09 dopo gate. Nessun deploy o modifica backend; score e bilanciamento futuri.

## F02-09
#34 integrata con CI verde. Pack v7: core/event-deck.js neutro, eventi contestuali e impegni differiti, ledger e UI esistenti. Tre dilemmi iniziali; CI e calibrazione ancora da verificare. Nessun deploy.

Catalogo ampliato a nove dilemmi: epidemia, contesa commerciale, confini, successione, corporazioni, maestro artigiano oltre ai tre iniziali. Soglie cronologiche e percentuali sono ipotesi didattiche, non stime storiche; epidemia generica, non peste del 1348 (fuori campagna). Mortalità differita riconciliata nel ledger e nella forza lavoro. Test aggiunti. F02-10 subordinata a CI verde.

## F02-10
#36 integrata (CI 46831879928). UI: pannelli details, priorità crisi mobile, indicatore insediamento, dialoghi IT/AR e cronaca decisioni. Riuso renderer mappa.js/mappa-asset.js e identità Feudo I; strade urbane, mercato permanente, piazza civica e recinti coerenti con stato. Nessun nuovo motore o asset esterno. Test browser aggiornati, CI da verificare. Nessun deploy.

## F02-11
#37 integrata, CI 46833598187 verde. #38 riallineata al ramo di integrazione. Simulazioni 128 campagne e score provvisorio 0–1000; report CI campaign-balance.json. Calibrazione subordinata ai risultati; compatibilità classifica e collaudo umano ancora aperti.

- Report run 46835420831: 20/96 strategie competenti raggiungono cittadina, 41 borgo, 2 collassi; naive 32/32 collassi. Nessun coefficiente economico modificato. Test di raggiungibilità aggiunto, protocollo aula v8 separato dal replay v7. Vedi F02-11-BALANCE.md. Ultima CI da verificare.

## F02-12
#38 integrata dopo CI 46836251872 verde. Protocollo aula v8, motore v7. SQL staged: limite score/ciclo e cancellazione sessione chiusa/scaduta con cascade, UI e fixture. Audit Supabase read-only eseguito; tabelle campagna assenti. Vedi F02-12-RELEASE.md. CI nuova, test umano, retention/anti-abuso, backend live e autorizzazione rilascio restano gate. Nessun deploy.

Controlli aula F02-12: pause-enrollment/resume-enrollment (stesso QR, nuovi ingressi bloccati, identità esistenti ancora abilitate), remove-player (cancellazione individuale dal server, conferma docente). Riutilizzabili attraverso transport e RPC scoped. Un partecipante rimosso può iscriversi nuovamente se le iscrizioni sono aperte; sospenderle prima. Non cancellano il salvataggio locale. Fixture DB e browser aggiornate, CI da verificare. Non sostituiscono rate limit a livello API né policy di conservazione approvata. Nessun SQL live o deploy.
