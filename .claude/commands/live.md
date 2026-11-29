---
description: dev nach main bringen (nur wenn Jannik „bring live“ gesagt hat)
---
Nur ausführen, wenn Jannik in dieser Sitzung ausdrücklich „bring live“ gesagt hat. Sonst nachfragen.
1. `git checkout dev && git pull`
2. `git checkout main && git pull && git merge --no-ff dev -m "Live: <kurz was>"`
3. `git push origin main`, danach `git checkout dev`.
4. Melden: „live: <was>“. Nie `--force`.
