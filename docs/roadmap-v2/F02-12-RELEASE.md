# F02-12 — Collaudo e rilascio controllato

F02-11 integrata (#38, CI 46836251872 success). Motore v7 e protocollo aula v8. La build pubblica V1 resta intatta. Non fondere #25 in main né applicare SQL live prima dei gate.

## Sicurezza e dati
- Verifica live in sola lettura: progetto esistente, tre tabelle public classroom con RLS attiva; tabelle campaign non ancora installate. Advisor security: INFO RLS senza policy su classroom_private.teacher_activation (preesistente, non modificata; verificare che sia intenzionalmente inaccessibile). Nessun cambiamento remoto.
- SQL staged: RPC pubbliche invoker, funzioni private scoped, secret hash, classe e versione isolate, ownership docente, limiti 60 iscritti/sessione, revisioni monotone, v8 score <=1000 e anno <=300 cicli.
- Cancellazione irreversibile di sessione chiusa/scaduta e risultati in cascata, solo docente proprietario, conferma UI. Test DB isolato. Nessuna cancellazione eseguita sul progetto reale.
- Prima della produzione: definire con titolare/DPO conservazione e informativa, alias pseudonimi senza cognomi, procedura per richieste individuali, retention automatica e limiti anti-abuso (quota ingressi/endpoint; il limite 60 non impedisce saturazione deliberata). Punteggio client non certificato, non usare per voto. Verificare schemi esposti e advisor dopo migrazione autorizzata.
- Nessun secret/service role nel frontend. No accesso a dati studenti reali durante test. Non registrare segreti nei log.

## Pilot umano (non eseguito)
Usare artifact campaign-preview del run verde. Due dispositivi, account docente di test, alias A e B. Prima offline: prologo, tutorial, conferma/draft, carestia, resume, edifici, cronaca, ritorno pagina, arabo, leggibilità mobile. Registrare durata reale e punti di incomprensione. Partita completa fino a 1300 o collasso; chiedere a ciascuno di spiegare rotazione -> surplus -> specializzazione -> città, e un caso di regressione. Non suggerire la strategia durante il test.
Dopo autorizzazione installare SQL staged su ambiente di test, controllare grants e advisor. Creare classe prova v8, QR unico su due dispositivi, iscrizione e reload, pari seed, ranking a pari checkpoint, perdita rete e retry, login docente diverso negato, chiusura blocca ingressi, eliminazione test e cascade. Registrare esiti e correggere fallimenti. Non usare dati reali.
Verificare manualmente scadenza, logout e credenziali docente, identità locale e mancanza di recupero cross-device (esplicitare agli studenti).

## Rilascio e rollback
Solo dopo approvazione docente e chiusura dei rischi privacy/abuso: migrazione revisionata, test live, build allowlist V2 e verifica link pubblico, CI verde, merge #25 su main. Conservare SHA V1 784df120ca4d2482a1951ec780f8336547dfae2e, rollback via revert del merge pubblico; non rimuovere tabelle/dati in automatico. Se un gate fallisce, mantenere la preview separata e sospendere ingresso aula.

Controlli aula F02-12: pause-enrollment/resume-enrollment (stesso QR, nuovi ingressi bloccati, identità esistenti ancora abilitate), remove-player (cancellazione individuale dal server, conferma docente). Riutilizzabili attraverso transport e RPC scoped. Un partecipante rimosso può iscriversi nuovamente se le iscrizioni sono aperte; sospenderle prima. Non cancellano il salvataggio locale. Fixture DB e browser aggiornate; CI 46839765192 verificata verde, PR #39 integrata nel ramo V2 (5715a87). Non sostituiscono rate limit a livello API né policy di conservazione approvata. Nessun SQL live o deploy.
