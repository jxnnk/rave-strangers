---
description: Fertige Teilaufgabe sicher nach dev pushen (nach GIT-ANLEITUNG.md)
argument-hint: [Commit-Nachricht]
---
Halte dich genau an GIT-ANLEITUNG.md:
1. Wenn `app/` geändert wurde: `rs-shell-vNN` in `app/sw.js` hochzählen.
2. `git add -A && git commit -m "$ARGUMENTS"` (ohne Nachricht: kurze, passende deutsche Nachricht selbst schreiben).
3. `git pull --rebase origin dev`. Bei Konflikten: beide Änderungen behalten, nie fremde Änderungen verwerfen, kurz erklären.
4. `git push origin dev`. Nie `--force`. Nie nach `main`.
5. Zum Schluss eine Zeile: „gepusht: <was>“.
