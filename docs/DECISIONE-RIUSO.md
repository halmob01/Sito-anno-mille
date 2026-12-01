# Decisione di riuso — laboratorio dei campi

2026-12-01. Baseline FEUDO II 784df120ca4d2482a1951ec780f8336547dfae2e. Intervento circoscritto alla scena campi, non riscrittura del gioco principale. Feedback docente: interazione agricola poco coinvolgente; il confronto statico dell'anno e del fabbisogno non genera una partita. Obiettivo: osservare la rotazione e governare sei raccolti, sostenendo alimentazione, scorte e monete.

| Requisito | Sorgente | Scelta |
|---|---|---|
| Rotazione fisica e superficie | agricoltura.js, rotation/harvest/balance | Riuso invariato; medesimi coefficienti e visualizzazione delle colture |
| Bilancio ricorrente e investimenti | economia.js, initial/season | Riuso invariato; un solo modello contabile; adattatore campi-game.js |
| Eventi e due ordini | sito-feudo, index.html, ORDERS / tick / nextEv / checkCrisis, commit 453d64ea596bc91ef2f55115ddcf926747fe6d5f | Recupero del pattern operativo, non del monolite |
| Casistica deterministica | laika, src/core/turns.js, hash/draw, commit 413de4bb0008593e6d96ec00aeca2120a5863b9a | Copia mirata delle due funzioni, con provenienza nel sorgente |
| Motore generico a turni | laika, src/core/turns.js, schema/engine/queue/chain | Non importato integralmente: per questo singolo laboratorio, il bilancio locale season è già disponibile e preserva contabilità e formule. Per una riscrittura completa valutare il kit con matrice di parità |
| Interfaccia e lingua | anno.css, locale.js, app.js, campi-ui.js | Riuso CSS e selettore IT/AR; renderer nuovo limitato al laboratorio |

Non importati: EpicaEngine come motore del laboratorio, motori di quiz, backend, asset di terzi e integrazioni di classe. I due moduli nuovi sono adattatore di regole e presentazione; il vecchio modello e la verifica non cambiano. Riuso interno richiesto dal titolare; nessuna licenza ulteriore o ridistribuzione di terzi verificata.

## Contratto del prototipo

- Sei raccolti, due ordini facoltativi per anno. Alternanza delle colture; 12 ha, 6 ha coltivati in biennale e 8 in triennale.
- Partenza: 40 abitanti, 10 sacchi, 8 monete. Conversione 5 monete, perdita ipotetica del 30% al primo raccolto; attrezzi 5 monete, resa successiva +1 (massimo 12). Compra 8 sacchi per 6 monete. Vendita lasciando fino a 5 o fino a 20 sacchi; acquisto e vendita incompatibili nello stesso anno, ordini complessivamente pagabili prima del raccolto. In assenza di vendita tutte le eccedenze restano nelle scorte.
- Eventi: primo anno normale, secondo e quinto siccità/piogge, terzo fiera, quarto tributo maggiorato, sesto normale/fiera. Seme della partita; effetti deterministici, notizia nota prima dell'ordine. Finale: nessun deficit alimentare, 15 sacchi e 5 monete. Si può fallire e continuare; riprova con lo stesso seme. Coefficienti ipotetici, non stime storiche.
- Il laboratorio è autonomo rispetto alla storia e alla classifica; non modifica risorse della partita narrativa. Stato provvisorio mantenuto al cambio di lingua, perso uscendo dalla scena o ricaricando la pagina; da estendere solo se necessario.
- Il vecchio confronto numerico (anni e fabbisogno) rimane come pannello facoltativo. La nuova interfaccia è IT/AR, non è una revisione delle traduzioni preesistenti.

## QA didattica e tecnica

Skill progettazione e verifiche didattiche, profilo D: caso agricolo simulato. Matrice: riconoscere maggese/rotazione → campi e ha; prevedere conseguenze (FO-PREVEDI) → notizia, scelta ordini, confronto con risultato; operare (PR-BIVI) → budget e conseguenze successive; trasferimento → ripetere con stesso seme e altra strategia, motivare la differenza. Nessuna nuova domanda a scelta multipla o modifica ai quesiti: non si applica un nuovo audit statistico dei distrattori; CI continua a verificare la banca esistente.

Verificati con harness JS sui sorgenti del ramo: 3 test (costi e vincoli congiunti, conservazione e replay, strategie). Ricerca a fascio limitato (200 stati per raccolto) su semi 0–7: almeno un percorso raggiunge i tre obiettivi per ogni seme; strategia senza ordini produce carenze. Non prova bilanciamento globale, assenza di strategia dominante o divertimento. Parsing di app e UI verificato. Smoke browser aggiornato a selezione, cambio lingua, sei raccolti, riavvio e confronto statico. CI e prova reale ancora da verificare. Revisione semantica: consegna, costi e obiettivi esposti prima di agire; esito separato da piano, feedback quantitativo; nessuna attribuzione di voto. Limiti: arabo non rivisto da madrelingua, durata non misurata con studenti, nessuna prova indipendente dell'allievo finto, niente convalida su telefono fisico, salvataggio del laboratorio solo in memoria. La PR è un prototipo, non un rilascio approvato.

Prossimo gate: CI, prova mobile e con studenti; valutare se estendere il ciclo a tutta la campagna solo dopo questa prova. Conservare il gioco pubblico fino a collaudo.
