# Stato lavori — campagna V2

## Stato operativo corrente — leggere prima dei log storici

- 13 dicembre 2026, decisione del docente: rifare il gioco sul modello di Guerra totale, con la mappa al centro che cambia fino alla città. Nuovo gioco compatto in `gioco/` (20 turni, 5 capitoli, decisione e due ordini, anteprima esatta, resoconto, obiettivi, allarme, finali). Sostituisce la beta V8 in `campagna/` solo quando il ramo viene integrato in main. V1 invariata; motore V8 e preview V2 conservati e non pubblicati. Vedi [ANNO-MILLE-GIOCO.md](../ANNO-MILLE-GIOCO.md). Test Node e browser verdi in locale; prova umana non eseguita.

- Primo riscontro del docente sulla beta pubblica: «Non si capisce niente». Revisione mirata del renderer V8: ingresso diretto, spiegazione concreta del ruolo e del loop, tutorial con una decisione e schermata di esito, azione prima della mappa su telefono, stime con variazioni rispetto allo stato, conferma accanto alla carta scelta. Nessuna modifica alle formule, al salvataggio, alla classifica o ai quiz. Test browser aggiornati; non dichiarare l'interfaccia validata senza nuovo riscontro umano.

- Decisione docente 3 dicembre: pubblicare su main una beta giocabile per prova personale. La distribuzione conserva V1 e aggiunge `campagna/` con V8 locale obbligatorio, link dalla home e nessun ingresso classe/area docente V2. Il gate di rilascio integrale della classe resta invariato; nessun SQL live o dati studenti. La #44 resta separata in attesa di CI. Nuovo test browser sul pacchetto pubblico; esito da verificare prima di dichiarare il deploy disponibile.

- Main pubblico: V1 invariata. PR #25 è il ramo di integrazione V2, non da pubblicare. #41 integrata. #42 integrata dopo CI 46915869669 verde, merge 4aa17bcb: candidato motore v8, solo pratica locale, nessuna migrazione o backend.
- Direzione docente: semplicità e divertimento; blocco nuove meccaniche. Un solo flusso compatto, tutorial allineato, conferma davanti ai dettagli tecnici, bilancio compatto. Nessun altro motore. Manteniamo legacy per compatibilità e test.
- Audit UX: 8+8 campagne con strategie che privilegiano rispettivamente rischio e rischio+capitale; 4→0 collassi, 0→8 picchi città, non playtest umano. Carte mostrano scorte e saldo in annata normale dai risultati canonici, consiglio tesoro scarso; nessun nuovo sistema. Vedi F02-14B-QUICK-PLAY.md.
- Gate: run 46914018558: suite Node verde, browser fallito perché campaign() non passava game:game() e apriva il motore legacy sotto la chiave V8. Corretto il passaggio esplicito, stesso motore per prologo/tutorial/campagna. Rafforzato test mobile (prima scelta nel viewport, feedback focalizzato, AR e persistenza); CI completa 46915869669 verde (incluso browser mobile e aula simulata). Pilot umano non eseguito. Correzione mirata F02-14c dopo audit automatico delle regressioni urbane; non estendere il sistema. Importazioni, classifica reale e test aula restano pendenti.

- F02-14c: 18 perdite di rango urbano in 8 campagne baseline, spesso edifici intatti ma lavoro non agricolo in calo. Esposta una scelta di consolidamento con politiche esistenti, e spiegazione del lavoro urbano. 8 campagne con selezione consapevole della nuova carta: 720 alternative validate, 4 città e 4 borghi finali, 0 collassi; 32 regressioni (non risolte). Nessuna modifica alle regole. CI e prova umana da verificare; vedi F02-14C-URBAN-CHOICE.md.

## Log storico (non istruzioni operative)

Aggiornato 2026-12-02 — F02-13. **Questa sezione prevale sul diario storico sottostante.** Le fasi 01–12 sono integrate nel ramo `docs/roadmap-feudo-ii-campagna`, non in main. Baseline consolidata 5715a87; V1 pubblica resta a 784df12. Motore v7, protocollo aula v8. Non applicare SQL live né pubblicare #25 prima dei gate F02-14–16.

| Incarico | Stato | Ref / evidenze |
|---|---|---|
| F02-01 baseline-riuso | Integrata nel ramo V2; CI verde | #26, 91ed4f8, [run 46818104195](https://github.com/halmob01/Sito-anno-mille/actions/runs/46818104195) |
| F02-02 campaign-core | Integrata nel ramo V2; CI verde | #27, 8e1f32a, [run 46823311948](https://github.com/halmob01/Sito-anno-mille/actions/runs/46823311948) |
| F02-03 campi-survival | Integrata nel ramo V2; CI verde | #28, 7c09b45, [run 46824594328](https://github.com/halmob01/Sito-anno-mille/actions/runs/46824594328) |
| F02-04 onboarding-class-tutorial | Integrata nel ramo V2; CI verde | #29, bdb5cbb, [run 46826025579](https://github.com/halmob01/Sito-anno-mille/actions/runs/46826025579) |
| F02-05 population-labor | Integrata nel ramo V2; CI verde | #30, 27df4c6, [run 46827262072](https://github.com/halmob01/Sito-anno-mille/actions/runs/46827262072) |
| F02-06 trade | Integrata nel ramo V2; CI verde | #31, 1fbf7ea, [run 46828510334](https://github.com/halmob01/Sito-anno-mille/actions/runs/46828510334) |
| F02-07 construction-urban | Integrata nel ramo V2; CI verde | #32, b799e95, [run 46830018816](https://github.com/halmob01/Sito-anno-mille/actions/runs/46830018816) |
| F02-08 society-politics | Integrata nel ramo V2; CI verde | #34, 255ffa0, [run 46830955306](https://github.com/halmob01/Sito-anno-mille/actions/runs/46830955306) |
| F02-09 events-gameplay | Integrata nel ramo V2; CI verde | #36, 006c2ca, [run 46831879928](https://github.com/halmob01/Sito-anno-mille/actions/runs/46831879928) |
| F02-10 ui-map | Integrata nel ramo V2; CI verde | #37, 388ae1e, [run 46833598187](https://github.com/halmob01/Sito-anno-mille/actions/runs/46833598187) |
| F02-11 balance-score | Integrata nel ramo V2; CI verde | #38, afaefaf, [run 46836251872](https://github.com/halmob01/Sito-anno-mille/actions/runs/46836251872) |
| F02-12 classroom-release | Integrata nel ramo V2; CI verde | #39, 5715a87, [run 46839765192](https://github.com/halmob01/Sito-anno-mille/actions/runs/46839765192) |
| F02-13 consolidation | Integrata; CI verde | #40, 05617b3, run 46842501034 |
| F02-14 gameplay audit | In revisione: 56 simulazioni reali, UX avvisi | F02-14-GAMEPLAY-AUDIT.md; CI nuova da verificare, pilot non eseguito |
| F02-14b ritmo/stabilità | Bloccante prima del rilascio | Ridurre riprese ripetitive e rendere cittadina finale raggiungibile |
| F02-15 classroom hardening | Da fare | Anti-abuso, privacy, test Supabase isolato |
| F02-16 release | Bloccato | Collaudo reale, approvazione docente, deploy |

## Riconciliazione PR
- #25 è il ramo di integrazione aperto verso main, non un'autorizzazione al deploy.
- #23 inventario e #24 verticale agricola sono ancora aperte su main. I loro contributi sono stati ripresi in #26 e #27–28; conservare i rami e verificare la parità puntuale prima di chiuderle come superate. Non mergiarle separatamente in main.
- #33 e #35 sono chiuse senza merge; i rami effettivamente integrati sono #32 e #34. Non recuperare implementazioni concorrenti senza motivazione e test.
- #39 integrata dopo verifica del run 46839765192: Node, report strategie, audit IT/AR, build, Chromium V1/V2/aula e PostgreSQL isolato verdi, deploy skipped. Non prova un collaudo umano o Supabase reale.
- Rischi residui: strategia elementare 32/32 collassi; score non certificato e politica non premiata direttamente; retention e quote anti-abuso; durata/leggibilità/lingua da validare; backend campagna non installato. Nessun dato reale utilizzato.

## Diario storico (non istruzioni operative)
Le indicazioni di prossima fase e gli stati provvisori riportati di seguito si riferiscono al momento della rispettiva PR. Usare la tabella e i gate correnti sopra.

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


## F02-14 — audit
#40 integrata dopo CI 46842501034 verde. Audit 56 campagne: nessuna cittadina finale, prudente 90.375 riprese oltre 30 turni, errore iniziale 8/8 recupero e fine. Avvisi forecast sempre visibili. Vedi F02-14-GAMEPLAY-AUDIT.md; CI nuova, F02-14b e pilot umano pendenti. Nessuna variazione economica, protocollo, SQL o deploy.


## F02-14b — confronto Feudo I, candidato ritmo
#41 integrata dopo run 46907778199 verde, 2f069b1. Confrontato direttamente index.html Feudo I (blob f1d603b3), loop evento/ordini/feedback e UI. Engine V8 candidato solo pratica, default e aula invariati. 16 campagne accoppiate: 86.5→43.25 riprese, 65.625→44.375 cicli carenza, città finale 2/8→4/8. Rango urbano e produzione distinti. Vedi F02-14B-PACED-CAMPAIGN.md. CI nuova, audit importazioni e pilot ancora aperti. Non promuovere o deployare.


F02-14b estesa nella stessa PR #42 su richiesta docente: niente RTS complesso. Preview rapida con tre carte, obiettivi e feedback da ledger, HUD 3 risorse, dettagli opzionali. 24 campagne / 2097 alternative validate nel runtime JS; CI nuova e pilot da verificare. Vedi F02-14B-QUICK-PLAY.md. Nessun deploy.
