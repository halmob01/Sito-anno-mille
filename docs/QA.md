# Stato QA

Prototipo italiano: 13 scene, 5 decisioni, laboratorio agricolo, bilancio del raccolto legato alle scelte, mappa con mercato e sviluppo urbano, salvataggio locale e quattro quesiti di trasferimento con feedback; risposta libera non autocorretta.

Controlli predisposti: sintassi JS e test Node in GitHub Actions (32 percorsi, ripristino, rotazioni, bilanci, chiavi). Esito CI non ancora disponibile al momento dell'integrazione. Audit didattico completo, traduzione araba, collaudo browser/mobile e revisione docente ancora necessari. Le ipotesi numeriche del bilancio e gli indicatori sono didattici, non stime storiche. Il bilancio è derivato dalle scelte, ma non vincola ancora tutte le decisioni narrative. Nessun tracking attivo nel runtime. Non pubblicare reference/.

Avvio: `python -m http.server 8000`; test: `node --test tests/*.test.cjs`.

## Iterazione economia e laboratori

Matrice: calcolo eccedenze e deficit (quesiti 1,4); localizzazione botteghe (2); borghesia (3); nesso causale in un percorso specifico (CO-ORDINE); reddito mercantile vs rendita (FO-SMISTA); spiegazione libera (docente). Nessun voto per i laboratori. Revisione semantica preliminare: ordinamento circoscritto al percorso di una famiglia, non cronologia universale; classificazione con categorie disgiunte nel caso proposto. Da migliorare: feedback graduato, audit dei distrattori del quiz precedente, traduzione araba, collaudo con studenti. Test del modello economico predisposti ma esito non ancora osservato. Non dichiarare validato il materiale.

## Vincoli gestionali

Verificati eseguendo il codice JS effettivo della branch con un harness compatibile con le sette funzioni di test e le asserzioni utilizzate (non il runner Node ufficiale): 7/7 passati. Esplorazione aggiuntiva delle scene consentite: 112 stati visitati, 14 percorsi completi, 10 alternative bloccate nei rispettivi stati, nessun vicolo cieco, nessuna violazione dei bilanci alimentari e monetari. Controllo sintattico dei 10 sorgenti JS/CJS esaminati. I 32 percorsi del test core riguardano il motore narrativo non vincolato, non quelli giocabili con il modello economico. La CI ufficiale, il DOM/browser reale, l'audit pedagogico completo e la traduzione araba restano da verificare. Nuova chiave di salvataggio v2 (i progressi del prototipo non vengono migrati). La mappa usa lo stato economico, mentre gli indici narrativi rimangono illustrativi. I coefficienti dei vincoli non sono dati storici.

## Mappa e interfaccia

Riutilizzati direttamente i primitivi SVG `pTree` e `pStripes` dal prologo Feudo I; castello, case, chiesa e mercato sono adattamenti SVG delle forme originali, non un porting del canvas. Campi e borgo seguono lo stato effettivo, legenda e risorse numeriche in evidenza, indici narrativi e bilancio espandibili. Anteprima delle conseguenze prima delle scelte, focus sulla nuova scena e scorrimento su mobile. Verifiche eseguite su sorgenti JS effettivi tramite harness: 9/9 test passati; controllo sintassi e corrispondenza ID; percorso completo di 18 azioni fino al finale su DOM simulato, con salvataggio in fase end. Non è un collaudo browser reale: estetica, accessibilità visiva e touch rimangono da provare su dispositivo. La traduzione araba e l'audit completo restano aperti.

## Revisione didattica e supporto arabo

Fonte immediata: contenuti di storia.js e progetto didattico, prima annualità IeFP. Attività formativa, non prova sommativa. Otto quesiti a scelta (CO-SCEGLI, FO-PERCHE, FO-PREVEDI, FO-SCOPRI), più ordinamento, classificazione e spiegazione aperta preesistenti. Copertura: rotazione (rotazione), eccedenze (surplus/crisi), demografia (demografia), mercato (ponte), borghesia (borghesia), specializzazione (mestiere), autonomia (autonomia). Il caso del ponte è un trasferimento simulato, non fonte storica. La risposta libera resta da discutere col docente.

Errori diagnostici: frazione della superficie (metà/tutto); omissione di voci nel bilancio; confusione fra dinamiche demografiche, semina e tributi; localizzazione commerciale confusa con fertilità o superficie; reddito mercantile confuso con rendita; segno del deficit; autonomia confusa con fine del potere signorile o assenza di leggi; passaggio di lavoratori interpretato come aumento o invarianza della manodopera. Feedback a due indizi e soluzione motivata al terzo errore o su richiesta. Punteggio solo al primo tentativo; nessun voto. Non è una misura indipendente della padronanza, poiché i quesiti sono formativi e il feedback dei primi può aiutare i successivi.

Controllo strutturale JS: 8/8 chiavi valide in entrambe le lingue, nessun duplicato esatto di consegna o opzione, posizioni corrette nel sorgente 3/3/2, rapporto lunghezza corretta/errata più lunga IT 0,86–1,06 e AR 0,89–1,13. Mescolamento per tentativo con indici stabili durante il render e la scelta lingua; distribuzione effettiva in browser non misurata. Esportatore e auditor Python della skill aggiunti alla CI; esito ufficiale non ancora osservato. Revisione semantica preliminare, non audit indipendente o prova allievo finto. La banca non sostituisce le verifiche cartacee. 

Arabo: traduzioni delle 13 scene e 10 etichette delle alternative disponibili come supporto opzionale, non interfaccia di gioco integralmente tradotta; quiz bilingue con RTL, testi, opzioni e feedback. Mappa, vincoli, feedback narrativi, laboratorio, ordinamento, classificazione e risposta aperta restano in italiano. Traduzione da verificare con parlante competente; nessun contenuto necessario è esclusivo dell'arabo. Bloccanti per pubblicazione definitiva: verifica in browser/mobile, revisione docente e linguistica, audit completo e confronto integrale con gli appunti. Nessuna dichiarazione di validazione.

## Collaudo pre-pubblicazione

Corretto il mancato salvataggio del quiz: progressi, tentativi, ordine delle opzioni e punteggio sono persistenti in localStorage, separati dal gioco; ripristino con controllo strutturale e comando di reset dedicato. Migliorato il focus dopo feedback e avanzamento. Verifiche effettive tramite harness JS: 11/11 regressioni superate; DOM simulato del quiz: cambio lingua RTL, ordine invariato, indizio, ricaricamento, risposta dopo indizio senza punto, soluzione richiesta, risultato 6/8, ricaricamento finale e reset superati. Aggiunto tests/browser_smoke.py, eseguito dalla CI con Chromium in viewport 390×844 e 1280×900. Il test browser non è ancora stato eseguito/osservato: il container non può risolvere github.com e non può clonare la repository privata. Non dichiarare completato il collaudo browser né pubblicare come versione validata. Restano revisione linguistica, prova smartphone reale e audit didattico finale.

## Esito CI ufficiale (run 67)

Node 11/11, auditor IT 8/8 e AR 8/8: 0 errori e 0 avvisi in entrambi. Chromium avviato realmente; primo test fallito all'asserzione di cambio anno nel laboratorio agricolo. Correzione: riferimenti DOM locali, ascolto input/change; verifica esplicita dei singoli campi con attesa Playwright. Nuova CI avviata; esito da registrare. Non attribuire la causa con certezza prima del nuovo test.

## Distribuzione e diagnosi Chromium (run 70)

Il secondo run fallisce perché `select_option("1")` lascia il primo anno (valore 0, etichetta 1). L'argomento posizionale è ambiguo tra etichetta e valore: ora il test seleziona esplicitamente `value="1"` e continua a verificare Maggese e Legumi. Non è ancora dimostrato un bug del laboratorio in uso manuale. PR #6 integrata su richiesta. Il nuovo test serve `dist/` costruita da allowlist di 15 file runtime; l'artefatto CI viene caricato soltanto dopo tutti i test, inclusi gli audit e Chromium. Nessuna pubblicazione automatica; esito del nuovo run da verificare.

## Run 81 e selezione diretta dell'anno

Build della distribuzione riuscita: 15 file runtime + .nojekyll. Node e auditor IT/AR superati; Chromium ancora fermo al valore del menu anno, anche con value esplicito. La causa non è confermata. Sostituito il menu con tre pulsanti Anno 1/2/3 (aria-pressed), aggiornamento sincrono della rotazione e test delle transizioni 1→2→3 tramite click reali. Il controllo non è stato rimosso. Nuovo esito CI da verificare prima del merge. Nessun artifact generato dal run fallito.

## Run 87 — collaudo tecnico positivo

Commit verificato d81c660280ab073819aeef97b0d689dc8600d620; run 46413413557: Node 11/11, auditor IT e AR 8/8 con 0 errori/avvisi, build 15 file + .nojekyll, smoke test Chromium 390×844 e 1280×900 superati (gioco, rotazione, salvataggi, RTL, quiz, navigazione e overflow). Artifact 15375762526 generato; PR #7 integrata con squash 135a92a971bc5d87ef0eaff8170446aca3c16def. I precedenti esiti negativi sono storici. Non equivale a prova su smartphone fisico, Safari, revisione visiva umana o validazione con studenti. Guida docente aggiunta con due percorsi ricavati eseguendo il modello effettivo. Restano revisione docente, confronto integrale con gli appunti e revisione linguistica; nessuna pubblicazione pubblica.

## Revisione a fronte degli appunti Word

Riletti i tre DOCX della conversazione (lezione precedente, appunti Anno Mille, esercitazioni). Matrice e revisione semantica in ALLINEAMENTO-APPUNTI.md. Aggiornate 8 scene e relativi testi arabi, ampliato il supporto per esiti e scelte bloccate, precisato l'ordinamento causale. Nessuna variazione al modello o alle chiavi del quiz. Aggiunto controllo di copertura delle traduzioni. CI della nuova versione da osservare; rimangono validazione docente, revisione linguistica, prova su telefono fisico, nessuna pubblicazione.

## Rifinitura dopo revisione visuale (PR #8)

Adottati i tre Google Fonts esatti di Mappa del Feudo: Alfa Slab One, Public Sans e Cairo, senza stack fallback espliciti. Richiesta esterna limitata al foglio CSS autorizzato nel build; i font necessitano connessione al servizio Google. La CI verifica l'effettivo caricamento con document.fonts.load, non soltanto il nome dichiarato. Il finale confronta i valori del modello economico e due mappe, con cronologia decisioni; nessun indice astratto confuso con abitanti. Mappa arricchita con mercato, percorsi e marcatori botteghe. Mobile: mappa e bilancio collassabili, dashboard più compatta. Quattro micro-pratiche facoltative con feedback motivato (non valutative); missione e discendenti immaginari di Bodo nelle cinque decisioni. Risultati numerici mostrati dopo la scelta. Quiz con scenario solo quando pertinente, laboratori e scrittura sequenziali, risposta scritta e tappa conservate localmente. Il contenuto e le chiavi degli otto quesiti non sono cambiati; il modello economico è invariato. Restano da verificare la nuova pipeline, gli screenshot, la qualità della traduzione e la prova con studenti. Le micro-pratiche non costituiscono un test di trasferimento autonomo. Il salvataggio dei laboratori conserva la tappa, non i singoli clic.


## Collaudo complessivo dopo PR #13 (run 46427422674)
Commit 5532cdbe5a281df33b9e756a82cafe33eb0bc88b. CI conclusa con successo: sintassi, Node, audit IT/AR, build e Chromium su 390×844 e 1280×900. PR #13 integrata (4537dd44d42ff819b417eab339797820dd0b3564). Ispezionati 28 PNG reali dell'[artifact visuale](https://github.com/halmob01/Sito-anno-mille/actions/runs/46427422674/artifacts/15380424544). Baseline al momento della cattura, in pixel CSS:

| Schermata | Mobile | Desktop |
|---|---:|---:|
| Inizio | 1446 | 949 |
| Laboratorio campi | 1715 | 1420 |
| Prima decisione | 1263 | 1077 |
| Vincolo (prima della selezione) | 2017 | 1755 |
| Granaio (anteprima) | 2514 | 2236 |
| Mercato (anteprima) | 2566 | 2288 |
| Bottega (anteprima) | 2621 | 2259 |
| Finale prudente con cronaca aperta | 2529 | 1848 |
| Finale investimento | 2126 | 1487 |
| Quiz | 844 | 900 |

Valutazione: identità visiva coerente fra gioco e attività finale, testo e opzioni distinguibili, mappa leggibile nelle catture; ritmi decisionali ancora appesantiti da pannelli ripetuti e distanza tra scelta, anteprima e conferma. La cattura full-page con elemento sticky non rappresenta una singola viewport. Correzione in branch ux/collaudo-ritmo: due colonne operative desktop, riferimenti IT/AR accorpati (traduzioni mantenute), anteprima raggiunta direttamente su mobile, pulsante Cambia piano con focus restituito alla scelta, compattezza dei riquadri. Test estesi: larghezza a ogni cattura, log altezze, budget mobile <2400 px per le tre operazioni, focus e posizione reciproca desktop. Non sono ancora disponibili esiti e PNG della correzione; il budget è un obiettivo verificato dalla nuova CI, non un risultato misurato. Nessuna modifica alle meccaniche, alle chiavi, alle fonti storiche o alla mappa. Restano prova con studenti, tempo reale di svolgimento, telefono fisico, Safari e revisione madrelingua. Versione pilota, non validazione definitiva.


## Esito definitivo PR #14 — run 46428317682
Commit verificato ab74a3c1da75656b8cd015b9be8b70fc24f11965, integrato con squash 48b011a24b5f4fdfb79333586c87c7577e2e0c0d. CI conclusa con successo: Node 21/21, audit IT/AR senza errori o avvisi, build, Chromium 390×844 e 1280×900, artifact sito e screenshot. Il test di layout verifica assenza di overflow orizzontale a tutte le catture, focus mobile, ritorno alla scelta, colonne desktop e budget di altezza delle tre operazioni su mobile (<2400 px). Misure effettive estratte dai log:

| Schermata | Mobile prima → dopo (px) | Desktop prima → dopo (px) |
|---|---:|---:|
| Prima decisione | 1263 → 1112 | 1077 → 949 |
| Vincolo | 2017 → 1680 | 1755 → 1302 |
| Granaio | 2514 → 2115 | 2236 → 1551 |
| Mercato | 2566 → 2215 | 2288 → 1623 |
| Bottega | 2621 → 2284 | 2259 → 1594 |

Le schermate iniziale, del laboratorio dei campi, del finale e del quiz conservano le precedenti altezze. La riduzione riguarda il percorso decisionale; non implica una riduzione misurata dei tempi di apprendimento. Versione pilota tecnicamente collaudata su Chromium, non validata con studenti, su telefono fisico, Safari o da un revisore madrelingua. [Run CI](https://github.com/halmob01/Sito-anno-mille/actions/runs/46428317682).


## Revisione mappa — atlante illustrato
Riferimento consultato: [catalogo Bottega di Laika](https://github.com/halmob01/laika/blob/413de4bb0008593e6d96ec00aeca2120a5863b9a/bottega/catalogo.json) e [kit campagna](https://github.com/halmob01/laika/blob/413de4bb0008593e6d96ec00aeca2120a5863b9a/prototypes/kit-campagna-villaggio/kit-campagna-villaggio.html). I simboli campagna-sacchi, campagna-carro, campagna-granaio e campagna-banco-fiera sono pronti nel catalogo ma riferiti alla Russia centrale XVIII–XIX secolo. Il catalogo richiede conferma della licenza per ridistribuzione: nessuna importazione diretta di tracciati, architetture o motore. Miniature originali a scala ridotta in mappa-asset.js, ispirate ai motivi rurali generici e integrate nella palette Feudo. Non rappresentano una ricostruzione archeologica.

Mappa 600×400 (rapporto 3:2 invariato), con maggiore profondità, campi recintati, ponte, castello, chiesa, granaio, case, botteghe, mercato, carri e vegetazione. Il modello resta invariato; il rendering distingue mercato non attivo, scambi occasionali, mercato locale e fiera, visualizza il livello indicativo delle scorte, il miglioramento degli attrezzi e il numero di botteghe entro i limiti grafici. La cinta muraria conserva la convenzione illustrativa del modello precedente: non è una conseguenza storicamente inevitabile né un nuovo evento economico. Nessuna interazione aggiunta. Le coordinate e il numero di case sono schematici. Test: tutti i 421 stati già raggiungibili, attributi semantici, numero di edifici/campi/botteghe, render deterministico, stati commerciali, catture browser di quattro fasi effettivamente ottenibili. Esito CI e revisione visiva della nuova mappa da registrare; non dichiarare collaudo completato prima della verifica.


## Gestione diretta del grano (iterazione 1)
Obiettivo formativo: osservare il compromesso tra riserva, liquidità, investimento e costo commerciale; non è una domanda a risposta giusta. Opzioni accessibili via slider, tastiera e pulsanti ±. Piano conservato nella cronologia e ripristinato dopo ricarica/indietro; modello precedente senza piano compatibile. Le scelte di non vendita continuano a conservare le eccedenze. Quiz e classifica invariati. Nuovi test unitari su bilanci, vincoli e replay. Audit semantico: quantità didattiche, nessun dato storico nuovo; le traduzioni aggiunte richiedono revisione. Restano collaudo browser e in aula, ribilanciamento della rotazione, eventi persistenti, revisione narrativa e verifica classifica. CI della PR da osservare.


## Bilanciamento e correzione mobile (PR #17)
Run 46607017032: Node 28/28, audit IT/AR e build superati; Chromium fallito sul budget altezza mobile di 2400px. Compattati controlli, metriche, spaziatura e pannelli senza alzare il limite. Modello: triennale con riorganizzazione iniziale, biennale con passaggio tardivo acquistabile. Il vecchio replay resta compatibile tramite piano esplicito; non sono dati storici. Evidenze: confronto raccolto potenziale/effettivo, scorte e liquidità, opportunità di modificare strategia; nessuna valutazione sommativa. Nuovi test verificano il costo iniziale, la conversione e la conservazione di monete. Audit linguistico umano, CI aggiornata e prova aula ancora da svolgere.


## Imprevisti persistenti
PR #17: run 46608770135 concluso con successo, merge 0c45e5e8e1ad49357cc66ace565c4ff1eff88eda. Nuova iterazione: scenari riproducibili tramite seed locale; ponte (+3 costo viaggio, +2 pedaggio finale), siccità (−35% poi −10%), ferro (+1 materiale/utensile). Coefficienti ipotetici, non stime storiche. Obiettivi: distinguere raccolto e scorte, ragionare sui costi di trasporto e di specializzazione, adattare la strategia. Quiz invariato, nessuna scelta sommativa. Test unitari mirati e audit di tutte le traiettorie; smoke browser aggiornato. Limiti: revisione araba umana, prova con studenti e CI della nuova PR non ancora verificate.

Audit JS eseguito: 181790 percorsi completi (sei combinazioni seed, tutte le quantità intere consentite incluse), 0 vicoli ciechi, 0 errori di conservazione; 4/4 test nuovi in harness JS.


## Manodopera regolabile
PR #18: CI 46610452776 fallita per inizializzazione del seed dalla pagina quiz, corretto il test. Modello: 2–6 artigiani, eccedenze 2n+1 dopo riserva, ampliamento 2 monete per posto oltre il secondo. Proiezione dichiarata con patto, usa le stesse regole del modello, inclusa scarsità di ferro. Quiz invariato. Obiettivo: interpretare il compromesso tra specializzazione e produzione di cibo. Test mirati 3/3 nell'harness JS. Limiti: CI/browser, revisione araba umana e aula da verificare.
Audit JS: 513458 percorsi completi (inclusi tutti i quantitativi consentiti), 0 vicoli ciechi, 0 errori contabili.


## Consiglio del borgo
PR #18: CI 46611192568 superata, merge c27a9f3c7a7b92d32004726f78b6917992cbc7d1. Quarta stazione operativa: negoziazione dei tributi (4–7 sacchi, 2 monete per sacco ridotto), riconoscimento condizionato (2 artigiani e 5 monete), granaio comune (obiettivo 8–20). Obiettivo formativo: distinguere autonomia negoziata, associazione di mestiere e sicurezza alimentare; non implica abolizione della signoria. Evidenza osservabile: confronto tra proiezioni, spiegazione delle condizioni, esito politico separato dalla ricchezza. Quiz e classifica invariati. Coefficienti ipotetici. Verifiche: 4/4 test mirati in harness; audit di traiettorie e nuovi controlli browser. Limiti: CI aggiornata, revisione araba umana e aula da verificare.
Audit JS: 3842645 percorsi completi (piani impliciti ed espliciti, sei scenari), 0 vicoli ciechi, 0 errori contabili.


## Cronaca, personaggi e finali
PR #19: run 46612912595 superato, merge 8773deebcede480864c9db777a8871c6ad84513d. Nuova iterazione narrativa: famiglie e ruoli ricorrenti attraverso generazioni, non individui pluricentenari; reazioni basate sui dati del turno; traguardi con evidenze, non voto né classifica. Replay a scenario costante per confronto controllato. Obiettivi: motivare scelta/effetto e distinguere sicurezza, commercio, specializzazione, diritti. Il testo in italiano è autosufficiente; supporto arabo per le voci e reazioni, traguardi finali ancora solo in italiano. Nessuna modifica al motore economico o al quiz. Verifica JS e smoke browser estesi; prova allievo finto, revisione madrelingua e aula non eseguite.

### Revisione onomastica
La CI della prima versione della PR #20 (46613792544) è passata. Su richiesta dell'utente, sostituiti Bodo ed Ermentrude con Anselmo e Berta (coppia esplicitamente immaginaria) e le formule di casata con Gisla, Oberto, Lanfranco, Gualtiero. Aggiornati supporto arabo, missione, dialoghi, documentazione corrente e asserzioni di test; riferimenti storici nei log lasciati come traccia delle versioni precedenti. Nessuna modifica alle regole economiche o alle fonti storiche. Nomi scelti per ambientazione narrativa, non attestazioni verificate. CI della revisione da verificare.


## Atlante reattivo
PR #20, run 46617731939 riuscito, merge faef1514baba234f00184b12e81ea7584ea88640. Mappa passiva: ponte interrotto, campi secchi, merci vendute e produzione effettiva; transizioni finite (0,7–1,2 s) solo dopo decisione confermata. Proiezioni e ricarica non attivano animazioni, confronto finale statico, rispetto del movimento ridotto. Obiettivo formativo: leggere sul territorio effetti di scelte/imprevisti. Nessuna modifica alle regole, quiz o classifica; geometria simbolica. Test mirati e browser estesi; CI e resa visiva fisica da verificare.


## Localizzazione integrale — bozza
PR #21: CI 46621320359 superata; merge 2f88ce79d2f91aeb3a5bd29caaa2d8b340b85f57. Iniziata preferenza lingua unica, RTL e selettore su gioco e quiz, scene/scelte, voci, metriche, notizie localizzate. **Bloccante per merge:** completare stringhe residue, motivazioni dei vincoli, finali, mappa SVG, laboratori e classifica studente; conservare anche il piano non confermato e i controlli in corso; audit IT/AR e Chromium in entrambe le lingue, revisione madrelingua. Non pubblicare questa bozza come traduzione integrale.

Aggiunti mantenimento in memoria del piano e laboratorio agricolo durante il cambio lingua, aggiornamento capitoli e rimozione del riquadro di supporto. Test mirati del selettore 2/2 (harness), smoke aggiornato per cambio lingua, outcome e slider prima della conferma. La copertura delle stringhe è ancora incompleta: PR draft, nessun merge.
