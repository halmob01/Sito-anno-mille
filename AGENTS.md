# Regole di progetto

Usare sempre `.agents/skills/verifiche-didattiche/SKILL.md` e `.agents/skills/progettazione-didattica/SKILL.md` per ogni modifica didattica. Leggere i riferimenti pertinenti, eseguire audit automatico e semantico, registrare limiti. Separare motore, dati storici, traduzioni e visualizzazione. Non alterare il motore importato senza test regressivi. Non pubblicare reference/ (contiene applicazioni precedenti e possibili integrazioni remote). Nessun tracking o raccolta dati studenti per default.

## Feudo II V2 — ingresso obbligatorio per gli agenti

Prima di qualsiasi nuova modifica alla campagna leggere [piano PR](docs/roadmap-v2/PIANO-PR.md), [matrice di riuso](docs/roadmap-v2/MATRICE-RIUSO.md) e [stato lavori](docs/roadmap-v2/STATO-LAVORI.md). Prendere un solo incarico F02-xx alla volta; verificare i gate del precedente. Non pubblicare V2 prima del collaudo in aula e dell'approvazione del docente. Riconciliare la PR #23 e verificare la #24, senza scartare l'economia esistente.

- Prima di scrivere codice consultare gli inventari locali e [catalogo Autocorso](https://github.com/halmob01/autocorso/blob/main/docs/INVENTARIO-RIUSO.md); leggere sorgenti, test, API, commit e licenze dei candidati. Documentare anche i componenti esclusi e il motivo. Vietati nuovi motori duplicati e fork divergenti immotivati.
- **Tutti i componenti devono essere riutilizzabili.** Nucleo puro e parametrico; UI indipendente e tematizzabile; contenuti, configurazione, asset storici e traduzioni nel pack; porte iniettate per storage, rete, RNG e clock. Nessun riferimento Feudo, lingua, DOM o backend nel core generico. Ogni componente ha API, dipendenze, provenienza, esempio e test con fixture neutra. Aggiungere controllo automatico dei confini. Aggiornare l'inventario dei componenti a ogni PR; proporre aggiornamenti al catalogo centrale senza scrivere nelle altre repo senza mandato.
- Un solo stato economico, un solo ledger annuale e un solo percorso di commit/replay. Anteprima senza mutazione. Mappa passiva e derivata dallo stato.
- Nome/alias all'ingresso di classe, unico QR per sessione multi-lezione, classifica di campagna separata dal quiz, tutorial giocato prima della campagna. Preservare questi flussi ad ogni regressione; nessun azzeramento silenzioso di salvataggi.
- Applicare le due skill didattiche, QA semantica, test di parità, browser e allievo finto; aggiornare stato e inventario con esiti e limiti. Nessun tracking o dati reali di studenti per test.
