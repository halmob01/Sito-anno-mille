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

30 turni in 5 capitoli da 6 turni (dal 15 dicembre 2026; prima erano 20 turni da 4): La terra (1000–1045), Le eccedenze (1055–1100), La fiera (1110–1155), Il borgo (1165–1210), La città (1220–1265). Ogni turno: notizia; a turni alterni una decisione a due opzioni; due ordini di gruppi diversi (cantieri, grano, lavoro, comunità, signore); conferma; resoconto con la mappa aggiornata.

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

- `node --test tests/*.test.cjs`: 127 test verdi (15 dicembre 2026), compresi i 12 di `tests/gioco.test.cjs`. Verificano calendario, determinismo, anteprima esatta e senza mutazioni, regole degli ordini, bilancio del grano, rotazione, mura e carta, crollo a tre turni, partite complete, almeno due gruppi di ordini sempre possibili, presenza di tutti i testi.
- `tests/browser_public_pilot.py` (Chromium, 390×844), sul pacchetto pubblico:
  - percorso dalla V1 al nuovo gioco;
  - prologo e capitolo;
  - numeri, mappa e turno nell'ordine giusto;
  - mappa che filtra gli ordini;
  - conferma, resoconto con le novità sulla mappa;
  - ripresa dopo il ricaricamento della pagina;
  - nessuna richiesta di rete esterna, nessun errore.
- Partita completa di 30 turni giocata dall'interfaccia con uno script (nessun errore). Collaudo `browser_smoke.py` della V1 verde.

## Turni più lunghi, barra della missione, ripasso (15 dicembre 2026)

Su indicazione del docente: il gioco durava circa mezz'ora ed era poco chiaro che cosa fare. Decisioni: barra della missione in alto ma senza dire "fai solo questo"; capitoli da 6 turni; a fine capitolo una domanda chiusa e un micro ripasso; niente personaggi ricorrenti; mappa più viva senza rompere il telefono.

- **Calendario**: 30 turni, 6 per capitolo; un dilemma ogni due turni (15). Nuovi dilemmi: il bosco del signore, il villaggio vicino senza grano, il pedaggio sul fiume, la scuola della cattedrale, gli statuti della città. Nuove notizie per i turni aggiunti. Il resto delle regole non cambia.
- **Barra della missione** (`AnnoMilleCampagna.progress`, `mission()` in `app.js`): capitolo e anno, notizia, obiettivo del capitolo con lo stato di ogni condizione (aperta, fatta, mancata) e il punto in cui si è, turni rimasti nel capitolo con i pallini, totale della partita (nascosto sul telefono). Non suggerisce ordini: dice dove si deve arrivare, non come.
- **Mappa**: più grande su desktop; ogni luogo mostra quanti ordini possibili ha (numero sul segnaposto, grigio se zero). Scelti due ordini validi, la mappa mostra il villaggio come sarà dopo il turno (etichetta "Anteprima"), calcolata con la stessa anteprima esatta. Sul telefono i segnaposti a destra sono ancorati al bordo destro e non escono dal riquadro (verificato nel collaudo a 390 px).
- **Ordini senza effetti numerici**: la scheda mostra la prima frase della descrizione invece di "nessun effetto".
- **Fine capitolo** (`gioco/ripasso.js`, dati separati dal motore): dopo il resoconto dell'ultimo turno, una domanda chiusa a tre opzioni sul tema storico del capitolo, una sola risposta, poi il riscontro (perché la scelta è giusta o quale errore tipico contiene) e tre righe di ripasso. Le risposte restano solo nel dispositivo (`localStorage`), non vengono inviate. L'ordine delle opzioni dipende dal seme della partita.
- **Salvataggio in classe**: il server accettava al massimo 20 turni. `supabase/anno-mille-save-30.sql` porta il limite a 30 (test `tests/anno-mille-save-30-db.sql` e `anno-mille-save-db.sql`). **Da applicare in produzione** prima di usare la versione a 30 turni in classe: senza, il salvataggio locale funziona ma quello in classe si ferma al turno 20.

### Controllo qualità delle domande di fine capitolo

Fatto con la skill `verifiche-didattiche` (pattern CO-3: una domanda concettuale, tre opzioni).

- **Bloccanti**: nessuno.
- **Verificati**: audit automatico `audit_questions.py` 0 errori, 0 avvisi; rapporto fra la più corta e la più lunga delle opzioni 0,88–0,96; la risposta giusta è la più lunga in 0 domande su 5; il ripasso non contiene il testo della risposta (test); posizione della risposta mostrata equilibrata su 3000 semi (circa un terzo per posizione, test fra 0,25 e 0,42); distrattori costruiti su errori tipici (terra che non riposa mai o tre campi di grano; tributo o consumo dimenticati nel conto del granaio; commercio scambiato per libertà o per fertilità; signore come datore di lavoro degli artigiani; palazzo del comune scambiato per palazzo del signore).
- **Da migliorare**: una sola domanda per capitolo misura poco; le domande non sono collegate alla verifica finale del sito.
- **Limiti**: nessuna prova con studenti; revisione storica dei testi non fatta da uno storico.

### Misure con 30 turni

`node scripts/simulate-gioco.cjs 200`, 15 dicembre 2026 (finali su 200 partite, miope su 60):

| Strategia | Crolli | Abitanti | Fiducia | Finali principali |
|---|---|---|---|---|
| prudente (evita la fame, poi costruisce, poi vende) | 0 | 133 | 56 | città libera 191 |
| vende e costruisce | 20 | 109 | 66 | città libera 163 |
| costruisce sempre e vende | 15 | 110 | 65 | città libera 160 |
| casuale | 34 | 73 | 32 | ricchi ma divisi 66, villaggio 36 |
| non investe | 94 | 28 | 58 | villaggio 106, crollo 94 |
| miope | 13 | 37 | 30 | villaggio 47 |

Con 30 turni vendere sempre porta alla fame nell'ultimo capitolo: serve tenere scorte, una scelta in più rispetto alla versione a 20 turni. I test di `gioco.test.cjs` usano la strategia prudente. La durata con le persone resta da misurare (stima: 45–60 minuti).

## Test finale (15 dicembre 2026)

Dopo la partita, dalla schermata finale: «Dal campo alla città», quattro tappe con domande chiuse formative e tre domande aperte valutate dal docente; nel pannello docente risposte, voto e commento, PDF per studente e CSV. Scheda, verifica storica e controllo qualità: [ANNO-MILLE-TEST-FINALE.md](ANNO-MILLE-TEST-FINALE.md).

## Non ancora fatto

Prova con studenti al telefono (comprensione del primo turno, tempo, punti morti, voglia di rigiocare), prova docente, revisione storica dei testi, dizionario arabo, collegamento alla classe (QR, area docenti) e alla verifica finale.

## In classe: QR e classifica (13 dicembre 2026)

- **Docente**: `campagna/docente.html` (sorgente `gioco/docente.html`, `gioco/docente.js`). Stesso account e stesso backend Supabase della classifica del quiz (tabelle `classroom_sessions` / `classroom_results`, RPC `classroom_check` / `classroom_submit`), ma con chiave di gioco `anno-mille` e punteggio massimo 100: le sessioni e i risultati restano separati da quelli del quiz (`feudo-ii`, su 8). Crea la sessione, mostra QR e codice, classifica aggiornata ogni 5 secondi, chiusura con doppio tocco, CSV.
- **Studente**: il QR apre `index.html#classe=CODICE`; il codice viene tolto dall'indirizzo e lo studente scrive solo uno pseudonimo. Chi non ha il QR può inserire il codice in "Hai un codice della classe?". Entrare inizia una nuova partita (è scritto prima di entrare).
- **Stesse condizioni**: il seme della partita è ricavato dal codice di sessione, quindi tempo, razzie ed eventi sono uguali per tutta la classe; cambia solo ciò che decidono gli studenti. Anche "Ricomincia" in classe riparte dallo stesso seme.
- **Punteggio** (`AnnoMilleCampagna.score`), solo a partita finita: 12 per capitolo riuscito (max 60), 5 per gradino di sviluppo (città = 20), fiducia finale / 5 (max 20). Se il villaggio crolla contano solo i capitoli. Invio automatico a fine partita, con "Invia di nuovo" se manca la rete e possibilità di cambiare pseudonimo se il server rifiuta (pseudonimo già usato o sessione chiusa).
- **Un solo risultato per studente**: il server conserva il primo invio; le partite successive non cambiano la classifica.
- `classifica.js` ora espone `make({game,max,storage})`; l'oggetto predefinito resta quello del quiz, invariato.
- Test: `tests/gioco.test.cjs` (punteggio, chiavi separate) e `tests/browser_anno_mille_classe.py` (docente, QR, ingresso dal link, seme comune, invio unico, uscita) con Supabase simulato.

Limiti: nessuna modifica al database. Non è verificato dal vivo che il database accetti la chiave `anno-mille` alla creazione della prima sessione (lo schema delle tabelle non è nel repository). Se compare "Sessione non creata", serve un controllo sul progetto Supabase. La durata della sessione si sceglie nella pagina docente (8 ore, 2, 4 o 6 giorni; il database consente al massimo 7 giorni). Gli studenti non vedono la classifica: il database la mostra solo al docente; vederla richiederebbe una nuova funzione nel database, non applicata. Il punteggio è calcolato sul dispositivo e non è certificato: è un risultato di gioco, non un voto.

### Posizione e podio per gli studenti

A partita inviata lo studente vede la propria posizione ("Sei in posizione 2 su 24") e il podio con i primi tre pseudonimi e punteggi, visibili a tutta la classe; la classifica completa resta solo al docente. Serve la funzione `classroom_standing` (`supabase/anno-mille-standing.sql`, stessa struttura di `classroom_check` e `classroom_submit`: funzione privata `security definer`, wrapper pubblico, solo `anon`, legata al codice della sessione). **Applicata alla produzione il 14 dicembre 2026** con l'autorizzazione del docente (migrazione `anno_mille_classroom_standing`); verificata in lettura: codice inesistente o malformato restituisce null, l'anonimo non legge le tabelle, la funzione privata resta nello schema chiuso. Se la funzione manca, il gioco non mostra il blocco e il resto funziona. Provata su PostgreSQL usa e getta (`tests/anno-mille-standing-db.sql`, anche in CI): pari merito, isolamento fra classi e fra giochi, codici non validi, nessun nome fuori dal podio, nessuna lettura diretta delle tabelle. I pseudonimi del podio sono leggibili da chiunque conosca il codice della classe.

### Sito, accesso con pseudonimo e PIN, mappa al centro (14 dicembre 2026)

- **Un solo sito**: per decisione del docente il sito pubblico contiene solo Anno Mille, alla radice (`scripts/build-public-pilot.cjs`). La versione precedente (Feudo II con il quiz) e l'anteprima V2 non sono più pubblicate né raggiungibili da un link; restano nel repository. `campagna/` contiene solo due rinvii (a `index.html` e `docente.html`, con il codice `#classe=` conservato) perché i QR già creati continuino a funzionare. Questo supera la regola "preservare la versione pubblicata" di AGENTS.md per volontà esplicita del docente.
- **Login**: pseudonimo + PIN di 4-6 cifre. L'identità dello studente è derivata (SHA-256) da codice di classe, pseudonimo (senza distinguere maiuscole) e PIN; il PIN non viene salvato. Con gli stessi dati, anche da un altro dispositivo, si rientra come la stessa persona: stesso risultato e stessa posizione. Se si rientra sullo stesso dispositivo la partita in corso resta. Nessuna modifica al database. Limiti: la partita in corso non viaggia fra dispositivi (si ricomincia, con gli stessi eventi); un PIN di 4 cifre ha 10.000 combinazioni e il docente, che legge l'identificativo del giocatore, potrebbe in teoria ricavarlo: serve come chiave di rientro, non come segreto.
- **Mappa**: su schermo largo il gioco ha tre colonne (numeri, mappa al centro, turno); sul telefono l'ordine è invariato.

### Salvare, riprendere, ricominciare (14 dicembre 2026)

- La partita di chi è in classe si salva da sola **in classe** dopo ogni turno (seme + ordini scelti, al massimo 30 turni dopo la migrazione `anno-mille-save-30.sql`; nessun dato personale). Con lo stesso pseudonimo e PIN, anche da un altro dispositivo, all'ingresso si trova la partita ("riprendi dal turno N"). Vale la partita più avanti fra quella del dispositivo e quella in classe.
- **Ricominciare**: con un doppio tocco; azzera anche il salvataggio in classe. Il punteggio già inviato resta quello della prima partita finita.
- Senza rete la partita resta sul dispositivo e il gioco avvisa; si riprova al turno dopo. Un salvataggio più corto di quello in classe viene rifiutato dal server (un dispositivo vecchio non cancella i progressi), salvo il caso "ricomincia".
- Database: `supabase/anno-mille-save.sql` (tabella nello schema chiuso `classroom_private.anno_mille_saves` e funzioni `classroom_save_game` / `classroom_load_game`, solo per il gioco `anno-mille` e solo a sessione aperta, massimo 100 salvataggi per sessione). Applicato alla produzione il 14 dicembre 2026 con l'autorizzazione del docente (migrazione `anno_mille_save_game`) e verificato con una sessione di prova poi annullata. Test: `tests/anno-mille-save-db.sql` (PostgreSQL usa e getta) e `tests/browser_anno_mille_salvataggio.py`.
- Limite: con un PIN di 4 cifre un compagno che conosce codice e pseudonimo potrebbe riprendere o sovrascrivere la partita altrui. Accettato dal docente.

### Classi del docente (14 dicembre 2026)

- Nella pagina docente: **Le mie classi** (aggiungi, archivia e ripristina; nessun doppione per docente) e, creando una sessione, si sceglie la classe; il nome diventa "2B — Lezione 1". Le sessioni nell'elenco sono raggruppate per classe; si vede quante sessioni ha ogni classe. Le sessioni create prima o senza classe stanno sotto "Senza classe".
- Database: `supabase/anno-mille-classes.sql` — tabelle `classroom_classes` e `classroom_class_sessions` (collegamento in tabella a parte: nessuna modifica alle tabelle del quiz), con RLS: ogni docente legge e scrive solo le proprie righe, non può falsificare il proprietario né collegare sessioni o classi altrui; l'accesso anonimo è negato. Applicato alla produzione il 14 dicembre 2026 con l'autorizzazione del docente (migrazione `anno_mille_classes`) e verificato con una prova poi annullata. Test: `tests/anno-mille-classes-db.sql` (PostgreSQL usa e getta) e il percorso nel browser in `tests/browser_anno_mille_classe.py`.
- Limiti: la classe è solo un contenitore di sessioni: non c'è un elenco di studenti per classe (gli studenti restano pseudonimi per sessione) né un riepilogo cumulativo fra più sessioni.

## Elenco studenti della classe (come in Guerra totale)

Il docente puo inserire gli studenti di una classe: uno per riga o separati da virgola, con pseudonimi o numeri (mai nome e cognome), massimo 24 caratteri e 60 studenti per classe. Ogni studente riceve una chiave personale (`ticket`, uuid generato dal database) e un link/QR del tipo `index.html#classe=CODICE&codice=PSEUDONIMO&chiave=CHIAVE`. Aprendolo lo studente entra con un tocco, senza scrivere pseudonimo e PIN; la partita si salva e si riprende come per gli altri.

- Tabelle: `classroom_class_students` (solo il docente proprietario della classe legge, inserisce, cancella) e `classroom_session_codes` (codice della sessione, accettato solo se il suo hash coincide con quello della sessione). Script: `supabase/anno-mille-roster.sql`, test: `tests/anno-mille-roster-db.sql`.
- Compromesso accettato: il codice della sessione e conservato in chiaro, visibile solo al docente proprietario, per ritrovare QR e schede in ogni visita. Il database pubblico continua a conoscere solo l'hash.
- L'identita dello studente e calcolata come per il PIN (`classifica.js`, `playerId`) usando la chiave al posto del PIN: il docente vede "ha finito: N punti" o "non ancora" per ciascuno senza che il server conosca la chiave.
- "Stampa le schede con QR" produce una scheda per studente (pseudonimo e QR) pronta per la stampa.

## Classe permanente: QR unico e link fissi per studente

Problema: le sessioni scadevano (massimo 7 giorni, vincolo del database condiviso con il quiz). Scaduta la sessione, il QR della classe e tutti i link personali smettevano di funzionare e il salvataggio in classe non si poteva più riprendere; la pagina chiedeva di creare una nuova sessione, che cambiava di nuovo tutti i link. Guerra totale aveva già risolto lo stesso problema con `guerra-no-expiry.sql`.

- Database: `supabase/anno-mille-no-expiry.sql`. Solo per il gioco `anno-mille` la sessione scade il 1° gennaio 2100 (trigger su `classroom_sessions`); il vincolo dei 7 giorni resta per il quiz `feudo-ii`. Le sessioni Anno Mille già scadute ma non chiuse a mano tornano attive, con i loro risultati e salvataggi. Si chiude sempre a mano con «Chiudi sessione». Test: `tests/anno-mille-no-expiry-db.sql` (PostgreSQL usa e getta, anche in CI).
- Pagina docente: aggiungendo una classe si crea subito la sua sessione permanente. Nella sezione «Studenti della classe» compaiono il **QR della classe** da proiettare (telefono: pseudonimo e PIN), con «Ingrandisci QR» e «Copia link della classe», e per ogni studente Link, QR e Stampa. «Copia tutti i link» copia una riga per studente (pseudonimo: link) da incollare nel registro o in Classroom; restano «Stampa l'elenco dei link» e «Stampa le schede con QR». Per le classi senza sessione basta «Attiva QR e link della classe» oppure qualsiasi pulsante Link/QR/Stampa: la sessione si crea e l'azione prosegue. La «Nuova sessione» resta facoltativa, per ricominciare con una classifica nuova (cambia QR e link).
- Se il database non è aggiornato, la sessione viene creata con la durata predefinita (8 ore) e la pagina lo segnala indicando la migrazione da applicare.
- Computer condiviso: aprendo il link personale di un altro studente della stessa classe, il gioco propone di entrare come il nuovo studente (prima mostrava ancora lo studente precedente). La partita di ciascuno resta salvata in classe e si riprende al suo prossimo ingresso.
- Test browser: `tests/browser_anno_mille_classe.py` (classe con QR immediato, copia di tutti i link, classe senza sessione, cambio di studente sullo stesso computer).
