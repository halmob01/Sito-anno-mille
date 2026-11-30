# FEUDO II — Dal feudo alla città

Secondo capitolo di Feudo, prima annualità IeFP. Prototipo in italiano: 13 scene, 5 decisioni, laboratorio agricolo, mappa dinamica, salvataggio locale e attività conclusiva. Le scelte gestionali dipendono da risorse, disponibilità di mercato e costi; 14 percorsi consentiti.

## Avvio

`python -m http.server 8000` dalla root; aprire http://localhost:8000. Test: `node --test tests/*.test.cjs`.

## Architettura

`engine.js` importato senza modifiche; `storia.js` dati narrativi; `agricoltura.js` calcoli; `economia.js` modello deterministico e vincoli; `mappa.js` SVG; `app.js` UI; `verifica.js` quesiti e correzione; `laboratori.js` ordinamento e classificazione formativi. CSS importato e integrazioni in `anno.css`. I materiali precedenti in `reference/` non vanno pubblicati.

Vedi [progetto didattico](docs/PROGETTO-DIDATTICO.md), [riuso](docs/RIUSO.md), [modello economico](docs/ECONOMIA.md), [QA](docs/QA.md), [regole](AGENTS.md). Prototipo: verifiche JS eseguite tramite harness, non ancora collaudato in browser o con studenti; audit completo e arabo ancora necessari. Quantità e indicatori sono didattici, non dati storici. Chiave salvataggio v2; progressi precedenti non migrati.

## Attività formative e arabo

Otto quesiti bilingui con opzioni mescolate, feedback graduato, punteggio al primo tentativo non valutativo. Supporto arabo facoltativo per le 13 scene e le alternative; interfaccia gestionale e laboratori restano in italiano. `domande.js` contiene la banca, `ar.js` i testi di supporto. La CI esporta e controlla entrambe le banche con lo script della skill. Traduzione e collaudo con studenti ancora da validare.
