# F02-02 — Campaign Core: contratto e riuso

## Stato e fonti

Base: merge #26 nel ramo di sviluppo docs/roadmap-feudo-ii-campagna, 91ed4f8d93f34382c1403a5ded4f2e3a9f06d92c. CI di #26 sul commit 9a9c75f74313883f4604146111cf0f8c517eff00: [46818104195](https://github.com/halmob01/Sito-anno-mille/actions/runs/46818104195) success (Node, build, Chromium, audit IT/AR; deploy skipped). Nessun merge in main, nessun deploy V2.

- **PR #24**, commit 47f44a3e6a27bf3bb5d08012d27344592a25d1bc: recuperati economia.js, campi-game.js e tests/campi-game.test.cjs; conservati initial, season, assess/replay, timeline e comportamento dei sei raccolti. Estratti validOrders, eventAt, resolveCycle dentro fieldCampaign: un solo calcolo di produzione condiviso con il gioco multiscala. draw viene dalla fonte Laika già citata in #24 (413de4bb0008593e6d96ec00aeca2120a5863b9a). Non importati app, campi-ui, cronaca o build da #24: sono da recuperare nella verticale F02-03, non duplicare UI.
- **Laika**: schema per pack, turni configurati, effetti, replay e test neutro come modello; non copiare turnAction con mutazioni/clamp che sostituirebbero il ledger. Feudo I/template: budget ordini; riuso UI e tutorial nelle fasi relative.
- **Corso-arabofoni**: modello di confini core/pack, fixture neutra e test automatico delle dipendenze; nessun sorgente privato esportato.
- Nuovo solo il livello di orchestrazione multiscala, assente nei candidati valutati. Licenze di asset e ulteriori importazioni ancora da verificare. Nessuna nuova dipendenza runtime.

## Struttura

core/campaign.js: puro, UMD (CommonJS o CampaignCore nel browser), non importa modelli, traduzioni, DOM, rete o storage. packs/feudo/campaign.js: adapter UMD dipendente da core e FeudoEconomy. Il contenuto e la configurazione storica stanno nel pack. economia.js rimane unico kernel agricolo; campi-game.js è adapter di compatibilità.

Calendario: {start,unit,step}; ciclo è l'unità interna (p.es. anno, settimana, giorno), con indice intero. Stagione di gioco: {id,until,span,maxOrders,data}; until è il limite cumulativo esclusivo in cicli, span la durata massima del turno, tagliata al confine successivo. Non assumere che una stagione sia una stagione meteorologica. La classificazione del territorio è indipendente dal calendario.

Configurazione Feudo di prova: 1000–1300, prima fase 6 anni/6 turni; poi intervalli di 12/13 anni, tagliati ai limiti 1100, 1200, 1300. Circa 30 turni senza interruzioni, più decisioni di crisi. Queste date e durate sono ipotesi tecniche provvisorie, non cronologia o bilanciamento approvati. Nessuna città assegnata automaticamente. La dinastia sostituisce il singolo signore che vivrebbe secoli: meccanica genealogica ancora da implementare.

## Contratto API

```js
const { createCampaign } = require('./core/campaign.js');
const game = createCampaign(config, domain);
let state = game.initial(0);          // seed uint32
const forecast = game.preview(state, {orders: [], policy: {}});
state = game.commit(state, {orders: [], policy: {}});
if (state.phase === 'interrupted') {
  state = game.resume(state, state.active.interrupt.choices[0]);
}
const save = game.serialize(state);   // solo identità/versione/seed/azioni
state = game.restore(save);           // replay validato; non accetta snapshot arbitrario
const view = game.view(state);        // fase, data, stagione, durata prossima
```

domain.initial({seed,config}) → {model,policy}; domain.prepare(model,policy,command,context) → {model,policy,public?,ledger?}; domain.cycle(model,policy,context) → {model,ledger,interrupt?,outcome?}; domain.resolve(model,policy,choice,context) → {model,policy,ledger,outcome?}. I dati scambiati devono essere JSON validi, finiti, senza funzioni o chiavi pericolose; dominio fidato, sincrono, deterministico, senza side effect. prepare convalida i costi cumulativi e applica eventuali costi una tantum, riportandoli nel preparedLedger. Preview opera su copie e non chiama cycle; public non deve rivelare eventi non conosciuti. Non è una previsione numerica completa: F02-03 aggiunge proiezioni di rischio senza anticipare il seed.

context: seed, cycle, date, unit, season, turn; per cycle: first, orders (ordini consegnati solo al primo ciclo). Politiche persistono fino a modifica; prepare può modificarle solo con convalida. Interruzione dopo ciclo concluso: {id,choices,data?}; conserva active.cycles e indice; resolve riceve eventCycle e stagione originaria, anche al confine. Resume non esegue nuovamente prepare o cicli precedenti. Outcome termina prima dell'orizzonte; senza outcome il calendario termina a until finale. Ledger per ciclo, per preparazione e per risposta alla crisi; summary di turno del pack somma flussi e riconcilia scorte iniziali/finali, non somma saldi. I dati passati direttamente a commit sono stato interno fidato: al confine storage/rete usare restore e autorizzazioni, mai fidarsi di uno snapshot arbitrario o di uno score lato client.

Limiti: massimo 10.000 cicli, 100 stagioni, 20 ordini/turno generici, 30.000 azioni. Nessun orologio reale o dipendenza dal numero di rendering. Non è un sistema di persistenza server e non certifica il punteggio. Il replay ricostruisce il log; valutare ottimizzazione/checkpoint a F02-11 se necessario.

## Adapter Feudo e compatibilità

G.resolveCycle(m,orders,eventId,tradePolicy) usa esattamente E.season. eventAt conserva i sei eventi iniziali di #24, poi draw per ciclo. Ordini convert/tools/buy una tantum, sell/safe override solo per il ciclo di ordine. policy.trade hold/sell/safe vale per i cicli successivi (buy impedisce vendita nello stesso ciclo). Costi originali e regole agricole non ribilanciati. G.step e G.replay continuano a funzionare sul campione di sei anni, le vecchie scene sono mantenute.

summarizeTurn(record): cycles, opening, closing, moneyChange, flows. Contratto limitato al ledger agricolo attuale: quando si introducono nuove spese, acquisti, scadenze o risposte con costo, estendere contabilizzazione e test prima dell'uso. Non usare l'aggregazione corrente per le future transazioni politiche senza adattarla.

Interruzione food-shortage con scelta continue è checkpoint **tecnico**, non un dilemma didattico approvato. F02-03 deve introdurre opzioni di crisi reali e sconfitta; F02-05/06/07/08 nuovi sistemi, non è ancora una simulazione urbana. L'economia legacy ha popolazione minima 1 e crescita semplice: non presentare una campagna di 300 anni come bilanciata. Sono test di meccanica, non stime storiche.

## Test e prossimi passi

tests/campaign-core.test.cjs: fixture neutra in settimane, preview e purezza, pausa al confine e a metà turno, costo una tantum, ripresa/replay, validazione, parità raggruppamento, sei raccolti esatti #24, prosecuzione legacy, risorse/aggregazione su 100 anni, orizzonte 300 anni, confini core. tests/campi-game.test.cjs e baseline-v1 preservano le regressioni. Da eseguire CI del ramo; non dichiarare esiti non osservati. Build V1 non include core/ e packs/ né l'adapter campi, deliberatamente: F02-03 aggiungerà preview statica V2 separata e test browser. Nessun nuovo contenuto didattico, skill e audit già nel workflow.

F02-03: riutilizzare campi-ui.js e cronaca di #24, trasformare il loop in verticale visuale, scelta ordine e politica persistente, feedback su scorte e crisi, anteprima e mappa; rendere disponibili le regole del pack senza rifare il motore. F02-04: tutorial, nome, QR unico e classifica. Non pubblicare su main prima dei gate di rilascio.
