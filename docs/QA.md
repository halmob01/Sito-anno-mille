# Stato QA

Prototipo italiano: 13 scene, 5 decisioni, laboratorio agricolo, bilancio del raccolto legato alle scelte, mappa con mercato e sviluppo urbano, salvataggio locale e quattro quesiti di trasferimento con feedback; risposta libera non autocorretta.

Controlli predisposti: sintassi JS e test Node in GitHub Actions (32 percorsi, ripristino, rotazioni, bilanci, chiavi). Esito CI non ancora disponibile al momento dell'integrazione. Audit didattico completo, traduzione araba, collaudo browser/mobile e revisione docente ancora necessari. Le ipotesi numeriche del bilancio e gli indicatori sono didattici, non stime storiche. Il bilancio è derivato dalle scelte, ma non vincola ancora tutte le decisioni narrative. Nessun tracking attivo nel runtime. Non pubblicare reference/.

Avvio: `python -m http.server 8000`; test: `node --test tests/*.test.cjs`.

## Iterazione economia e laboratori

Matrice: calcolo eccedenze e deficit (quesiti 1,4); localizzazione botteghe (2); borghesia (3); nesso causale in un percorso specifico (CO-ORDINE); reddito mercantile vs rendita (FO-SMISTA); spiegazione libera (docente). Nessun voto per i laboratori. Revisione semantica preliminare: ordinamento circoscritto al percorso di una famiglia, non cronologia universale; classificazione con categorie disgiunte nel caso proposto. Da migliorare: feedback graduato, audit dei distrattori del quiz precedente, traduzione araba, collaudo con studenti. Test del modello economico predisposti ma esito non ancora osservato. Non dichiarare validato il materiale.

## Vincoli gestionali

Verificati eseguendo il codice JS effettivo della branch con un harness compatibile con le sette funzioni di test e le asserzioni utilizzate (non il runner Node ufficiale): 7/7 passati. Esplorazione aggiuntiva delle scene consentite: 112 stati visitati, 14 percorsi completi, 10 alternative bloccate nei rispettivi stati, nessun vicolo cieco, nessuna violazione dei bilanci alimentari e monetari. Controllo sintattico dei 10 sorgenti JS/CJS esaminati. I 32 percorsi del test core riguardano il motore narrativo non vincolato, non quelli giocabili con il modello economico. La CI ufficiale, il DOM/browser reale, l'audit pedagogico completo e la traduzione araba restano da verificare. Nuova chiave di salvataggio v2 (i progressi del prototipo non vengono migrati). La mappa usa lo stato economico, mentre gli indici narrativi rimangono illustrativi. I coefficienti dei vincoli non sono dati storici.
