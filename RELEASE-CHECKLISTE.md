# Release-Checkliste (Stand 01.12.2026)

Was für eine professionelle App noch fehlt. Aufgaben verteilen im Miro-Board „Rave Strngrs – Ideen“ → Bereich „Release-Checkliste“: https://miro.com/app/board/uXjVEIYJsac=/
Priorität: **A** = vor der Beta · **B** = vor dem Store-Release · **C** = danach. Erledigtes abhaken und kurz im Chat sagen.

## iOS-Stand (geprüft 01.12.2026)
- Auf GitHub gibt es **keine Commits von Fero**. Sein iOS-Stand liegt nur lokal auf seinem Mac → bitte auf `dev` pushen (siehe GIT-ANLEITUNG.md).
- GitHub-Check „iOS check“: am 29.11. **rot** (Integrationstest schlägt fehl), am 30.11. nach 46 min abgebrochen. Bis 27.11. grün.
- Codemagic/TestFlight: Stand unbekannt.

## Jannik
- [ ] A Google-Play-Konto (25 $) + Identität bestätigen
- [ ] A 12 Tester für den geschlossenen Test über 14 Tage finden (Pflicht für neue private Konten)
- [ ] A Supabase: „Leaked password protection“ + 2FA
- [ ] A Karlsruhe-Events vollständig (nur offizielle Quellen)
- [ ] B AVV (Auftragsverarbeitung) mit Supabase abschließen
- [ ] B Play-Store-Eintrag + Formular „Datensicherheit“
- [ ] B Altersfreigabe 18+ (IARC)
- [ ] B Upload-Keystore sicher sichern (ohne ihn keine Updates)
- [ ] B Clubs für Partnerschaft anschreiben
- [ ] C Markenname „Rave Strngrs“ beim DPMA prüfen
- [ ] C DSGVO-Verarbeitungsverzeichnis

## Fero (iOS)
- [ ] A iOS-Stand auf `dev` pushen
- [ ] A Apple Developer Program (99 €/Jahr)
- [ ] A App Store Connect + TestFlight (siehe IOS_BETA.md)
- [ ] A Codemagic-Build grün
- [ ] B Datenschutz-Label: Check-in schickt Position einmal an den Server (nicht gespeichert) – IOS_BETA.md anpassen
- [ ] B Demo-Konto für die Apple-Prüfung
- [ ] B Universal Links (Event-Links öffnen die App)
- [ ] B Push auf iOS (APNs)
- [ ] C Apple-Login, falls Google-Login kommt

## Claude (in Claude Code)
- [ ] A iOS-Integrationstest reparieren
- [ ] A Absturz-Meldungen (z. B. Sentry oder Crashlytics)
- [x] A Android: Ziel-API 36 prüfen (Pflicht seit 31.08.2026) – geprüft 03.12.2026, siehe „Android Ziel-API“ unten. Jannik: einmal `flutter --version` + Kontrolle nach dem Build
- [ ] B Push-Nachrichten (Firebase)
- [ ] B PostHog mit Einwilligung
- [ ] B Leere- und Fehlerzustände überall – Web erledigt (03.12.), Flutter offen
- [ ] B Barrierefreiheit: Kontraste, Screenreader-Beschriftungen, große Schrift – Web: Fokus, Kontrast `--dim`, Beschriftungen erledigt (03.12.); große Schrift + Flutter offen
- [ ] B Android App Links
- [ ] B Hinweis auf neue App-Version – Web erledigt (Banner „Neue Version da“, 03.12.); Flutter/Store offen
- [ ] B Bewertungs-Abfrage im Store nach gutem Erlebnis
- [x] C DESIGN.md mit CLAUDE.md abgleichen (03.12.2026)
- [ ] C Mehr automatische Tests, Android-Check in GitHub

## Beide / noch verteilen
- [ ] A Wöchentlicher Abgleich (wer macht was, 15 min)
- [ ] A Gründervertrag + Impressum als GbR
- [ ] A Wer prüft Meldungen täglich?
- [ ] B Community-Regeln + Awareness-Kontakt
- [ ] B Onboarding mit 5 echten Ravern testen
- [ ] B Store-Screenshots und Texte freigeben
- [ ] B Kennzahlen festlegen (Wiederkehr nach 1/7 Tagen, aktive Nutzer)
- [ ] B Supabase Pro (Backups, kein Pausieren)
- [ ] C Gründungsberatung der Hochschule
- [ ] C Preis fürs Promoter-Abo

## Android Ziel-API (geprüft 03.12.2026)
- `tool/prepare_android.sh` setzt keine SDK-Version. Es kopiert nur Icon und Rechte.
- Das lokal erzeugte `android/app/build.gradle.kts` nimmt `targetSdk = flutter.targetSdkVersion`. Die Ziel-API kommt also aus der installierten Flutter-Version.
- Flutter hat den Standard mit Commit „Bumping Framework Default TargetSdk to 36“ (flutter/flutter#168577, Mitte 2025) auf 36 gehoben. Das steckt in neueren Stable-Versionen (ab etwa 3.35). Ältere Versionen ergeben 35, und das reicht für den Play Store nicht mehr.
- **Jannik:** vor dem Release-Build `flutter upgrade` und `flutter --version` (Stable, 3.35 oder neuer). Nach dem Build kontrollieren: `build/app/intermediates/merged_manifests/release/AndroidManifest.xml` muss `targetSdkVersion="36"` enthalten. Wenn nicht: in `build.gradle.kts` `targetSdk = 36` setzen und kurz kommentieren, warum.
- Auf diesem PC gibt es kein Flutter, deshalb ist das nicht per Build bestätigt.
