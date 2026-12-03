# Inventario dei componenti riutilizzabili — FEUDO II — Dal feudo alla città

Analisi 2026-12-01 del ramo main (istantanea di origine del ramo della PR). Richiesta del docente: inventario di riuso trasversale. Solo documentazione, nessuna modifica a runtime, deploy o dati.

Il gioco pubblico ha mostrato una durata osservata in aula di circa dieci minuti (segnalazione del docente). Il motore narrativo non ha preservato il ciclo gestionale di Feudo I; la ricostruzione deve usare Laika come candidato infrastrutturale e conservare il design del primo Feudo. Non confondere correttezza contabile con divertimento.

## Legenda

P = portabile dopo verifica; E = estrarre/adattare; D = riferimento progettuale o dati; X = non riutilizzare l'implementazione. A = prioritario, B = utile, C = solo se necessario. I riferimenti sono ai sorgenti presenti o, quando dichiarato, alla documentazione; non equivalgono a test eseguiti.

## Componenti

| ID | Sorgente | API/elementi | Funzione | Applicazione | Valutazione e vincoli |
|---|---|---|---|---|---|
| A01 | [agricoltura.js](../agricoltura.js) | rotation, harvest, balance | Calcolo puro di rotazione biennale/triennale, resa e bilancio di sacchi | Laboratori storici e simulazione agricola | P/A: coefficienti didattici; mantenere unità, conservazione e test |
| A02 | [economia.js](../economia.js) | initial, season | Raccolto, semina, tributi, cibo, vendite, scorte, monete, artigianato e crescita | Nucleo contabile agricolo e gestione di filiera | E/A: dipende da agricoltura.js; separare configurazione da regole; non sommare due motori sullo stesso stock |
| A03 | [economia.js](../economia.js) | assess, replay, allocatable | Vincola scelte e piani, ricostruisce i cinque raccolti dal ledger | Validazione delle azioni, replay e previsioni | E/A: legato agli ID delle cinque scene; verificare piani validi anche se il default non lo è; non riproporre il ciclo lineare |
| A04 | [economia.js](../economia.js) | conditions, event, validSeed, terms | Imprevisti da seme, effetti persistenti, pedaggi, prezzi e termini politici | Modificatori persistenti e negoziazione | E/B: estrarre eventi e condizioni come dati; sei famiglie di semi, non simulazione generale |
| A05 | [pianificazione.js](../pianificazione.js) | stations, plan | Chiama assess, espone bilancio, costi, metriche IT/AR e forecast | Anteprima operativa e feedback sul costo opportunità | E/B: dipende da economia e ID scena, non anticipare con certezza eventi ignoti |
| A06 | [mappa.js](../mappa.js) | mapState, markup, changes | Proietta campi, edifici, merci, siccità, ponte e transizioni SVG | Atlante reattivo di sviluppo urbano | E/B: mappa-asset.js; oggi passiva; separare hotspot accessibili dalla regia |
| A07 | [mappa-asset.js](../mappa-asset.js) | Primitivi SVG e miniature | Composizione di case, castello, chiesa, granaio, banco e carro | Kit medievale da adattare alla bottega Laika | E/B: controllare scala, epoca, diritti e token; non copiare il renderer |
| A08 | [cronaca.js](../cronaca.js) | situation, reaction, turn, ending, achievements | Voci legate a stato, cronaca di conseguenze e profili finali | Feedback narrativo, gruppi con interessi e diario | E/B: nomi e soglie specifici; trasformare richieste in azioni vere |
| A09 | [storia.js](../storia.js) | Scene e scelte | Testi, obiettivi e contenuti medievali | Pack tematico per la nuova versione | D/A: revisionare fonti, mantenere fatti e simulazione distinti |
| A10 | [engine.js](../engine.js) | EpicaEngine, select, advance, rewind, restore | Scena → esito → scena; validazione e replay narrativo | Racconti a bivi e riflessione | P/C per narrazione; X come core del nuovo gestionale; origine linguaggio-comunita |
| A11 | [locale.js](../locale.js) | get, set, pick, apply, bind | Preferenza IT/AR persistente e direzione RTL; pulsante compatto | Selettore condiviso tra gioco e verifica | E/A: parametrizzare chiavi, completare traduzioni dinamiche; non confondere selettore con localizzazione completa |
| A12 | [verifica.js](../verifica.js) | shuffle, validState, save, render | Ordine stabile nel tentativo, feedback progressivo, stato separato e punteggio primo tentativo | Quiz formativi e attività di trasferimento | E/B: domande.js, locale.js e DOM; isolare valutatore, non trasformare punteggio in voto |
| A13 | [laboratori.js](../laboratori.js) | Ordinamento, classificazione, scritto | Esercizi con progressione locale e riflessione non autocorretta | Compiti formativi diversificati | E/B: separare dati/valutatore/UI, traduzione incompleta |
| A14 | [classifica.js](../classifica.js) | request, rpc, normalize, validCode, validAlias, randomCode, hashCode | Adattatore Supabase con codice sessione, alias, punteggi e richieste RPC | Classifica di classe con backend separato | E/A: parametrizzare gioco e max; RLS/RPC e migrazioni da verificare, score client non certificato; non copiare progetto, chiavi o endpoint |
| A15 | [docente.js](../docente.js) | sessions, refresh, showQR, stop | Pannello docente, sessioni, QR, risultati e polling | Ingresso rapido e gestione classi | E/A: classifica.js, DOM, autenticazione e QR; verificare ruolo server e revoca; niente tracking |
| A16 | [classe-studente.js](../classe-studente.js) | Join/leave e feedback | Adesione alla sessione e alias locale | Modalità studente condivisa | E/B: namespace, consenso e accesso server; non trattare alias come anonimato assoluto |
| A17 | [scripts/build-site.cjs](../scripts/build-site.cjs) | Whitelist runtime → dist | Distribuzione controllata di file necessari | Pubblicare Pages senza fonti interne | P/A: adattare whitelist; non pubblicare reference/ |
| A18 | [docs/QA.md](../docs/QA.md) | Test contabili, scenari e browser | Traccia dei controlli tecnici e dei limiti | Protocollo di regressione | D/A: aggiungere test ludici Laika, prova reale e revisione indipendente |

## Adozione

Fonti trasversali: [RIUSO](RIUSO.md), [ECONOMIA](ECONOMIA.md), [QA](QA.md), [Laika](https://github.com/halmob01/laika). La priorità è un prototipo verticale con turni e ordini; riusare i calcoli, non importare la sequenza a cinque scene. Prima di pubblicare: completare localizzazione e test server, separare quiz e gestione, preservare salvataggi precedenti.

## Limiti e manutenzione

Analisi statica di sorgenti e documentazione selezionati; non eseguiti test, browser, partite, verifiche di licenza, sicurezza o servizi remoti. Prima di importare fissare commit, licenze, dipendenze, schema, API e test; preferire moduli canonici condivisi a fork divergenti. Registrare adattamenti ed evidenze nel progetto ricevente. Aggiornare questo inventario quando cambiano le componenti.

## Campagna V2

Vedi [roadmap e audit F02-01](roadmap-v2/PIANO-PR.md), [matrice trasversale](roadmap-v2/MATRICE-RIUSO.md) e [decisione baseline](roadmap-v2/F02-01-BASELINE.md). Le voci A01–A18 restano l'indice locale; ogni importazione va verificata e documentata. Inventario originale dalla PR #23, head c7e07b8a2c5351c8548af5b117e68fb89fb5b7df.

## Componenti campagna multiscala (F02-02, in revisione)

| ID | Sorgente | API | Riuso e limiti |
|---|---|---|---|
| A19 | core/campaign.js | createCampaign, validateConfig; initial/preview/commit/resume/replay/serialize/restore/view | Orchestratore puro e parametrico; fixture neutra in settimane, calendario, durata configurabile, pausa e ripresa; non è UI o backend |
| A20 | economia.js fieldCampaign | validOrders, eventAt, resolveCycle; legacy step/replay | Kernel agricolo recuperato da #24, una sola risoluzione; parametri medievali da separare gradualmente |
| A21 | packs/feudo/campaign.js | create, config, summarizeTurn | Adapter di contenuto; esempio di come integrare il core con un dominio. Non sommare stock; summary limitato ai flussi agricoli attuali |
| A22 | tests/campaign-core.test.cjs | fixture neutra, parity, replay, boundaries | Test riusabili come modello per qualsiasi campagna; nessuna affermazione di esito finché CI non è osservata |

Contratto, provenienza, esempio e limiti in [F02-02-CAMPAIGN-CORE](roadmap-v2/F02-02-CAMPAIGN-CORE.md). Nessun runtime pubblicato.

## Verticale agricola F02-03 (in revisione)

| ID | Sorgente | API | Riuso |
|---|---|---|---|
| A23 | core/session.js | create/read/setDraft/commit/resume/reset | Controller generico con porte storage e validazione, utilizzabile con altri giochi e UI |
| A24 | packs/feudo/survival.js | create/config/canOrder/forecast/summarizeTurn | Pack agricolo, kernel condiviso con V1; esempio di politiche, crisi e proiezioni senza seed |
| A25 | packs/feudo/field-ui.js, preview/campaign.css | Pannelli campi/KPI, ordini, policy, ledger, mappa | Adattamento campi-ui #24, widget generici da estrarre nel riuso effettivo successivo |
| A26 | scripts/build-preview.cjs, tests/browser_campaign.py | build isolata, test touch/desktop, screenshot | Pattern di preview senza deploy e QA browser |

Vedi [contratto e QA F02-03](roadmap-v2/F02-03-CAMPI-SURVIVAL.md). Nessun asset nuovo; esiti CI da verificare.

## Aula e tutorial F02-04 (in revisione)

| ID | Sorgente | API | Riuso |
|---|---|---|---|
| A27 | core/classroom.js | transport, student, rankRows, normalize/validCode/validAlias | Controller aula neutro, game/version e trasporto iniettati, identità idempotente, classifica per checkpoint |
| A28 | packs/feudo/field-ui.js | mount(host, options) → render/read | Renderer condiviso tutorial e campagna, storage/seed/azioni iniettati; pack-specifico |
| A29 | supabase/campaign-classroom.sql | campaign_student / campaign_teacher | Contratto generico, ACL/ownership/capability, staged; non applicato, test SQL fixture |
| A30 | packs/feudo/classroom-ui.js, teacher-ui.js | ingresso, prologo, QR, dashboard | Adattamento pattern Feudo I e docente V1; core condiviso, UI da parametrizzare al riuso successivo |
| A31 | tests/browser_classroom.py, tests/campaign-classroom-db.sql | due context e fixture SQL | QA multi-client e autorizzazione senza dati reali |

Vedi [F02-04-CLASSROOM-TUTORIAL](roadmap-v2/F02-04-CLASSROOM-TUTORIAL.md); nessun esito CI nuovo dichiarato, nessuna migrazione applicata.

## F02-05 — Popolazione e lavoro (in revisione)

| ID | Sorgente | API | Riuso |
|---|---|---|---|
| A32 | core/workforce.js | allocate, reconcilePopulation | Pool intero di lavoro, capacità e bilancio di popolazione; neutro per industrie, logistica, altri giochi |
| A33 | packs/feudo/population.js | allocation, production, population | Policy di specializzazione e adattamento kernel; coefficienti di pack |
| A34 | tests/population-labor.test.cjs | neutral fixture, labor/ledger parity | Test portabilità, conservazione e versionamento |

Vedi [F02-05](roadmap-v2/F02-05-POPULATION-LABOR.md). CI nuova da verificare.

## F02-06 — Commercio (in revisione)

| ID | Sorgente | API | Riuso |
|---|---|---|---|
| A35 | core/market.js | quote, settle | Exchange puro con domanda/offerta, limiti, spread, capacità, budget e scorta obiettivo; neutro per giochi economici |
| A36 | packs/feudo/trade.js | quote, options, validPolicy, reliefCost | Parametri commerciali specifici di Feudo, collegamento permanente e integrazione kernel |
| A37 | tests/trade.test.cjs | neutral fixture, route/import/ledger parity | Test di conservazione, spread, capacità e compatibilità |

Vedi [F02-06](roadmap-v2/F02-06-TRADE.md). Nuova CI da verificare.

## F02-07 — Cantieri (in revisione)

| ID | Sorgente | API | Riuso |
|---|---|---|---|
| A38 | core/projects.js | initial, canStart, start, maintain, advance | Lifecycle puro di progetti permanenti, costi e capacità lavoro, prerequisiti e condizione |
| A39 | packs/feudo/urban.js | defs, prepare, work, benefits, finish, classify | Pack storico: infrastrutture e insediamento emergente, ledger e proiezioni |
| A40 | tests/construction-urban.test.cjs | neutral fixture, project/ledger/map parity | Test dei progetti, costo, decadenza e compatibilità |

Vedi [F02-07](roadmap-v2/F02-07-CONSTRUCTION-URBAN.md). Nuova CI da verificare.

## F02-08 — Società e potere (in revisione)

| ID | Sorgente | API | Riuso |
|---|---|---|---|
| A41 | core/relations.js | shift, lowest | Indicatori sociali limitati e selezione gruppo attivo; neutro per giochi politici e aziendali |
| A42 | packs/feudo/politics.js | initial, tribute, eligible, grant, update, conflict, respond | Regole storiche parametrate, consenso, richieste, carta, costi e rendita |
| A43 | tests/politics.test.cjs | neutral fixture, conflict, replay, ledger | Test di portabilità e conseguenze alternative |

Vedi [F02-08](roadmap-v2/F02-08-SOCIETY-POLITICS.md); CI nuova da verificare.

Catalogo ampliato a nove dilemmi: epidemia, contesa commerciale, confini, successione, corporazioni, maestro artigiano oltre ai tre iniziali. Soglie cronologiche e percentuali sono ipotesi didattiche, non stime storiche; epidemia generica, non peste del 1348 (fuori campagna). Mortalità differita riconciliata nel ledger e nella forza lavoro. Test aggiunti. F02-10 subordinata a CI verde.

## F02-10
#36 integrata (CI 46831879928). UI: pannelli details, priorità crisi mobile, indicatore insediamento, dialoghi IT/AR e cronaca decisioni. Riuso renderer mappa.js/mappa-asset.js e identità Feudo I; strade urbane, mercato permanente, piazza civica e recinti coerenti con stato. Nessun nuovo motore o asset esterno. Test browser aggiornati, CI da verificare. Nessun deploy.

### F02-11 — valutazione e simulazione
- `core/scoring.js`: `ratio(value,target)`, `weighted(metrics)` con value/target/peso; aggregazione pura per score, target positivi e valori finiti. Riutilizzabile per altri gestionali didattici; metriche in pack.
- `packs/feudo/score.js`: `profile(state)`, 5 dimensioni formative; adattare i pesi al dominio, non usare come voto certificato.
- `scripts/simulate-campaign.cjs`: `run(seed,strategy)`, `command(state,strategy)`, pattern simulatore strategico sul motore reale, report e fixture di raggiungibilità. Strategie specifiche Feudo; riusare struttura non coefficienti. Test `tests/balance.test.cjs`.

Controlli aula F02-12: pause-enrollment/resume-enrollment (stesso QR, nuovi ingressi bloccati, identità esistenti ancora abilitate), remove-player (cancellazione individuale dal server, conferma docente). Riutilizzabili attraverso transport e RPC scoped. Un partecipante rimosso può iscriversi nuovamente se le iscrizioni sono aperte; sospenderle prima. Non cancellano il salvataggio locale. Fixture DB e browser aggiornate, CI da verificare. Non sostituiscono rate limit a livello API né policy di conservazione approvata. Nessun SQL live o deploy.


## F02-14 — audit strategie
- A44: `scripts/simulate-campaign.cjs` esteso con porte `plan`, `respond`, `observe`, `details`; non cambia output legacy senza opzioni. Pattern di QA a seed accoppiati, conteggio decisioni/riprese, parità e misure di esito; adattare metriche al pack.
- A45: `scripts/audit-gameplay.cjs` e `tests/gameplay-audit.test.cjs`: strategie, report e test di coerenza; usa kernel e forecast esistenti. Vedi `docs/roadmap-v2/F02-14-GAMEPLAY-AUDIT.md`. 56 campagne V8 eseguite; nuova CI Node e browser da verificare. Nessun nuovo motore.


## F02-14b — ritmo candidato
- A46: engine v8 via `S.create(S.config(8))`, stesso orchestratore e kernel, limiti interruzione per turno con escalation e riserva scalata. Pattern riusabile senza riscrivere il motore; soglie e narrativa sono del pack. `U.classifySustained` distingue ingresso da tenuta per media occupazione osservata; nessun bonus economico. Runner `game` iniettato e test `paced-campaign.test.cjs`.
- Preview `?engine=8` separata da v7 e aula, storage separato, consigli contestuali da ledger e stato. Confronto e prove in `docs/roadmap-v2/F02-14B-PACED-CAMPAIGN.md`. CI e pilot pendenti.

- A47: `packs/feudo/quick-plans.js` (`choices(state,game)`, `objective`, `matches`), proposte contestuali pure e indicatori derivati, senza duplicare motore; UI mobile `field-ui.js` e `campaign.css`, pattern quick action + confirm + recap, IT/AR. Vedi `docs/roadmap-v2/F02-14B-QUICK-PLAY.md`; 2097 alternative validate, nuova CI e playtest pendenti.

- A47 aggiornamento F02-14c: `urbanStatus(model)` proiezione informativa di fondazione e lavoro urbano, e variante contestuale `intent: sustain` delle tre carte; nessun nuovo stato o motore. Contratto e limiti in `docs/roadmap-v2/F02-14C-URBAN-CHOICE.md`.
