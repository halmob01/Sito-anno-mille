# F02-01 — Baseline verificata e decisione di riuso

Data: 2 dicembre 2026. Runtime pubblico congelato al commit 784df120ca4d2482a1951ec780f8336547dfae2e. Questa PR non cambia runtime, schema, asset distribuiti o workflow di deploy. Branch di audit a partire dalla roadmap #25; non unire su main codice di campagna non validato. L'inventario locale A01–A18 della #23 è conservato integralmente e collegato; AGENTS riconcilia entrambe le versioni.

## 1. Baseline osservata (non esecuzione locale)

| Ref esatto | CI osservata | Evidenza |
|---|---|---|
| main 784df120ca4d2482a1951ec780f8336547dfae2e | [46631736979](https://github.com/halmob01/Sito-anno-mille/actions/runs/46631736979) success | job test e deploy success; parsing JS, Node, export audit, IT/AR, build dist e Chromium tutti success |
| #23 c7e07b8a2c5351c8548af5b117e68fb89fb5b7df | [46698898902](https://github.com/halmob01/Sito-anno-mille/actions/runs/46698898902) success | stessi passi, deploy skipped |
| #24 47f44a3e6a27bf3bb5d08012d27344592a25d1bc | [46703508463](https://github.com/halmob01/Sito-anno-mille/actions/runs/46703508463) success | stessi passi, inclusi campi-game e campi-integrazione, deploy skipped |
| #25 f53c19fce48576d2ca8c5cdb16f05bc4950f2e16 | [46816607304](https://github.com/halmob01/Sito-anno-mille/actions/runs/46816607304) success | stessi passi, deploy skipped |

Verificati gli esiti e gli step dei job tramite GitHub Actions, non dedotti da README. Il clone locale è fallito per DNS (Could not resolve host github.com). Non abbiamo eseguito nuovamente Node o Playwright in locale, né esaminato screenshot della partita; nessuna prova con studenti o Supabase reale. Il run della presente PR dovrà confermare il nuovo test di baseline. L'allowlist di scripts/build-site.cjs pubblica 26 file runtime e .nojekyll, esclusi reference, test e roadmap. Il workflow .github/workflows/test.yml contiene deploy automatico su main dopo test, anche per PR documentali una volta unite: è una nuova distribuzione della V1, non un rilascio V2. La documentazione DISTRIBUZIONE e README precedenti non descrivono più lo stato reale; non seguirle per decidere la pubblicazione. Conservare il workflow finché non viene progettato un gate di rilascio esplicito; V2 deve stare su branch non main e in artefatti preview.

## 2. Inventario e provenienza

Scoperta via elenco repository dell'account e alberi Git ricorsivi (non troncati per gli alberi qui registrati). Componenti principali già mappati in MATRICE-RIUSO e A01–A18. Sorgenti e test selezionati letti; non è revisione di ogni riga di ogni repo. Le repository non pertinenti (progetti creativi/editoriali, comunicazione, archivi, siti informativi) non vanno importate indiscriminatamente. Riutilizzare codice privato solo dopo autorizzazione alla pubblicazione e controllo licenze/riservatezza; questo audit non esporta codice privato.

| Repo / commit main verificato | Esito |
|---|---|
| sito-feudo 453d64ea596bc91ef2f55115ddcf926747fe6d5f | riferimento originale del game design, ordini, crisi e mappa; non copiare il monolite |
| sito-game-template1 045975ab71e90b045a37d92a776d6bb53939d6ff | **sorgente prioritaria nuova**: il primo Feudo già modularizzato; motore, prologo, UI, mappa, CSS, i18n |
| sito-gioco-modernit- 9c3a11e3c9ba2bb32a356df45481b078ae441099 | README e motore identici per blob al template; non mantenere due sorgenti equivalenti. Prima di importare altri file confrontarne i blob |
| laika 413de4bb0008593e6d96ec00aeca2120a5863b9a | candidato infrastrutturale, turns/schema/engine/queue/chain e test neutri |
| autocorso bb9c1ca9eabb58425a0c3dad08b40806cc5d6dd1 | catalogo e convenzioni; consultare come indice, non copiare il corso |
| corso-arabofoni 88a9b02563af5420de6101bbf0bee47c543a4600 | pattern storage e confini, controlli esercizi; test local-progress e browser-second-course individuati |
| laboratorio-ele 1c91a9e83d46e3b14be5c327724c97082695a594 | evidenze e validazione; motori di circuiti/PLC non pertinenti |
| proteotipo 24e4f3eade00c2681314ce5eec120166d54e9c8f | validazione server bounded; non secondo backend |
| m_app 8dbaac7606aa434d98768b7b69ee06e3d25ab078 | shell offline facoltativa, non cache di sessioni/risposte |
| design-exp 14a13c6939762e52e02e27696316dd2ea719a477 | main non contiene i kit del ramo citato nel catalogo; consultare ref kit pertinente prima di importare |
| videogioco-scuola ce0816c3b8659e65b2507499872b23827f80862b | gameData e movement con test; non serve movimento giocatore né Phaser per mappa passiva |
| linguaggio-comunita 33b9a87f0de59421a58ddf43e121a329b1cf8af4 | docs/RIUSO-MOTORE conferma provenienza dal template; engine narrativo già presente |
| epica-romanzo 433cf6cdf7538f101064b83651063b442a84e7ce | engine, UI e verifica narrativa; non loop economico |
| bilancio-competenze 3ad75c2cc0317cfb6bf2feaec1aaf300e1db0022 | inventario BC05/06: merge a tre vie, salvataggi revisionati; BC12 area docente. Da valutare per conflitti/ripresa, non fondere log di partita senza regole |
| quiz-ele-epica 526b887f11a3b5581dac924c70a1f64112513d96 | app quiz e Sheets: esclusi, già esistono quiz e Supabase |
| modernit--semplice 4356da7691a5998570e811b7c3d20bdf696f6948 | solo index.html, nessun kit separato individuato, bassa priorità |
| info-gioco da71fb206a105824212e29fd2369b244cdf1184b | solo README vuoto di funzionalità |
 
Altre repo con possibili componenti (3DMapBuilder, Demo-ele, babel-sito, elettronica, sito-filosofia, Mostra-Memoria, Russo-alfabeto): non esaminate in profondità; prima di una feature grafica, UX o verifica cercare eventuale codice/inventario pertinente. Non è giustificato imporre 3D, simulazione elettrica o un framework nuovo a Feudo. La ricerca di riuso resta obbligatoria ad ogni PR, non un controllo fatto una volta sola. Nessun componente è dichiarato importabile senza licenza e test.

### Scoperta decisiva: template di Feudo I

[Template modulare](https://github.com/halmob01/sito-game-template1/tree/045975ab71e90b045a37d92a776d6bb53939d6ff). Lettura di README, motore.js, prologo.js, interfaccia.js, comune.js, config.js. Fonte diretta per F02-04/F02-10: vIntro, vTut, start, beginGame, tutNext, renderHud, renderProgress, orderRow, vMap, vTick, confirmOrder, endTurn, diffChips, prologo SVG. Preferire estratti puri e pattern UX, non tradurre a mano di nuovo una UI già presente. Prologo storico di Roma non va copiato come contenuto; nuovi testi illustrano il feudo dopo il Mille. Prologo e tutorial sono distinti; il tutorial usa core reale con stato isolato. Il template mantiene globali, testi specifici, salvataggi non versionati, vecchia autenticazione client e Sheets: non adottarlo integralmente, non copiare config, password/hash, token o tracker. Test e licenze da verificare prima di estrarre. I due template condividono blob motore 4f9121d866d4fb4c7986f0578d578638d59c5b84 e README 6645b743b6b25264b3d4a021fa599c08a582b471.

### Laika: infrastruttura sì, sostituzione economica no

Lettura src/core/turns.js, schema.js, engine.js, queue.js, chain.js, tests/turns.test.js, docs/CREARE-UN-GIOCO.md e bottega/catalogo.json. turns.js contiene draw, validateTurnGame, initGame, turnAction, workersOf, targetsOf, committed, ready, shortfalls, progetti, mercato, riserve e crisi. engine.js contiene matches e applyEffects con clamp; queue.js simula pazienza e uscite di gruppi, chain.js simula capacità e inceppi della filiera. I test coprono gestione, riproducibilità, punti azione, lavori lunghi e scenari neutri. Ma turnAction è accoppiato al contratto act/episode con turni dichiarati, fasi e mutazioni degli indicatori; clamp non equivale a conservazione contabile. Una copia integrale imporrebbe un secondo stato o la riscrittura di season. **Scelta per F02-02: adapter/estratti minimi (draw già recuperato nella #24), non fork completo.** Valutare registry, progetti, ordini, code e filiere per i loro contratti; riusare i test e non sostituire i ledger. Parità eseguibile del futuro adapter è un gate della F02-02, non affermata da questa analisi statica.
 
Catalogo Bottega dichiara esplicitamente autore/licenza di ridistribuzione da confermare e molte architetture di Russia XVIII–XX sec. Nessun asset Bottega copiato in questa PR. Usare miniature Feudo II già esistenti, e motivi generici solo dopo verifica documentata.

## 3. Decisione su PR #24 e parità

La #24 non è un nuovo motore: campi-game.js esporta economia.fieldCampaign e non ha formule proprie. fieldCampaign usa E.season, draw di Laika, due ordini, budget cumulativo, trade incompatibili, six-harvest replay e timeline. I sei raccolti sostituiscono il primo raccolto, gli altri quattro proseguono senza reset. I test del ramo verificano:
- uguaglianza E.replay con G.replay e anno 6, stock 20, monete 72 (seed 0, fixture specifica), mismatch rotazione e piani invalidi;
- convalida/ripresa bozze, dieci raccolti fino al Comune, ledger di grano, esito carestia;
- budget cumulativo, immutabilità, otto seed, conservazione grano e monete, replay, strategia senza ordini in crisi; ricerca limitata (non prova bilanciamento globale).
 
**Decisione:** conservare #24 come sorgente canonica di estensione agricola e relativa fixture; non unirla a main (cambierebbe il gioco pubblicato). F02-02 deve acquisire su branch V2 le parti valide del commit esatto e i test, mantenendo un solo bilancio; F02-03 estende il ciclo alla campagna, non introduce un sottogioco isolato. Non eliminare la PR o sovrascrivere il branch. Una prova di equivalenza di legacy e six-harvest deve accompagnare il refactor.

| Capacità | Sorgente | Evidenza / gate successivo |
|---|---|---|
| formule agricole, anno, ledger | V1 agriculture/economy | Node test V1; fixture gold aggiunte qui |
| ordini cumulativi, replay e continuità | #24 | CI verde, test campi; estendere a campagne multiscala |
| due ordini, crisi e avviso | Feudo I/template | API letta, da adattare e verificare |
| progetti, allocazione, mercato, effetti | Laika | test sorgente letti, adapter/parità da realizzare |
| nome, tutorial e HUD | template | funzioni lette, test browser F02-04 |
| classifica, QR, sessione | Feudo II | unit/browser di baseline, schema/RLS e due client reali ancora da verificare |
| storage iniettato e confini | corso-arabofoni | pattern letto, test fixture neutra nel nuovo core |
| asset e mappe | Feudo II/Bottega | renderer esistente; licenza/epoca Bottega non risolte |

## 4. Problemi tecnici da bloccare con test

- Il modello attuale usa season ad ogni scelta di scena: una nuova azione non deve produrre un altro raccolto. fieldCampaign ha limite fisso 6 e parte con stato diverso dalla legacy; separare configurazione versionata e migration, non ricalcolare il vecchio salvataggio con nuove regole.
- Formule già utili ma parametri fissi: seed 8, tributo 7, lavoro min .5, tasso crescita +2, campo market/route, prezzo unitario. Non trattare questi coefficienti come dati storici. Documentare precedenze, limiti dei prezzi, popolazione e costi; bloccare NaN/Infinity, input non validi, sovrapposizioni di ordini. Non modificare la V1 in questa PR.
- V1 non può perdere completamente (people minimo 1) e non modella città autosostenuta; F02-03/11 devono introdurre una condizione di sconfitta esplicita, distinta da crisi recuperabile. Verificare che un incremento locale non renda il turno successivo troppo facile.
- QR docente conservato in Map volatile e hash in DB; ingresso studente ancora pannello separato, reset quiz all'adesione, invio score 0–8 in classifica-quiz.js. Correggere F02-04 e proteggere dati/sessioni; non duplicare Supabase.
- Test di bilancio non misurano il divertimento; allievo finto, osservazione docente e studenti restano gate.

## 5. Conclusione di tranche

G1: inventario iniziale ampliato, ref fissati, decisione statica Laika/template/#24. Non completata la ricerca di ogni sorgente secondaria né licenze di tutti gli asset; bloccare importazioni non verificate.
G2: prove CI baseline e #24 osservate, test di snapshot legacy aggiunti; verificare CI della presente PR. Parità completa del nuovo adapter non ancora possibile.
G3: smoke Chromium baseline/#24 realmente riusciti; screenshot, prove fisiche e playtest non effettuati.
G4: skill didattiche consultate in roadmap; audit IT/AR CI verde per baseline e #24. Nessun nuovo contenuto didattico; semantica del modello esteso da verificare nelle PR che la cambiano.
G5: inventari riconciliati, stato aggiornato; nessuna pubblicazione o modifica remota dati. PR #25 e #23 ancora da riconciliare in ordine; preservare questa evidenza.

F02-01 è candidata al completamento dopo CI di questo ramo e revisione del perimetro di riuso. Non procedere a F02-02 come se il nuovo motore fosse già verificato.

## Addendum: granularità temporale (decisione docente, 2 dicembre)

Superata l'ipotesi dei 60 turni annuali. La campagna copre un arco storico di secoli; quattro stagioni orientative, prima agricola annuale, poi turni pluriennali configurabili. L'audit precedente resta valido: season() è il ciclo produttivo, #24 è la fixture agricola, Laika offre componenti per orchestrazione, non un secondo bilancio. F02-02 costruisce il core multiscala secondo PIANO-PR §2.1; F02-01 non implementa il motore. La parità annuale resta necessaria per preservare V1 e #24. Aggiungere prove su durata, eventi con pausa, ripresa, scadenze, politiche e aggregazione in F02-02.
