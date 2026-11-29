---
description: Flutter-App prüfen und Debug-APK bauen, Fehler beheben
---
Im Ordner `flutter_app`:
1. `flutter pub get`
2. `flutter analyze` – Fehler zuerst beheben (Agent `flutter-dev` nutzen).
3. `flutter build apk --debug`
4. Kurz melden: gebaut ja/nein, behobene Fehler, übrige Warnungen.
