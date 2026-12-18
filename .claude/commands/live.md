---
description: dev nach main bringen (nur wenn Jannik „bring live“ gesagt hat)
---
Nur ausführen, wenn Jannik in dieser Sitzung ausdrücklich „bring live“ gesagt hat. Sonst nachfragen.
1. `git checkout dev && git pull`
2. `git checkout main && git pull && git merge --no-ff dev -m "Live: <kurz was>"`
3. `git push origin main`, danach `git checkout dev`.
4. Backup benennen: `git tag -a live-JJJJ-MM-TT-kurzname main -m "Backup: Live <Datum> – <was>"` und `git push origin <tagname>`. Gibt es den Namen schon, anderen Kurznamen wählen. Wer das Second Brain hat (Jannik): Zeile oben in `wiki/app/versionen-backups.md` ergänzen.
5. Melden: „live: <was>, Backup: <tagname>“. Nie `--force`, Tags nie löschen oder verschieben.
