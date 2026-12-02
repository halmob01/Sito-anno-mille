# Regole di progetto

Usare sempre `.agents/skills/verifiche-didattiche/SKILL.md` e `.agents/skills/progettazione-didattica/SKILL.md` per ogni modifica didattica. Leggere i riferimenti pertinenti, eseguire audit automatico e semantico, registrare limiti. Separare motore, dati storici, traduzioni e visualizzazione. Non alterare il motore importato senza test regressivi. Non pubblicare reference/ (contiene applicazioni precedenti e possibili integrazioni remote). Nessun tracking o raccolta dati studenti per default.

## Feudo II V2 — ingresso obbligatorio per gli agenti

Prima di qualsiasi nuova modifica alla campagna leggere [piano PR](docs/roadmap-v2/PIANO-PR.md), [matrice di riuso](docs/roadmap-v2/MATRICE-RIUSO.md) e [stato lavori](docs/roadmap-v2/STATO-LAVORI.md). Prendere un solo incarico F02-xx alla volta; verificare i gate del precedente. Non pubblicare V2 prima del collaudo in aula e dell'approvazione del docente. Riconciliare la PR #23 e verificare la #24, senza scartare l'economia esistente.

- Prima di scrivere codice consultare gli inventari locali e [catalogo Autocorso](https://github.com/halmob01/autocorso/blob/main/docs/INVENTARIO-RIUSO.md); leggere sorgenti, test, API, commit e licenze dei candidati. Documentare anche i componenti esclusi e il motivo. Vietati nuovi motori duplicati e fork divergenti immotivati.
- **Tutti i componenti devono essere riutilizzabili.** Nucleo puro e parametrico; UI indipendente e tematizzabile; contenuti, configurazione, asset storici e traduzioni nel pack; porte iniettate per storage, rete, RNG e clock. Nessun riferimento Feudo, lingua, DOM o backend nel core generico. Ogni componente ha API, dipendenze, provenienza, esempio e test con fixture neutra. Aggiungere controllo automatico dei confini. Aggiornare l'inventario dei componenti a ogni PR; proporre aggiornamenti al catalogo centrale senza scrivere nelle altre repo senza mandato.
- Un solo stato economico, un ledger canonico per ciclo produttivo e un solo percorso di commit/replay; riepiloghi di turno derivati, non bilanci duplicati. Anteprima senza mutazione. Mappa passiva e derivata dallo stato.
- Nome/alias all'ingresso di classe, unico QR per sessione multi-lezione, classifica di campagna separata dal quiz, tutorial giocato prima della campagna. Preservare questi flussi ad ogni regressione; nessun azzeramento silenzioso di salvataggi.
- Applicare le due skill didattiche, QA semantica, test di parità, browser e allievo finto; aggiornare stato e inventario con esiti e limiti. Nessun tracking o dati reali di studenti per test.

## Riuso rapido: cosa c'è in questa repository

Feudo II, narrazione storica con calcoli agricoli e sessioni di classe.

**Da recuperare o valutare:** `agricoltura.js`, `economia.js`, `pianificazione.js` (A01–A05): bilancio agricolo, previsioni, imprevisti; `mappa.js`, `mappa-asset.js`, `cronaca.js` (A06–A08): SVG e feedback; `locale.js`, `verifica.js`, `laboratori.js` (A11–A13): lingua ed esercizi; `classifica.js`, `docente.js`, `classe-studente.js` (A14–A16): sessioni/QR/RPC.

**Da non copiare / limiti:** `engine.js` è narrativo e non il gestionale Feudo I. Non riprodurre le cinque decisioni per un seguito gestionale; non copiare endpoint/chiavi o assumere RLS e traduzioni complete; non pubblicare reference/.

**Inventario completo:** [docs/COMPONENTI-RIUTILIZZABILI.md](docs/COMPONENTI-RIUTILIZZABILI.md). Gli ID rimandano alle voci con percorsi, API, dipendenze, applicazioni e priorità. Leggere il sorgente e i test al commit scelto prima di importare; questo indice è il punto di partenza locale; consultare anche il catalogo trasversale di Autocorso.


## Controllo di riuso prima dell'implementazione


Prima di un nuovo gioco, di un cambio di motore o di una funzionalità riutilizzabile, leggere [l'inventario locale](docs/COMPONENTI-RIUTILIZZABILI.md). Consultare il sorgente e i test dei candidati, non solo il nome della repository o il README. Registrare in `docs/DECISIONE-RIUSO.md` o in un ADR equivalente: requisiti e ciclo utente, repo/percorso/commit dei candidati, comportamento da preservare, lacune, licenze, decisione motivata (riuso/adattamento/estensione/nuovo), prove e limiti. Non inserire riferimenti privati o dati riservati in documenti pubblici.

Per giochi gestionali, confrontare [Mappa del Feudo](https://github.com/halmob01/sito-feudo) come riferimento di game design e [il kit Laika](https://github.com/halmob01/laika/blob/main/docs/CREARE-UN-GIOCO.md) come candidato infrastrutturale. Un motore narrativo a scene non sostituisce un ciclo gestionale ricorrente. Per un seguito, verificare parità delle meccaniche e un prototipo verticale prima di estendere i contenuti. Test di correttezza, numero di percorsi o bot non sostituiscono il collaudo con utenti. Le regole locali e le decisioni approvate restano vincolanti; questo controllo non autorizza modifiche al gioco o al canone.

Per il nuovo Feudo, confrontare in particolare evento, due ordini, evoluzione periodica, crisi recuperabili, avvisi, costruzioni e obiettivo del primo Feudo con il ciclo di Laika. Non riprodurre le cinque decisioni dell'EpicaEngine come gestionale. Preservare l'attuale versione pubblicata finché il prototipo non è stato approvato. Vedi anche `docs/RIUSO.md` e l'inventario locale. Nessuna riscrittura autorizzata da questa regola.

## Vincolo temporale V2 (decisione del docente, 2 dicembre 2026)

Campagna multiscala: stagione di gioco configurabile, turno decisionale di durata variabile e cicli economici interni. Il turno non è sempre un anno. Solo la stagione agricola iniziale usa turni annuali come default; poi intervalli pluriennali/generazionali. Core e clock indipendenti dalla storia medievale. Ordini una tantum, politiche ricorrenti, transizioni e crisi con checkpoint riprendibili; niente raccolti duplicati, moltiplicazioni cieche o salti senza bilancio. Seguire il contratto e i gate in PIANO-PR §2.1. Non scambiare la funzione legacy season() per la stagione di campagna. Il runtime V1 resta immutato.
