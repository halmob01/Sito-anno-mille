# F02-11 — Bilanciamento e valutazione formativa

## Evidenza osservata

Run 46835420831, report strategie (commit 27a34e1d5abe3de5585da58b1ac4454dec269f33), 32 seed per strategia, 128 campagne. Stadio massimo osservato ai confini delle decisioni, non necessariamente mantenuto alla fine.

| Strategia | Collassi | Feudo | Villaggio | Borgo | Cittadina | Punteggio medio |
|---|---:|---:|---:|---:|---:|---:|
| naive | 32 | 32 | 0 | 0 | 0 | 0 |
| aggressive | 1 | 0 | 8 | 17 | 7 | 607.16 |
| prudent | 0 | 0 | 12 | 13 | 7 | 612.19 |
| mixed | 1 | 0 | 15 | 11 | 6 | 586.34 |

Il primo harness manteneva due strategie interamente agricole: zero cittadine. Correggere le policy dello harness, non i coefficienti del kernel. Nessun parametro economico cambiato. Test aggiunto: ciascuna strategia competente raggiunge almeno una cittadina, almeno una campagna non la raggiunge, rischio di collasso presente e inferiore tra strategie competenti. Non garantisce rappresentatività statistica o qualità del gameplay umano. Seed e strategie deterministiche consentono riproduzione.

## Riuso e versionamento

- core/scoring.js: weighted(metrics) e ratio(value,target), aggregazione limitata per metrica, input numerici finiti, target positivi e pesi non negativi come precondizioni.
- packs/feudo/score.js: profile(state) restituisce score, metrics, politics, settlement; 250 popolazione, 300 sicurezza alimentare, 150 riserve, 200 edifici attivi, 100 specializzazione. Collasso=0; né cassa né autorità sono premiate direttamente. Pesi sperimentali, non voto.
- scripts/simulate-campaign.cjs: run(seed,strategy), command(state,strategy); usa motore e azioni reali, nessun simulatore alternativo. Pattern test allievo finto Laika adattato a policy deterministiche e report JSON. Peak a confini di decisione.
- Protocollo aula v8 per distinguere il nuovo punteggio da v7, storage identità/aula separato. Motore e replay restano v7, anche preview pratica v7. Nessuna migrazione automatica; sessioni vecchie non confluiscono nella nuova classifica.
- Confronto a pari checkpoint; score client-reported, non certificato. Rilascio subordinato a prova docente, feedback studenti, sicurezza/retention backend, test reale e revisione UI. Nessun deploy o SQL live.

## Gate

Risultati strategici osservati, ultimi test e isolamento versione da verificare in CI. Non dichiarare conclusa F02-11 prima del verde sul nuovo head. F02-12 deve includere collaudo umano e verifica reale autorizzata.
