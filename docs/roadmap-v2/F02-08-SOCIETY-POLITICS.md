# F02-08 — Società e potere

## Baseline e riuso

#32 integrata al commit b799e956319da076a301d06f5d13e4938147dc03 dopo CI 46830018816 verde (test success, deploy skipped). #33 era una seconda implementazione concorrente della stessa fase; chiusa senza merge, ramo conservato. Scelta #32 perché comprende lavoro dei cantieri, manutenzione, capacità di stoccaggio, prerequisiti e degrado.

Riusati terms/govern di economia.js (tributi, patto e carta) come precedente di dominio; E.season riceve tributeDue, senza secondo raccolto o secondo bilancio. Core/campaign gestisce interruzioni e ripresa, core/workforce i gruppi, renderer montabile e ledger esistenti. Nuovo core/relations.js puro (shift, lowest) per relazioni fra gruppi, parametrico e riusabile. Pack politics.js contiene solo regole Feudo. Nessun nuovo asset o backend.

## Contratto v6

Tre politiche persistenti: ordinaria 7 sacchi, alta 10, concessione 4; evento tributo straordinario aggiunge 5. Una carta riconosciuta riduce il tributo di 2. Semina, tributo e cibo restano nel kernel; la rendita cumulata è somma dei tributi effettivamente versati, non una seconda tesoreria spendibile. L'autorità signorile e l'autonomia urbana sono indici distinti 0–100, non il punteggio economico. Consenso per contadini, artigiani, mercanti: varia con tributi, fame e attività economica. Solo gruppi presenti (almeno 2 unità per professione non agricola) possono presentare una richiesta.

Consenso <=30 genera una richiesta politica, subordinata alla crisi alimentare e alla sconfitta; il core interrompe l'intervallo pluriennale. Negoziare riduce il tributo futuro, costa autorità e migliora consenso; imporre aumenta autorità immediata e pressione fiscale ma peggiora consenso; compensare costa 8 monete e migliora consenso; riconoscere privilegi costa 12 e richiede borgo/cittadina con almeno 6 non agricoli. Quattro cicli di intervallo minimo tra richieste politiche risolte. La carta si può concedere anche volontariamente come ordine se eleggibile; permanente, riduce autorità e rendita futura e attribuisce autonomia, senza cancellare la dinastia o far scattare la città automaticamente. Nessuna pretesa di rappresentare in modo esaustivo le istituzioni comunali medievali: autonomie e poteri sono semplificati; eventuale perdita di controllo politico, ribellione, esiti finali e score a F02-09/11.

Il costo politico di ordine o risposta viene sottratto una volta e sommato nel ledger. La richiesta non ripete il raccolto. Preview usa stessa formula del tributo, non anticipa eventi. UI IT/AR: politica dei tributi, autorità/autonomia, consenso, rendita, opzioni contestuali. Versione 6 con namespace identità, salvataggi e classifica distinti; v2–v5 riproducibili con configurazione esplicita, nessuna migrazione automatica.

## QA e limiti

tests/politics.test.cjs: fixture neutra, tributo e bilancio, divergenza consenso/autorità, carta, condizioni e costi, interruzione e replay, compatibilità. Browser preview: politica, previsione e persistenza bozza. CI nuova da verificare. Coefficienti ipotetici, nessuna prova che la cittadina sia raggiungibile da tutte le strategie standard, niente validazione storica o madrelingua completa. G1 riuso documentato, G2/G3 test scritti, G4 obiettivo didattico: distinguere prosperità e autorità, riconoscere interessi divergenti e negoziazione. G5 inventario e log aggiornati. Nessun deploy né modifica Supabase reale.

Prossimo F02-09: eventi e gameplay, richieste sociali più varie, conflitti, eventi a conseguenze differite e crisi di mercato; recuperare cronaca/Laika. Non introdurre nuovi motori o pubblicare V2.
