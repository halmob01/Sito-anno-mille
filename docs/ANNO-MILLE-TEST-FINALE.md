# Anno Mille — test finale «Dal campo alla città»

Stato: **implementato, da provare in classe** (15 dicembre 2026). Progettato con le skill `progettazione-didattica` e `verifiche-didattiche`
del progetto. Modello: il percorso dopo la partita di Guerra totale (`halmob01/guerra-3info`, `docs/PERCORSO.md`, commit 106fd5e),
riscritto per Anno Mille: stessi principi (domande chiuse formative, aperte valutate dal docente, CSV), senza documenti storici
(scelta del docente) e con in più il PDF per studente.

File: contenuti e correzione `gioco/test-finale.js` (puro, senza DOM); interfaccia studente `gioco/test-finale-ui.js`; collegamento
alla schermata finale in `gioco/app.js`; invio delle risposte `gioco/classe.js`; pannello docente `gioco/docente.html` e
`gioco/docente.js`; database `supabase/anno-mille-test-finale.sql`. Prove: `tests/test-finale.test.cjs`,
`tests/anno-mille-test-finale-db.sql`, `tests/browser_anno_mille_test_finale.py`.

## Scopo e contesto
- Destinatari: CFP (IeFP), molti studenti non madrelingua, telefono o PC della scuola. Hanno giocato la partita (30 turni).
- Che cosa devono capire (indicazione del docente): dall'alto Medioevo, con un'economia di autosussistenza, un cambiamento
  agricolo (la rotazione triennale) mette in moto una trasformazione più ampia: più cibo → più popolazione → più eccedenze →
  ripresa dei commerci → lavori diversi (artigianato) → società più differenziata → ritorno alla città. Conta la logica, non i
  dettagli.
- Obiettivo osservabile: lo studente rimette in ordine la catena, la usa in un caso nuovo (anche all'indietro: raccolti scarsi) e
  la spiega con parole sue con almeno un esempio della propria partita; distingue le regole del gioco dai fatti storici.
- Concetti nuovi (nominati solo dopo averli scoperti, tappa 3): autosussistenza, eccedenza, divisione del lavoro, rinascita delle
  città.
- Profilo D (disciplina, storia). Durata stimata 40–50 minuti, in quattro tappe; si interrompe e si riprende.

## Verifica storica della logica
La catena è quella dei manuali e della storiografia sulla crescita dei secoli XI–XIII; è giusta come logica di fondo. Precisazioni
inserite nella sintesi finale, senza appesantire le domande:
- la rotazione triennale non è l'unica causa: contano anche attrezzi di ferro, aratro pesante, mulini, dissodamento di nuove terre,
  un clima più mite e la fine delle grandi invasioni (più sicurezza);
- la catena non va in una sola direzione: il commercio e le città spingono a produrre di più, e quando i raccolti calano soffrono
  anche le città (domanda T4.1);
- l'autosussistenza dell'alto Medioevo (economia curtense) è prevalente, non assoluta: qualche scambio c'è sempre (sale, ferro);
- popolazione: le stime indicano una crescita forte tra il 1000 e il 1300 (spesso «circa il doppio»); il test non dà numeri;
- le città rinascono soprattutto dove c'erano già (sedi vescovili, antiche città romane) e lungo le vie di commercio; in Italia
  centro-settentrionale diventano comuni.

## Che cosa vale il voto
- Il voto lo dà il docente sulle tre risposte aperte R1–R3. Il sistema non calcola né propone voti.
- Le domande chiuse sono esercizi: aiuto al primo errore legato all'errore fatto, aiuto più preciso al secondo, poi la soluzione
  («Mostra la soluzione» dal primo errore). Al docente arrivano risposta, tentativi e soluzione vista, come informazione.
- Ogni domanda chiusa già risolta ha «Cambia la risposta»: si riparte dalla risposta data, si controlla di nuovo
  (i tentativi continuano a contare) oppure si annulla. Mentre si cambia, le domande successive restano visibili e la
  tappa resta completata. Nel piè di pagina «Tappa precedente» riporta indietro; la catena ha anche «Togli l’ultima».
- Il risultato della partita non entra nel voto. La correttezza dell'italiano non entra nel voto (proposta, da confermare).

Griglia di riferimento (solo per il docente, nel pannello): concetti, catena di cause, esempi; 0–3 ciascuno.

## Tappe
| ID | Codice | Che cosa chiede | Risposta |
|---|---|---|---|
| T1.0 | `IN-EPISODIO` | Diario della propria partita: abitanti, grano, rango alla fine di ogni capitolo | — |
| T1.1 | `CO-SCEGLI` personale | In quale capitolo gli abitanti sono aumentati di più? (tre capitoli) | calcolata dalla partita; a parità il primo; non si fa con meno di tre capitoli o senza crescita |
| R1 | aperta, valutata | Il momento più importante della partita: che cosa hai deciso, che cosa è cambiato, perché | griglia |
| T2.1 | `PR-TESSERE` | Catena di sei tessere + due in più (la libertà dal signore prima della crescita; le città che creano i campi) | quattro ordini ammessi: popolazione ed eccedenza in qualunque ordine, commercio e mestieri in qualunque ordine |
| T2.2 | `FO-PREVEDI` | Villaggio con rotazione biennale e raccolto appena sufficiente: arriva un mercante | compra poco: senza eccedenza c'è poco commercio |
| T2.3 | `FO-ERRORE` | «Dopo il Mille i campi producono più grano; **tutti continuano a fare i contadini** e il villaggio diventa un borgo.» | la parte in grassetto (non evidenziata a schermo) → «alcuni possono fare altri mestieri»; c'è il pulsante «È tutto giusto» |
| R2 | aperta, valutata | Perché un cambiamento nei campi cambia tutto il villaggio? Almeno tre passi della catena | griglia |
| T3.1 | `FO-SCOPRI` | Tre situazioni dell'anno 1000: quale frase le spiega? Poi il nome: economia di autosussistenza (curtense) | «produce quasi solo quello che gli serve» |
| T3.2 | `FO-SMISTA` | Sette frasi: autosussistenza (4) o economia che cresce dopo il Mille (3) | indicato nel file |
| T3.3 | sintesi | Le parole degli storici (compare solo dopo T3.2) | — |
| T4.1 | `FO-PREVEDI` | Città con molte botteghe, dieci anni di raccolti scarsi: che cosa succede agli artigiani? | il pane costa di più, il mestiere rende meno |
| T4.2 | `FO-SMISTA` | Solo nel gioco (3) o anche nella storia (3) | indicato nel file |
| R3 | aperta, valutata | Spiega a un compagno che non ha giocato la catena (almeno quattro passi) con un esempio della partita | griglia |
| T4.3 | sintesi | Per ricordare: la catena, le altre cause, la catena all'indietro | — |

Nessuna domanda ripete le domande di fine capitolo (`gioco/ripasso.js`): verificato dal test `tests/test-finale.test.cjs`.

## Che cosa vede e scarica il docente
Nel pannello docente, sotto la classifica, per la sessione scelta:
- tabella: tappe completate, domande chiuse giuste al primo tentativo, soluzioni viste, risposte aperte scritte, voti inseriti;
- per studente: esito di ogni domanda chiusa con la risposta data, risposte aperte con campo voto e commento (lo studente vede il
  commento quando riapre il test);
- **PDF per studente**: una pagina per studente (risposte aperte con voto e commento, esito delle domande chiuse), dalla stampa del
  browser con «Salva come PDF»; nessun servizio esterno;
- **CSV per studente** (una riga per studente) e **CSV per risposta** (una riga per risposta), separatore `;`, apribili in Excel;
- «Cancella le risposte di questa sessione» (due tocchi). Le risposte si cancellano anche cancellando la sessione.

## Dati
Pseudonimo e risposte, legati alla sessione e all'identità già usata dal gioco (derivata da pseudonimo e PIN o chiave personale).
Tabelle nello schema chiuso `classroom_private`, accesso solo da funzioni: lo studente legge e scrive solo le sue risposte e solo
con la sessione aperta; il docente solo quelle delle sue sessioni. Al massimo 100 studenti per sessione, 2000 caratteri per
risposta aperta. Chi gioca senza classe svolge il test lo stesso: le risposte restano solo sul dispositivo.

Migrazione: `supabase/anno-mille-test-finale.sql` (idempotente), **applicata in produzione il 15 dicembre 2026** (migrazione
`anno_mille_test_finale`). Su un database senza la migrazione il test funziona sul dispositivo ma le risposte non arrivano al
docente (il pannello lo segnala).

## Controllo qualità
- **Bloccanti**: nessuno.
- **Verificati** (15 dicembre 2026):
  - audit automatico `audit_questions.py` sulle 4 domande a scelta (T2.2, T2.3, T3.1, T4.1): 0 errori, 0 avvisi; rapporti di
    lunghezza 0,96 · 0,87 · 1,03 · 0,97; la giusta è la più lunga in 1 caso su 4 (T3.1, di 2 caratteri, dentro il rapporto);
  - posizioni mostrate (opzioni mescolate per studente e per domanda, ordine stabile): su 3000 studenti simulati la giusta cade in
    ognuna delle tre posizioni tra 968 e 1059 volte; meno di otto domande: distribuzione solo indicativa;
  - ogni opzione sbagliata ha un errore tipico e un aiuto dedicato; le parole assolute non compaiono solo nelle sbagliate;
  - la catena non parte mai risolta (500 ordini provati); ammette gli ordini difendibili e rifiuta tessere in più e commercio
    prima dell'eccedenza;
  - gruppi degli smistamenti di dimensioni diverse (4/3) o uguali ma non deducibili (3/3); nessuna carta riconoscibile dalla forma;
  - lettura in sequenza: la parola «autosussistenza» compare solo nel riscontro di T3.1, dopo la risposta; le parole degli storici
    (T3.3) compaiono dopo lo smistamento; la sintesi finale compare dopo R3;
  - domanda personale calcolata e corretta su partite complete; esclusa con meno di tre capitoli.
- **Da migliorare**: un solo `FO-ERRORE`, con l'errore nella stessa parte per tutti; la domanda personale è una sola; la tappa 4
  potrebbe avere un secondo caso nuovo.
- **Limiti**: nessuna prova con studenti né con il docente; la prova nel browser risponde con uno script e verifica il
  funzionamento, non la comprensione; durata stimata, non misurata; solo italiano; distrattori ricavati dagli errori attesi,
  non da un catalogo di errori osservati.

## Da decidere con il docente
1. Se la correttezza dell'italiano entra nel voto (oggi no).
2. Se il test va mostrato anche a chi ha fatto crollare il villaggio presto (oggi sì, con i capitoli giocati).
