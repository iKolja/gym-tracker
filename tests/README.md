# Prüfungen

Laufen in einem nachgestellten iPhone (Playwright). Echte Handy-Eigenheiten
(Tastatur, Datumsauswahl, Wischen) decken sie nicht ab.

    npm install --no-save playwright && npx playwright install chromium
    sh tests/alle.sh

Ein Fehler zeigt sich als Zeile mit `FAIL`, als nicht leere Fehlerliste oder als Abbruch.
Bildschirmfotos landen in `tests/out/`.
