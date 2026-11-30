# FEUDO II — Dal feudo alla città

Secondo capitolo di Feudo, prima annualità IeFP. Prototipo in italiano: 13 scene, 5 decisioni, laboratorio agricolo, mappa dinamica, salvataggio locale e attività conclusiva.

## Avvio

`python -m http.server 8000` dalla root; aprire http://localhost:8000. Test: `node --test tests/*.test.cjs`.

## Architettura

`engine.js` importato senza modifiche; `storia.js` dati narrativi; `agricoltura.js` calcoli; `mappa.js` SVG; `app.js` UI; `verifica.js` quesiti e correzione. CSS importato e integrazioni in `anno.css`. I materiali precedenti in `reference/` non vanno pubblicati.

Vedi [progetto didattico](docs/PROGETTO-DIDATTICO.md), [riuso](docs/RIUSO.md), [QA](docs/QA.md), [regole](AGENTS.md). Prototipo non validato: test, audit, arabo e prova browser ancora necessari. Indicatori demografici e urbani illustrativi, non un modello storico quantitativo.
