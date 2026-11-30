# Distribuzione controllata

Il sito è statico, non richiede un backend e conserva i progressi sul dispositivo. Non rendere pubblica la repository privata e non pubblicare la root: `reference/`, `.agents/`, test e documenti interni non devono essere distribuiti.

1. `node scripts/build-site.cjs` crea `dist/` con un elenco chiuso di 15 file runtime e `.nojekyll`.
2. `python3 -m http.server 8000 --directory dist` serve la distribuzione.
3. Solo dopo esito positivo della pipeline e revisione docente/linguistica, caricare esclusivamente il contenuto di `dist/` sull'hosting statico scelto. La CI conserva un artefatto privato scaricabile per i run riusciti; non pubblica automaticamente.

In classe: nessun account richiesto, nessuna sincronizzazione tra dispositivi, nessun invio al docente. I progressi possono perdersi cancellando i dati del browser o usando modalità privata. Il quiz è formativo, non una verifica certificata. La traduzione araba è un supporto parziale.

Per ora non sono stati modificati visibilità, impostazioni Pages o hosting della repository.
