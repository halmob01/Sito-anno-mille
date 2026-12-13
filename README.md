# FEUDO II — Dal feudo alla città

Secondo capitolo di Feudo, prima annualità IeFP. Versione pilota in italiano: 13 scene, 5 decisioni, laboratorio agricolo, mappa dinamica, salvataggio locale e attività conclusiva. Le scelte gestionali dipendono da risorse, disponibilità di mercato e costi; percorsi condizionati dalle risorse.

## Avvio

`node scripts/build-site.cjs` crea la distribuzione; `python -m http.server 8000 --directory dist` la serve su http://localhost:8000. Test: `node --test tests/*.test.cjs`. Per il collaudo Chromium, installare Playwright e seguire la CI. Non servire la root su una rete accessibile agli studenti.

## Architettura

`engine.js` importato senza modifiche; `storia.js` dati narrativi; `agricoltura.js` calcoli; `economia.js` modello deterministico e vincoli; `mappa.js` SVG; `app.js` UI; `verifica.js` quesiti e correzione; `laboratori.js` ordinamento e classificazione formativi. CSS importato e integrazioni in `anno.css`. I materiali precedenti in `reference/` non vanno pubblicati.

Vedi [progetto didattico](docs/PROGETTO-DIDATTICO.md), [riuso](docs/RIUSO.md), [modello economico](docs/ECONOMIA.md), [QA](docs/QA.md), [regole](AGENTS.md). Baseline precedente alle missioni: run 87 superato (11/11 test Node, audit automatico IT/AR senza errori o avvisi, Chromium mobile e desktop). Non ancora validato con studenti, su telefono fisico o da un revisore linguistico. Quantità e indicatori sono didattici, non dati storici. Chiave salvataggio v2; progressi precedenti non migrati.

## Attività formative e arabo

Otto quesiti bilingui con opzioni mescolate, feedback graduato, punteggio al primo tentativo non valutativo. Supporto arabo facoltativo per le 13 scene, le alternative e i loro esiti, i prerequisiti delle scelte bloccate, istruzioni del laboratorio agricolo e glossario. Interfaccia gestionale e laboratori finali restano in italiano. `domande.js` contiene la banca, `ar.js` i testi di supporto. La CI esporta e controlla entrambe le banche con lo script della skill. Traduzione e collaudo con studenti ancora da validare.

## Uso in aula

[Guida docente](docs/GUIDA-DOCENTE.md) con percorso di 45 minuti, due traiettorie gestionali confrontabili, obiettivi e griglia di osservazione. [Distribuzione controllata](docs/DISTRIBUZIONE.md). Repository privata; nessun deploy pubblico. La CI conserva per 14 giorni il pacchetto del solo sito quando tutti i controlli passano.

[Allineamento agli appunti](docs/ALLINEAMENTO-APPUNTI.md): matrice di copertura delle fonti effettivamente consultate, revisione semantica dei quesiti e limiti della versione pilota.

La revisione gameplay aggiunge cinque missioni, ricavi differenziati delle fiere, produzione artigianale e confronto delle risorse dopo ogni scelta; mappa passiva e quiz invariati. Verificare la CI della revisione prima del rilascio.

La revisione eventi introduce quattro dilemmi con una terza alternativa, notizie dipendenti dalla storia delle scelte e costi/benefici anticipati. Gli eventi sono deterministici per consentire confronto fra studenti e salvataggi coerenti; nessuna modifica alla mappa.

La cronaca (`cronaca.js`) presenta voci immaginarie con interessi differenti prima dei dilemmi, segnali degli eventi effettivamente avvenuti e un epilogo dipendente dai cinque raccolti. La mappa resta un indicatore passivo. La verifica finale è invariata. QA: test della cronaca, dei costi condivisi, regressione SVG e browser; validazione in aula e linguistica ancora necessarie.

## Laboratori operativi nelle missioni

Tre decisioni (riserve, mercato, borgo) consentono di confrontare piani discreti prima di confermare. `pianificazione.js` usa lo stesso `economia.assess` della decisione effettiva: grafici di distribuzione del grano, ricavi netti e composizione della popolazione sono proiezioni del modello, non stime storiche. La conferma è l'unico momento in cui si registra una decisione; cambiare piano non modifica il salvataggio. I vincoli delle scelte restano applicati. La mappa rimane passiva e il quiz invariato. Il supporto arabo comprende istruzioni e valori dei tre laboratori, da validare linguisticamente. Le proiezioni non sono una nuova meccanica economica: si confrontano le politiche già previste, senza assegnazione libera sacco per sacco. I test verificano conservazione, assenza di mutazioni e corrispondenza al replay, oltre al percorso browser mobile/desktop.

## Feedback visivo

Pittogrammi SVG locali per risorse e stazioni operative; schede delle scelte con costo e vincoli associati semanticamente; variazioni firmate delle risorse dopo una decisione effettivamente confermata; microanimazioni di 180–325 ms complessivi, disattivate con `prefers-reduced-motion`. Nessun suono automatico, punteggio o dipendenza esterna aggiunta. Mappa, modello economico, testi storici e verifica invariati. Smoke test esteso a pittogrammi, feedback e modalità movimento ridotto; revisione visiva su dispositivi fisici e in aula ancora da effettuare.

### Gestione diretta del grano
Nei piani di investimento e vendita si può regolare la quantità conservata (slider o pulsanti ±). Il resto viene venduto; l'anteprima, i costi e il salvataggio usano la stessa quantità. I piani storici senza quantità esplicita mantengono i valori precedenti. Il motore narrativo e il quiz non cambiano. Ribilanciamento agricolo e nuovi eventi sono interventi separati.

### Bilanciamento agricolo
Le nuove partite applicano un costo di riorganizzazione iniziale alla triennale (−30% del raccolto potenziale soltanto nel primo turno); mantenere la biennale offre più scorte immediate e la possibilità di passare alla triennale al turno degli attrezzi con altre cinque monete. I coefficienti sono scelte di game design, non dati storici. Le partite precedenti senza piano di transizione mantengono il comportamento originario.

### Imprevisti persistenti
Ogni nuova partita ha un seme locale casuale salvato con le scelte: notizie, anteprime e bilanci rimangono stabili dopo ricarica e indietro. Nel mercato: maltempo, siccità o ponte crollato; nel borgo: domanda di utensili o carenza di ferro. Gli imprevisti modificano raccolti, viaggi, pedaggi e costi dei materiali. Le partite precedenti senza seme conservano lo scenario originale. Nessun dato del seme viene inviato alla classifica.

### Dimensione della bottega
Nel borgo si possono specializzare da 2 a 6 abitanti (restano le alternative 0 e 1). Servono eccedenze pari a 2n+1 dopo la riserva e due monete per ogni posto oltre il secondo. L'anteprima mostra il raccolto successivo e la produzione possibile con il patto. La previsione non impegna il giocatore a quel patto. Numeri ipotetici, non stime storiche. Vecchi piani senza quantità mantengono due artigiani.

### Consiglio del borgo
Il patto signorile consente di negoziare un tributo da 4 a 7 sacchi, versando 2 monete per ogni sacco in meno. L'associazione può chiedere un riconoscimento negoziato con almeno 2 artigiani e 5 monete (tributo 5 sacchi). Il granaio comune ha un obiettivo di 8–20 sacchi, limitato dalle risorse. L'anteprima e l'esito distinguono accordo, associazione, riconoscimento e riserva comune. Tutti i coefficienti sono ipotesi ludiche, non condizioni storiche universali. I default mantengono le risorse precedenti.

### Cronaca delle famiglie
I personaggi immaginari Gisla (contadina), Oberto (mercante), Lanfranco (fabbro) e Gualtiero (amministratore del signore) rappresentano i rispettivi ruoli attraverso le generazioni, con dialoghi che dipendono da scorte, investimenti, rotta commerciale e specializzazione. Una reazione segue ogni scelta. Il finale presenta traguardi non competitivi con condizioni ed evidenze, senza punteggio aggiuntivo; è possibile ripartire con lo stesso scenario per confrontare strategie. Economia e classifica immutate.

La coppia iniziale immaginaria è Anselmo e Berta. I nomi sono scelte narrative, non identificazioni di persone documentate. I riferimenti storici originali del primo Feudo non vengono riscritti.

### Atlante reattivo
Ponte interrotto e campi secchi riflettono le condizioni effettive del modello; carri con merci vendute, produzione artigiana e nuovi edifici hanno brevi animazioni soltanto dopo conferma. Nessuna interazione, animazione continua o effetto economico aggiuntivo; ricarica e mappe finali statiche; rispetto del movimento ridotto. Il ponte e le miniature sono rappresentazioni schematiche.

### Localizzazione (bozza)
Preferenza unica `feudo-language` tra gioco e attività finale; fallback alla precedente preferenza del quiz. Cambio lingua senza alterare decisioni, seed, punteggio e ordine delle risposte. Testi delle scene e scelte da `ar.js`, metriche da `pianificazione.js`, voci dalla cronaca. La bozza non va integrata prima della copertura completa di UI, mappa, feedback dinamici, laboratori, classifica studente e verifica RTL; revisione madrelingua necessaria.

## Anno Mille: dal villaggio alla città (nuovo gioco)

Sorgenti in `gioco/`, pubblicato in `campagna/` da `scripts/build-public-pilot.cjs`. Gioco a 20 turni sul modello di Guerra totale, con la mappa di Feudo II al centro. Regole, decisione, misure e limiti in [docs/ANNO-MILLE-GIOCO.md](docs/ANNO-MILLE-GIOCO.md). Prova veloce: `node scripts/build-gioco.cjs && python3 -m http.server 8000 --directory dist-gioco`. Simulazioni: `node scripts/simulate-gioco.cjs 200`.

## Campagna V2 (sviluppo separato)

[Piano esecutivo](docs/roadmap-v2/PIANO-PR.md), [inventario componenti](docs/COMPONENTI-RIUTILIZZABILI.md), [baseline e decisioni F02-01](docs/roadmap-v2/F02-01-BASELINE.md), [stato lavori](docs/roadmap-v2/STATO-LAVORI.md). Il runtime attuale è la V1. Il workflow pubblica automaticamente main dopo i test: la V2 resta su branch non pubblicati fino all'approvazione.
