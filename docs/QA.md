# Stato QA

Prototipo italiano: 13 scene, 5 decisioni, laboratorio agricolo, bilancio del raccolto legato alle scelte, mappa con mercato e sviluppo urbano, salvataggio locale e quattro quesiti di trasferimento con feedback; risposta libera non autocorretta.

Controlli predisposti: sintassi JS e test Node in GitHub Actions (32 percorsi, ripristino, rotazioni, bilanci, chiavi). Esito CI non ancora disponibile al momento dell'integrazione. Audit didattico completo, traduzione araba, collaudo browser/mobile e revisione docente ancora necessari. Le ipotesi numeriche del bilancio e gli indicatori sono didattici, non stime storiche. Il bilancio è derivato dalle scelte, ma non vincola ancora tutte le decisioni narrative. Nessun tracking attivo nel runtime. Non pubblicare reference/.

Avvio: `python -m http.server 8000`; test: `node --test tests/*.test.cjs`.
