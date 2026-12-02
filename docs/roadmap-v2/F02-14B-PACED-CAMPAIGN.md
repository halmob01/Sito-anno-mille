# F02-14b — Comparativa Feudo I e prototipo ritmo V8

## Confronto di game design (audit statico, non playtest)
Baseline Feudo I: halmob01/sito-feudo, main, index.html blob f1d603b3dfd99c02a433c6a60503e07f5965d5c8. Sorgente letto: newState/checkCrisis (284–317), ORDERS/advice/tick (330–390), EVENTS (391+), vIntro/vTut/vEvent/vResult/vMap/vTick (1551–1661), renderer Canvas e animazioni (1225–1505). Feudo II baseline 2f069b1; PR #41 integrata, CI 46907778199 verde.

| Dimensione | Feudo I | Feudo II v7 |
|---|---|---|
| Ritmo | Evento, scelta, conseguenza, due ordini, tick; 16 turni/8 capitoli | 30 turni e molte riprese intra-turno |
| Regia | Minaccia anticipata, stakes, ordini contestuali, feedback causale | Molte policy simultanee, problemi non sempre in primo piano |
| Mappa | Hotspot, animazioni Canvas, popolazione e minacce | SVG passivo reattivo; vincolo docente mantenuto |
| Economia | Quattro indicatori semplici, crisi recuperabili con penalità | Ledger reale, bilancio, popolazione, commercio, cantieri, potere, crisi |
| Valutazione | Quiz e score integrati | Quiz e score campagna separati; mantenere separazione |
| Giudizio progettuale | Più immediato e potenzialmente divertente in aula | Più profondo ma ritmo e leggibilità insufficienti |

Recuperare grammatica di regia, non copiare il monolite, non introdurre hotspot senza mandato, non riprodurre le meccaniche semplificate che ripristinano risorse gratuitamente. Usare core/campaign, ledger, mappa e field-ui già esistenti. Riferimento: https://github.com/halmob01/sito-feudo/blob/main/index.html.

## Prototipo V8, solo pratica
- Prima carenza di un turno e possibile escalation grave interrompono; al massimo un dilemma sociale/contestuale per turno. Perdite, nascite, morti, raccolti e ledger conservati ciclo per ciclo. Le policy restano attive; nessun acquisto automatico nuovo implicito. Protezione non equivale a immunità. Le interruzioni non ripetute non sono eventi risolti automaticamente: le conseguenze proseguono. Restano da testare politiche di soccorso esplicite e qualità percepita degli eventi.
- Vendita prudente: obiettivo di riserva 60% della popolazione invece di 20 fissi; il medesimo kernel e forecast usano il parametro. Crescita naturale solo se stock almeno 30% della popolazione iniziale del ciclo, nuovi arrivi se stock almeno max(20,50% della popolazione). Parametri ipotetici, non dati storici.
- Classificazione urbana: ingresso invariato (edifici, popolazione, specializzazione effettiva). Cittadina già raggiunta conserva rango se edifici e popolazione restano e media degli ultimi 6 cicli di occupazione non agricola >=8; borgo >=3. Regressione resta possibile, anche immediata se perdita infrastrutture/pop. Non si aumenta la produzione, non si falsificano gli occupati, il rango è distinto dall'impiego attuale. Soglie sperimentali.
- Regia: breve consiglio contestuale derivato da stato/ledger (fame, rotazione, scorte, fiera, consenso, cantieri). IT/AR; nessuna anticipazione seed. Mappa passiva conservata.
- Preview: `?engine=8` oppure link dalla schermata ingresso senza QR. Solo pratica locale, chiave distinta, tutorial sul motore candidato, classifica disattivata. Default v7, protocollo aula v8 preesistente NON coincide con engine v8. Nessuna migrazione o sincronizzazione V8. Prima della promozione eventuale nuovo protocollo aula e versione save; non confondere i due numeri.

## Risultati osservati
16 campagne complete, seed 0–7, stessa policy in entrambe le versioni: sviluppo prudente ordini, botteghe persistenti, concessioni, niente importazioni ordinarie, carta se possibile. Esecuzione dei moduli effettivi via V8 con CommonJS risolto localmente, non Node/Chromium. Comparazione della strategia aggiuntiva non equivale alle sette strategie dell'audit precedente.

| Metrica | V7 | V8 candidato |
|---|---:|---:|
| Turni | 30 | 30 |
| Riprese medie | 86.5 | 43.25 |
| Cicli con carenze medi | 65.625 | 44.375 |
| Collassi | 0/8 | 0/8 |
| Picco cittadina | 8/8 | 8/8 |
| Cittadina al termine | 2/8 | 4/8 |
| Score medio | 762 | 787 |

La classificazione modifica il rango, non produce da sola stabilità economica. La città finale era già raggiungibile in v7 con questa nuova strategia (2/8), a differenza dei 56 scenari precedenti. Riduzione riprese 50%; carenze −32.4%; non prova equilibrio generale, superiorità commerciale o divertimento. Niente importazioni resta troppo conveniente: da isolare costi di acquisto, ricavi, ruolo della riserva e scoring. Punteggio immutato; indicatori politici separati.

## QA, riuso, gate
Test aggiunti: baseline v7, versione replay separata, regressione urbana reale, parità foodLoss/ledger, limiti riprese e confronto seed. Browser candidate locale: ingresso senza classe, avviso e save/reload. CI da verificare. Test umano e arabo madrelingua pendenti. Nessuna pubblicazione o modifica Supabase. Riuso: stessa API S.create(config), runner con game iniettato, U.classifySustained specifico pack (pattern soglia d'ingresso/tenuta e finestra osservata riusabile). Prima di promuovere ampliare campione incluse strategie ingenue e importazioni, misurare ritmo a schermo e sostenibilità, distinguere eventi nuovi da ripetizioni, provare risposta persistente alle crisi con budget e scelta. F02-15 dopo gate.