# F02-14 — Audit gameplay: errori, ritmo e incentivi

Baseline V2 05617b3; motore v7 e aula v8 invariati. 56 campagne (7 strategie × seed 0–7), eseguite sul codice reale dei moduli JS recuperati da GitHub e caricati in un runtime V8 con risoluzione CommonJS locale; clone e Node locale non disponibili per DNS. La CI ripeterà il report Node. Non un playtest umano. Strategie deterministiche, non rappresentative della popolazione studentesca; nessuna stima statistica generalizzabile.

| Scenario | Collassi/8 | Picco town | Finale town | Turni medi | Riprese medie | Score medio | Consenso contadini medio |
|---|---:|---:|---:|---:|---:|---:|---:|
| Prudente | 0 | 1 | 0 | 30 | 90.375 | 586.625 | 48.5 |
| Un ordine | 0 | 0 | 0 | 30 | 100.75 | 534.625 | 44.75 |
| Errore iniziale | 0 | 1 | 0 | 30 | 93.75 | 585.625 | 43.375 |
| No importazioni | 0 | 8 | 0 | 30 | 97.125 | 743.5 | 47 |
| Tributi pesanti | 2 | 1 | 0 | 25.875 | 91.875 | 426.125 | 31.125 |
| Concessioni | 0 | 0 | 0 | 30 | 80.25 | 591 | 77.125 |
| Carta se possibile | 0 | 0 | 0 | 30 | 79.75 | 590.75 | 80.5 |

Picco e finale misurati ai checkpoint. Nessuna delle 56 termina town; le 10 occorrenze di picco town non equivalgono a 10 insediamenti mantenuti. Errore iniziale = niente ordini e importazioni al primo turno, poi prudente; 8/8 sopravvivono, prima carenza osservata al ciclo 2, checkpoint con stock positivo e senza nuova carenza al ciclo 3. Recupero locale non equivale a sopravvivenza garantita. Una sola carta concessa nella strategia dedicata. Importazioni disattivate ottengono +156.875 punti medi rispetto a prudente (a parità di seed); non prova una strategia dominante globale, né un bug contabile.

## Risultati e interventi
- Bloccante gameplay: 30 turni non sono 30 decisioni. Prudente richiede 90.375 riprese medie oltre ai turni, di cui 58.5 carestie (numero medio di interruzioni food-shortage). Occorre rendere le politiche di risposta persistenti e modificabili, conservando ogni perdita nel ledger e interrompendo per peggioramenti significativi o nuovi dilemmi, non per ogni ricorrenza. Prima progettare e testare, senza sopprimere conseguenze o scelte essenziali.
- Bloccante gameplay: città finale non osservata. Audit di soglie, manutenzione, capacità agraria, oscillazioni lavoro/scorte e regressione urbana. Distinguere città raggiunta da mantenuta; introdurre gate di raggiungibilità finale con strategie motivate e seed multipli prima di calibrare. Non fissare arbitrariamente la crescita.
- Da migliorare: punteggio premia no-imports nonostante più carenze (63.125 cicli contro 58.5). Esaminare costo-opportunità delle importazioni e metrica di sicurezza alimentare; non introdurre bonus diretto all'autorità né fare del consenso un obbligo morale. Concessioni migliorano consenso (77.125 vs 48.5) ma score quasi invariato. Mostrare indicatori politici come evidenze formative separate; qualsiasi formula nuova richiede versionamento protocollo.
- UX: anteprima calcola il prossimo raccolto, non tutto il turno pluriennale. Ora durata/scope e avvisi per deficit in scenario normale o siccità restano fuori dai dettagli collassabili, anche IT/AR; nessuna previsione garantita o rivelazione del seed. Test browser aggiornato, revisione madrelingua pendente.
- Verificati: 56 simulazioni, stessi kernel e punteggio, nessun cambio parametri. Test di non regressione runner e validità metriche aggiunti; CI Node/Chromium da verificare.
- Limiti: durata umana, comportamento senza suggerimenti e comprensione storica non osservati. Le simulazioni non sono una verifica sommativa. Nessuna migrazione o deploy.

## Riuso
Estensione retrocompatibile `run(seed,strategy,{plan,respond,observe,details})` in scripts/simulate-campaign.cjs: politica e osservatore iniettati, report decisioni/riprese, streak e cause. Il runner resta Feudo-specifico ma il pattern riusabile senza replicare il motore. scripts/audit-gameplay.cjs usa il runner e le previsioni reali, confronta seed identici, espone report. tests/gameplay-audit.test.cjs verifica parità della baseline e coerenza. Per altri pack adattare strategie e metriche, non copiare soglie.

## Prossimo gate F02-14b — ritmo e stabilità urbana
Prima di F02-15, prototipare risposta di crisi persistente (budget esplicito, conferma, possibilità di revisione, escalation), audit degli stock e della forza lavoro, permanenza urbana e scoring. Estendere i componenti esistenti, preservare v7 e aula v8, usare nuova versione del pack/replay se la semantica cambia, non migrare salvataggi silenziosamente. Ripetere confronto su seed 0–7 e ampliare campione; verificare riduzione delle decisioni ripetitive senza rimuovere rischio, città finale raggiungibile ma non garantita, spiegazioni IT/AR. Pilot umano prima di release. Nessun deploy.
