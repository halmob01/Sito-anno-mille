# Anno Mille — dal villaggio alla città (nuovo gioco in `gioco/`)

Stato: **candidato da provare, non approvato.** Nessuna prova con studenti o docente. Numeri e coefficienti sono ipotesi di gioco, non dati storici. Solo italiano; il dizionario arabo verrà dopo i testi definitivi.

## Decisione (13 dicembre 2026, su indicazione del docente)

Riscontro sulla beta V8: «non si capisce niente». Giocata al telefono, la beta mostrava previsioni che non si avveravano (carta con «+17 sacchi», risultato −7 per siccità non annunciata), un salto di 12 anni in un clic con monete da 39 a 216, carte con effetti identici, pulsante di conferma sopra una carta, mappa piccola in fondo alla pagina.

Il docente ha indicato come riferimento Guerra totale (halmob01/guerra-3info, `games/guerra-totale`, commit b723f36), giocabile e migliorato per gradi, e una **mappa al centro che cambia fino a diventare città**.

Decisione: nuovo gioco compatto con la struttura di Guerra totale. Il motore V8 (`core/`, `packs/feudo/`) non viene collegato: produce lui stesso i salti pluriennali e l'accumulo di monete che rendono il gioco illeggibile, e adattarlo avrebbe significato riscriverne il calendario e il bilancio. Il motore V8, la preview V2 e i loro test restano nel repository, invariati e non pubblicati.

| Componente | Scelta | Provenienza |
|---|---|---|
| Ciclo del turno (notizia, dilemma, due ordini, anteprima esatta, resoconto, obiettivo di capitolo, allarme a tre turni, finali descrittivi) | adattato | Guerra totale `campaign.js`, `app.js` |
| Regole agricole (rotazione triennale con primo raccolto più scarso, attrezzi, granaio, fiera) | riprese in forma semplificata | Feudo II `economia.js`, `agricoltura.js` |
| Mappa | riusata ed estesa | Feudo II `mappa.js`, `mappa-asset.js` |
| Estrazione deterministica degli imprevisti | copiata | Guerra totale `campaign.js` (`draw`) |
| Classe, QR, classifica, arabo | esclusi per ora | da collegare dopo la prova |

## Come si gioca

20 turni in 5 capitoli: La terra (1000–1030), Le eccedenze (1050–1080), La fiera (1100–1145), Il borgo (1160–1205), La città (1220–1265). Ogni turno: notizia; a turni alterni una decisione a due opzioni; due ordini di gruppi diversi (cantieri, grano, lavoro, comunità, signore); conferma; resoconto con la mappa aggiornata.

Cinque numeri: grano, monete, abitanti, fiducia, sviluppo (rango: feudo rurale 0, villaggio 60, borgo 95, cittadina 135, città 175).

Prima di decidere il giocatore vede l'annata (buona, normale, siccità) e le voci di razzia: l'anteprima calcola esattamente quello che succederà. Il primo anno è sempre normale.

**Turno:** decisione → cantiere (costo, braccia tolte ai campi) → raccolto (rotazione, attrezzi, mulino, annata, terra disponibile) → tributo al signore → razzia (le mura proteggono, i turni di guardia riducono il danno) → monete da botteghe e commercio (una parte al signore) → acquisti → cibo → vendite → manutenzione e capacità dei granai → popolazione (crescita solo con case libere e scorte) → fiducia.

**Il signore** prende una quota del raccolto che cresce nei capitoli (20%, 20%, 25%, 25%, 30%) e una parte delle monete. La carta di libertà (dilemma del capitolo 5, 20 monete) riduce il tributo e permette il palazzo del comune.

**Crisi:** il turno è di crisi se mancano 6 o più sacchi di grano o se la fiducia è 15 o meno. Tre turni di crisi di fila: il villaggio si svuota. Un turno tranquillo abbassa l'allarme.

Parametri in `gioco/economia.js` (`params`, `catalogue`); calendario, ordini, dilemmi e obiettivi in `gioco/campagna.js`; testi in `gioco/testi.js`.

## Mappa

`gioco/mappa-gioco.js` traduce lo stato nel modello di `mappa.js`. La mappa sta fra i numeri e il turno, i luoghi sono toccabili (Campi, Granaio, Castello, Mercato, Case, Chiesa) e filtrano gli ordini. Elementi nuovi in `mappa.js` e `mappa-asset.js`, tutti facoltativi, quindi la V1 non cambia (test `mappa.test.cjs` e collaudo browser V1 verdi): palazzo del comune con torre, chiesa grande, torri di porta, case fuori dalle mura, campi dissodati, case abbandonate dopo la fame, fumo della razzia, castello sbiadito dopo la carta, rango «Città». Il resoconto elenca le novità sulla mappa; il finale mette a confronto la mappa dell'anno 1000 e quella finale.

## Misure (simulazioni, non persone)

`node scripts/simulate-gioco.cjs 200`, 13 dicembre 2026:

| Strategia | Partite | Crolli | Abitanti | Fiducia | Finali |
|---|---|---|---|---|---|
| costruisce sempre e vende | 200 | 4 | 108 | 60 | città libera 160, città del signore 22, ricchi ma divisi 13 |
| vende e costruisce | 200 | 5 | 111 | 61 | città libera 169 |
| casuale | 200 | 32 | 59 | 30 | villaggio 101, crollo 32, borgo 28 |
| non investe (distribuisce grano) | 200 | 61 | 32 | 60 | villaggio 139, crollo 61 |
| miope (migliore a un turno) | 60 | 12 | 39 | 31 | villaggio 48, crollo 12 |

Si può dire che chi investe presto nella terra e nei collegamenti arriva quasi sempre alla città, mentre chi non investe resta un villaggio o crolla: è la lezione voluta («investire oggi per produrre domani»).

Rischi:
- La strategia "costruisci sempre" domina: verificare con le persone se le scelte restano interessanti.
- Il giocatore miope cade nella trappola della povertà. Il consiglio contestuale e l'obiettivo del capitolo 1 servono a evitarlo; non è dimostrato che bastino.
- La durata non è misurata.

## Prove eseguite

- `node --test tests/*.test.cjs`: 123 test verdi, compresi i 12 di `tests/gioco.test.cjs`. Verificano calendario, determinismo, anteprima esatta e senza mutazioni, regole degli ordini, bilancio del grano, rotazione, mura e carta, crollo a tre turni, partite complete, almeno due gruppi di ordini sempre possibili, presenza di tutti i testi.
- `tests/browser_public_pilot.py` (Chromium, 390×844), sul pacchetto pubblico:
  - percorso dalla V1 al nuovo gioco;
  - prologo e capitolo;
  - numeri, mappa e turno nell'ordine giusto;
  - mappa che filtra gli ordini;
  - conferma, resoconto con le novità sulla mappa;
  - ripresa dopo il ricaricamento della pagina;
  - nessuna richiesta di rete esterna, nessun errore.
- Partita completa di 20 turni giocata dall'interfaccia con uno script (nessun errore). Collaudo `browser_smoke.py` della V1 verde.

## Non ancora fatto

Prova con studenti al telefono (comprensione del primo turno, tempo, punti morti, voglia di rigiocare), prova docente, revisione storica dei testi, dizionario arabo, collegamento alla classe (QR, area docenti) e alla verifica finale.
