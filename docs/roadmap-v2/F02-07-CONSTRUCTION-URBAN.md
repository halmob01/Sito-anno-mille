# F02-07 — Cantieri, infrastrutture e urbanizzazione emergente

## Baseline e riuso

PR #31 integrata sul ramo di sviluppo al commit 1fbf7eadd9b269a33037b5acade2a90c1e436fe8 dopo [CI 46828510334](https://github.com/halmob01/Sito-anno-mille/actions/runs/46828510334) verde: Node, browser mobile/desktop e aula mock, Postgres isolato, audit IT/AR; deploy skipped. Main e Supabase reale invariati.

- Laika src/core/turns.js: riletti committed/affordable e completamento progress/work/done sul main, blob 4f6e0ede4733ff33fd17c933b5a9c44a69f36206. Il riferimento storico dell'audit 413de4bb0008593e6d96ec00eaca2120a5863b9a ha restituito 404 in questa sessione; non dichiarato verificato nuovamente. Riutilizzati il contratto di pagamento all'avvio e il progresso via lavoro assegnato; non importato turnAction/episodio o il sistema token individuali.
- Motore E.season/fieldCampaign, mercato e popolazione v4, core/workforce: mantenuti. Un solo ledger e un solo raccolto per anno, capacità e lavoratori condivisi. Core/projects.js parametrico nuovo per lifecycle in campagne aggregate; non duplicare con un secondo motore.
- Feudo II mappa.js e mappa-asset.js: riutilizzati house, granary, stall, path, fence, person e geometrie esistenti. Nessun asset Bottega di licenza incerta. Rappresentazione schematica, non planimetria storica.

## Progetti

Catalogo pack v5 (costo monete, lavoro, massimo lavoratori per ciclo, manutenzione per ciclo, prerequisiti):

| ID | Costo | Lavoro | Crew | Manut. | Prerequisiti |
|---|---:|---:|---:|---:|---|
| mill | 12 | 6 | 3 | 1 | — |
| granary | 10 | 4 | 2 | 1 | — |
| housing | 14 | 8 | 4 | 1 | — |
| bridge | 16 | 8 | 4 | 1 | — |
| workshops | 18 | 8 | 4 | 1 | mill |
| market | 22 | 10 | 5 | 2 | bridge, workshops |
| walls | 30 | 15 | 5 | 2 | market, housing |

Un cantiere alla volta; avvio consuma uno dei due ordini, costo una sola volta, prerequisito completato anche se temporaneamente deteriorato; lavoro automatico ogni ciclo interno, al massimo crew e mai l'ultimo agricoltore. La manodopera è sottratta ai campi e registrata in ledger.workforce.builders, non creata. Completamento a fine ciclo; benefici dal successivo, non retroattivi. Nessun nuovo ordine durante un turno pluriennale solo perché il cantiere finisce. Manutenzione automatica annuale dopo riserva degli ordini confermati, in ordine ID alfabetico per determinismo. Condizione 0–3, -1 se non pagata, +1 se pagata fino a 3; edificio a 0 rimane fisicamente presente ma non funziona, ripristinabile con manutenzione. Nessuna demolizione o manutenzione manuale in questa fase.

Benefici: mulino +10% resa utile (proxy di efficienza trasformazione, non aumento storico della resa biologica); granaio capacità 180 anziché 60, eccedenza oltre cap persa dopo vendita e consumo; case +1 al tetto arrivi (sempre subordinato a cibo); ponte costo trasporto fiera 3→1; botteghe +6 limite domanda/capacità beni; mercato +12 capacità import ed export; mura evitano perdita fino a 8 sacchi in un evento di razzia illustrativo, draw esistente Laika con namespace raid, probabilità .08 dal settimo anno, nessuna conoscenza del seed in preview. Non confondere razzia con tributo. Queste cifre sono ipotesi di gameplay, non ricostruzioni storiche. Altri eventi, degrado più complesso e bilanciamento a F02-09/11.

## Insediamento

U.classify usa popolazione, professioni, campi, collegamento commerciale, edifici funzionali; non data. Feudo rurale base. Villaggio: almeno 45 abitanti, triennale, mulino/granaio/case. Borgo: almeno 55, 6 non agricoli, fiera, botteghe e ponte. Cittadina: almeno 85, 14 non agricoli, fiera, mercato, case, botteghe e ponte. Regredisce quando non soddisfa condizioni. Soglie da calibrare; non sono definizioni storiografiche. Cittadina non equivale a comune autonomo, tema F02-08. Nessuna urbanizzazione obbligata per periodo storico.

## Contabilità e API

core/projects.js: initial, canStart, start, maintain, advance; definizioni parametriche costo/lavoro/crew/manutenzione/prerequisiti; stato immutabile {built,site}; fixture neutra fabbrica/ferrovia. packs/feudo/urban.js: defs, prepare, work, benefits, finish, classify. Riserva costi ordini prima della manutenzione, poi commercio e produzione; il kernel resta unico. Ledger esplicito constructionCost, maintenanceCost, constructionLabor, completedProject, activeBuildings, deteriorated/restored, spoilage, theft, raid. Bilancio stock sottrae spoilage/theft una volta; monete sottraggono avvio/manutenzione una volta; riepilogo multiyear somma flussi e riporta completamenti. Preview due scenari riusa harvest, non anticipa razzie. Mappa passiva mostra cantieri, edifici, condizione e tipo insediamento. V5 namespace e versione aula separati, v2/v3/v4 replayabili; nessuna migrazione automatica. 

## Verifiche e limiti

tests/construction-urban.test.cjs: fixture neutra, prerequisiti e costi, lavoro finito, deterioramento e recupero, bilancio annuo/pluriennale, SVG cantiere/completamento, effetti granaio/mura/commercio, classificazione/regressione, compatibilità. Browser preview aggiunge blocco prerequisiti, selezione progetto, reload bozza e mappa del cantiere. Nuova CI da osservare; non dichiarare esiti non verificati. Non ancora dimostrata con playtest completo la raggiungibilità della cittadina partendo dalla configurazione standard: da verificare F02-11. Revisione araba umana, integrazione Supabase reale, licenze nuove importazioni restano gate rilascio. G1 documentato, G2/G3 test scritti, G4 obiettivo didattico: mostrare accumulazione → investimenti durevoli → crescita e specializzazione con costo opportunità e manutenzione; G5 inventario aggiornato. Nessun deploy.

Prossimo F02-08 società e potere: interessi sociali, rendite, privilegi, autonomia comunale, conflitti tra potere signorile e prosperità del territorio. Recuperare govern/terms e negoziazione preesistente, non fare della cittadina uno sblocco politico automatico. 
