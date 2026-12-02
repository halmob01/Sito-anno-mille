# F02-04 — Ingresso, tutorial, QR e classifica campagna

## Base e riuso

PR #28 integrata sul ramo di sviluppo al commit 7c09b456f2f67d764df18458be86a5005f652234 dopo [CI 46824594328](https://github.com/halmob01/Sito-anno-mille/actions/runs/46824594328) verde: Node, audit IT/AR, build V1, preview V2, browser V1 e V2, deploy skipped. Main non modificato.

- Feudo I e template modulare sito-game-template1: pattern vIntro/vTut/start/beginGame, prologo visivo, ingresso nome e tutorial separato. Non importare Google Sheets, password/hash o testi romani. Il prologo usa la mappa esistente e testi specifici del nuovo pack.
- PR #28: field-ui.js reso montabile con game/storage/key/seed/onChange/onFinish, stesso renderer e stesso motore per tutorial e campagna; core/session.js conservato. Prologo e tutorial non sono un motore duplicato.
- classifica.js: trasporto REST, login e autorizzazione docente già esistenti, randomCode e QR vendor qrcode.js. docente.js: pattern selezione sessione, showQR, polling e fullscreen. Nuovo core/classroom.js (transport, student, rankRows, validazione) indipendente da Feudo, backend iniettato e game/version configurabili. Riutilizzabile nei successivi giochi; UI contenuto Feudo separata.
- Schema effettivo Supabase consultato in sola lettura (information_schema e policy): quiz classroom_results immutabile, classroom_sessions default 8 ore, teacher RLS esistente. Non adattare quel punteggio 0–8 né usare le stesse righe. SQL staged in supabase/campaign-classroom.sql, **non applicato alla produzione**. Consultate guide Supabase Data API security e database functions; fetch markdown del changelog non supportato.

## Percorso

Docente: login già autorizzato → sessione con etichetta e durata 1–30 giorni (default 14), seed comune → unico QR per sessione e codice manuale → classifica aggiornata ogni 5 secondi. Il QR si ricostruisce da una risposta server autorizzata anche dopo reload/nuovo login. Il codice in chiaro è una capability, conservata nella nuova tabella privata accessibile solo al proprietario tramite RPC; mai in elenco pubblico, niente inversione hash legacy. La sessione chiusa/scaduta non accetta progressi. Non riaprire automaticamente o sostituire codici. Tutto nella preview, non nella V1.

Studente: QR con #classe → nome breve obbligatorio → join idempotente (secret casuale UUIDv4 per giocatore, hash server) → presenza in classifica dal join → prologo → tutorial con conversione triennale guidata, previsione e raccolto reale → inizio partita con risorse originali. Tutorial isolato per namespace; non invia risultati e può essere saltato esplicitamente. Esercitazione senza classifica è una modalità dichiarata solo fuori dal QR. Nessuna degradazione automatica in caso di rete assente. Due omonimi sono distinti da ID e suffisso visuale. Nessuna email o account studente. Ricaricamento mantiene identità e log, anche dopo un errore di rete; il salvataggio classe è separato per session/player. Cambiare identità richiede conferma; recupero su altro dispositivo non implementato. La preview usa lo stesso seed di sessione per tutti. Riapertura del QR con identità registrata riprende la partita. La lingua non muta il log.

Classifica: punteggio formativo provvisorio (popolazione, riserve e monete con tetti, deficit cumulato). Stato joined / playing / interrupted / ended, anno storico e revisione. Confronto di rango solo a parità di ciclo, no premio velocità. Invia dopo ogni azione confermata o ripresa; retry idempotente mediante log locale, retry manuale e dopo reload. Non è un voto né un punteggio certificato: payload validato per dimensione, tipi, bounds e monotonicità, ma valore riferito dal client. F02-11 definisce metrica finale e F02-12 verifica replay/server e hardening.

## Backend e test

Tabelle nuove classroom_private.campaign_sessions / campaign_players, RLS attiva e nessun grant diretto; funzioni private con security definer e search_path vuoto, wrapper public security invoker, EXECUTE solo ai ruoli pertinenti. Funzione docente verifica auth.uid e iscrizione docente, ownership e game/version; studente verifica capability sessione, segreto individuale, durata e lock sessione. Niente credenziali service role; nessuna modifica alle tabelle o RPC quiz. Limite 60 studenti, revisioni monotone, no aggiornamento terminale, duplicato idempotente. Il codice recuperabile lato docente è un compromesso deliberato rispetto al vecchio hash-only; DPO/retention, rate limiting, revoca individuale e cancellazione da completare prima di rilascio. Non applicare SQL in produzione prima di revisione delle policy, advisor e prova su ambiente autorizzato. Il file è proposta di schema, non migration eseguita.

Test aggiunti: Node (trasporto, retry, ranking), Chromium teacher + due context studenti con RPC test double (QR dopo login, nome, omonimi, tutorial isolato, classifica, rete/reload e chiusura), PostgreSQL 17 in CI con schema auth simulato e nessun dato reale (teacher ownership, accessi anon/auth, join duplicato, retry, cross-class, scadenza, grant). Non confondere fixture con test reale Supabase. Esiti CI da verificare. Test browser agricolo aggiornato per accesso esplicito in esercitazione; V1 invariata. Screenshot e playtest umano da esaminare, revisione araba e login reale da effettuare.

## Avvio

node scripts/build-preview.cjs
python3 -m http.server 8000 --directory dist-preview

index.html per studente, teacher.html per docente. La modalità locale è provabile senza backend nuovo; le sessioni remote non sono operative finché il contratto SQL non è autorizzato/applicato e verificato. L'artefatto CI preview resta distinto da Pages.

Prossimo F02-05 demografia/manodopera dopo gate applicabili e integrazione sul ramo V2. Non pubblicare V2. F02-04 ha consegnato codice e test, non una classe reale collaudata.
