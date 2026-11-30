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
