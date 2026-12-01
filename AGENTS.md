# Regole di progetto

## Riuso rapido: cosa c'è in questa repository

Feudo II, narrazione storica con calcoli agricoli e sessioni di classe.

**Da recuperare o valutare:** `agricoltura.js`, `economia.js`, `pianificazione.js` (A01–A05): bilancio agricolo, previsioni, imprevisti; `mappa.js`, `mappa-asset.js`, `cronaca.js` (A06–A08): SVG e feedback; `locale.js`, `verifica.js`, `laboratori.js` (A11–A13): lingua ed esercizi; `classifica.js`, `docente.js`, `classe-studente.js` (A14–A16): sessioni/QR/RPC.

**Da non copiare / limiti:** `engine.js` è narrativo e non il gestionale Feudo I. Non riprodurre le cinque decisioni per un seguito gestionale; non copiare endpoint/chiavi o assumere RLS e traduzioni complete; non pubblicare reference/.

**Inventario completo:** [docs/COMPONENTI-RIUTILIZZABILI.md](docs/COMPONENTI-RIUTILIZZABILI.md). Gli ID rimandano alle voci con percorsi, API, dipendenze, applicazioni e priorità. Leggere il sorgente e i test al commit scelto prima di importare; questo indice è autosufficiente e non richiede altri cataloghi.

Usare sempre `.agents/skills/verifiche-didattiche/SKILL.md` e `.agents/skills/progettazione-didattica/SKILL.md` per ogni modifica didattica. Leggere i riferimenti pertinenti, eseguire audit automatico e semantico, registrare limiti. Separare motore, dati storici, traduzioni e visualizzazione. Non alterare il motore importato senza test regressivi. Non pubblicare reference/ (contiene applicazioni precedenti e possibili integrazioni remote). Nessun tracking o raccolta dati studenti per default.


## Controllo di riuso prima dell'implementazione

Prima di un nuovo gioco, di un cambio di motore o di una funzionalità riutilizzabile, leggere [l'inventario locale](docs/COMPONENTI-RIUTILIZZABILI.md). Consultare il sorgente e i test dei candidati, non solo il nome della repository o il README. Registrare in `docs/DECISIONE-RIUSO.md` o in un ADR equivalente: requisiti e ciclo utente, repo/percorso/commit dei candidati, comportamento da preservare, lacune, licenze, decisione motivata (riuso/adattamento/estensione/nuovo), prove e limiti. Non inserire riferimenti privati o dati riservati in documenti pubblici.

Per giochi gestionali, confrontare [Mappa del Feudo](https://github.com/halmob01/sito-feudo) come riferimento di game design e [il kit Laika](https://github.com/halmob01/laika/blob/main/docs/CREARE-UN-GIOCO.md) come candidato infrastrutturale. Un motore narrativo a scene non sostituisce un ciclo gestionale ricorrente. Per un seguito, verificare parità delle meccaniche e un prototipo verticale prima di estendere i contenuti. Test di correttezza, numero di percorsi o bot non sostituiscono il collaudo con utenti. Le regole locali e le decisioni approvate restano vincolanti; questo controllo non autorizza modifiche al gioco o al canone.

Per il nuovo Feudo, confrontare in particolare evento, due ordini, evoluzione periodica, crisi recuperabili, avvisi, costruzioni e obiettivo del primo Feudo con il ciclo di Laika. Non riprodurre le cinque decisioni dell'EpicaEngine come gestionale. Preservare l'attuale versione pubblicata finché il prototipo non è stato approvato. Vedi anche `docs/RIUSO.md` e l'inventario locale. Nessuna riscrittura autorizzata da questa regola.
