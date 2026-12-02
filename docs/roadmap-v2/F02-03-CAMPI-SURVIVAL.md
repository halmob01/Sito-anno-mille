# F02-03 — Prima verticale agricola giocabile

## Base e riuso

PR #27 integrata nel ramo di sviluppo al commit 8e1f32a19e80391233e4c8a9879cc6aa9491896e dopo [CI 46823311948](https://github.com/halmob01/Sito-anno-mille/actions/runs/46823311948) success: Node (inclusi core neutro, sei raccolti, parità su 100 anni e replay su 300), build V1, Chromium, audit IT/AR; deploy skipped. V2 non pubblicata.

- PR #24 (47f44a3e6a27bf3bb5d08012d27344592a25d1bc): recuperati e adattati campi-ui.js (pattern DOM node/btn, pannello KPI, tessere colture, ordini, cronaca, focus), anno.css (stili field-game), economie e regole già presenti. Il controller non usa più G.step o la sequenza fissa dei sei raccolti: commit sul core multiscala.
- Feudo II: mappa.js/mappa-asset.js, locale.js, stile.css, agricoltura.js ed economia.js. Non introdurre nuovi SVG o motori grafici. La mappa del prototipo non mostra mura per il solo aumento della popolazione; mostra estensione dei terreni, case e siccità dal modello. Per la prossima fase integrare la cronaca narrativa esistente (cronaca.js: reaction/turn) con il ledger esteso, senza copiare vincoli di scena.
- Feudo I e sito-game-template1: palette bianco/rosso/inchiostro, font e ordine delle informazioni; prologo/ingresso e tutorial restano F02-04.
- corso-arabofoni: pattern storage port e validazione del salvataggio, non sorgente privato. Nuovo core/session.js è neutro rispetto al pack e riusabile. Nessun backend, QR, chiave o dato scolastico nella preview.
- Laika: RNG già acquisito nella #24. Non importare asset con licenza incerta o un secondo gestore di turni.

## Contratto agricolo

packs/feudo/survival.js è il pack versione 2. Il vecchio adapter e il salvataggio V1 rimangono compatibili, la preview ha namespace separato. Tutti i coefficienti sono ipotesi calibrabili; non dati storici. Non cambia la formula della rotazione già presente: E.season resta l'unica risoluzione di raccolto, tramite fieldCampaign.resolveCycle. Si aggiunge un parametro opzionale fertilityFactor (default 1 conserva le regressioni). Il pack chiama il kernel e contabilizza effetti ulteriori; non duplicare bilanci.

- Ordini: convert, tools, buy (costi 5/5/6); expand (8 monete, +3ha, limite 24ha); validazione cumulativa e limite due ordini. La vendita è una politica persistente hold/sell/safe e non occupa un ordine; acquisto impedisce vendita nello stesso raccolto.
- Fertilità indice 65–100: -2 per biennale, +2 per triennale, -5 al dissodamento. Applicazione al raccolto successivo; terreno nuovo produttivo immediatamente, semplificazione dichiarata. La conversione mantiene il costo temporaneo di raccolto del kernel. Semente/tributi/consumo e demografia restano come nel modello precedente in questa fase. Nessuna pretesa agronomica.
- Anteprima: due scenari ipotetici (siccità/annata normale) calcolati con la stessa funzione, senza rivelare il seed né pretendere di essere un intervallo esaustivo. Mostra raccolto, carenza, costo; nessuna mutazione.
- Carestia: perdita e deficit del ciclo già concluso non vengono annullati. Scelte: protect (stop vendite, nessun acquisto); relief (6 monete, +8 sacchi per il futuro); sell-tools (4 monete, resa -1). Disponibilità determinata da risorse; risoluzioni separate dal raccolto nel ledger. La politica torna hold. Il core riprende cicli rimanenti una volta sola. Sconfitta: abitanti <= metà popolazione iniziale oppure tre carenze gravi consecutive (>=25% fabbisogno). Distinguere crisi recuperabile da esito terminale. Verificare frequenza e calibratura F02-11.
- summarizeTurn estende il bilancio del pack precedente con terra, costo dissodamento, acquisti e vendita attrezzi da risoluzioni. Scorte iniziali/finali e monete riconciliabili; flussi non duplicati. Nuovi sistemi futuri devono estendere il contratto.
- Il calendario resta multiscala; gli anni successivi al primo blocco continuano a usare l'agricoltura. Le nuove fasi economico-sociali saranno sviluppate dalle F02-05 in avanti. Non dichiarare una città già implementata.

## Anteprima e componenti

```sh
node scripts/build-preview.cjs
python3 -m http.server 8000 --directory dist-preview
```

Aprire http://localhost:8000. CI crea artefatto feudo-ii-campaign-preview separato da dist/; Pages continua a caricare **solo dist/**. Nessuna modifica al workflow di pubblicazione della V1. Il runtime pubblico non collega la preview. UI in preview/campaign.html, preview/campaign.css e packs/feudo/field-ui.js. I pannelli sono adattati dalla #24; separare widget ulteriormente in F02-10 quando si riutilizzano in più domini. Controller riusabile core/session.js: create({game,storage,key,seed,validateDraft}), read, setDraft, commit, resume, reset. Storage port iniettato, log serializzato e ripristinato dal core, bozza validata. Nessun cambio lingua muta lo stato. In caso di salvataggio non valido la UI avvisa prima di confermare una nuova partita; non tocca namespace V1. Reset con conferma. Non è recupero cross-device o sincronizzazione.

## QA e limiti

Obiettivo didattico: distinguere aumento di superficie coltivata e resa effettiva; riconoscere trade-off investimento/scorte, sicurezza e crescita. Evidenze: scelta motivata tramite confronto scenari, lettura di bilancio, risposta a crisi, osservazione dello stato della mappa. Non quiz gate, non valutazione certificata. Feedback esplicito su carenze e costi. Test automatici: tests/survival.test.cjs (fertilità, dissodamento, conservazione risorse, opzioni e sconfitta, storage port); tests/browser_campaign.py (390x844 touch/1280x900, scelta budget, rotazione, mappa passiva, reload, lingua, crisi/replay, screenshot). Build preview allowlist. CI aggiornata per eseguire i test. I test sono stati scritti, esito nuovo da osservare. Non svolte prova in aula, revisione madrelingua, allievo finto completo e calibrazione. G1 documentato, G2/G3 in attesa di CI, G4 audit e revisione semantica delle regole in questa scheda (coefficenti didattici), G5 log e inventario; non dichiarare rilascio o validazione completa.

Prossimo F02-04: recuperare prologo e tutorial dal template, accesso con nome e QR unico, classifica separata dal quiz, senza modificare backend di produzione prima dei gate. Conservare questo controller e namespace versionato; estendere le porte di sessione.
