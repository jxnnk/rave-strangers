# Für später: Rechtliches & Organisatorisches

Bewusst zurückgestellt (Stand 14.11.2026). Vor dem öffentlichen Launch angehen.

- Impressum (Name + ladungsfähige Adresse, ggf. Impressum-Service)
- Datenschutzerklärung (DSGVO), Nutzungsbedingungen / AGB
- Konto löschen in der App, Melden & Blockieren (App-Store-Pflicht)
- Gewerbeanmeldung / UG, sobald Geld fließt; Beratung Steuerberater oder IHK
- Apple Developer: Einzelperson vs. Organisation (D-U-N-S), ab 18
- Google Play: privat (Testphase mit ~12 Testern / 14 Tage) vs. Organisation
- Quellen & Nutzungsbedingungen der Event-Verzeichnisse (z.B. technoairlines) prüfen
- Banner/Flyer: Rechte klären, Upload durch Veranstalter
- Supabase Pro (Backups) vor echten Nutzern
- Eigener Mail-Dienst (Brevo/Resend) gegen Mail-Limit

## Stand 29.11.2026 (Übergabe an Claude Code)
- DB: 030 (Felix, Sicherheit) und 031 (Login-Pflicht für RPCs, Spam-Bremsen, Link-Prüfung) sind eingespielt. 029 (Promoter) seit 30.11. auch, ohne den guard_event_update-Teil (die Version aus 030 bleibt).
- Web-App hat jetzt eine Content-Security-Policy (`app/index.html`).
- 032 (Datenschutz ohne Login, Variante B, live seit 30.11.): Profile nur verifizierte Artists, Bewertungen ohne Autor, Follows nur mit Login. Web + Flutter sind angepasst. **Reihenfolge:** Die Live-Web-App (`main`) fragt ohne Login Bewertungen noch mit Autor ab, also 032 und „bring live“ zusammen machen, sonst fehlen ausgeloggt die Bewertungstexte.
- Konto löschen entfernt jetzt vorher das Profilbild (`avatars/<uid>/avatar.jpg`), Web + Flutter.
- Android-Release: `tool/prepare_android.sh` setzt jetzt das INTERNET-Recht (stand vorher nur im Debug-Manifest).
- Kleinkram (niedrig): alte Funktion `check_in(bigint)` existiert noch, ist aber für niemanden ausführbar (kann bleiben, kein DROP). `track_ref` ist ohne Login aufrufbar (max. 5000/Ref/Tag), Ref-Statistiken sind also fälschbar.
- Jannik im Supabase-Dashboard: Auth → „Leaked password protection“ einschalten (braucht ggf. Pro-Plan), 2FA fürs Konto.
- Wartet auf „bring live“: Mail-Link-Fix, Rechtstexte, Schreibweise RAVE STRNGRS, Sicherheits-Fixes 030/031.
- Offen: Impressum als GbR (Name + Okay von Felix), PostHog (`phc_`-Key), Logo-Richtung wählen, Event-Update-Aufgabe neu aufsetzen (nur offizielle Club-Seiten), WDM CODEX + 15 unklare Venues entscheiden.

## Heute Abend (25.11.): Nutzungsanalyse mit PostHog
- Jannik: Konto auf eu.posthog.com (EU!), Projekt „Rave Strngrs“, Project API Key (`phc_…`) schicken.
- Claude: Einwilligungs-Dialog beim ersten Start (Ja/Nein gleich groß), PostHog erst nach „Ja“, in Flutter + Web.
- Messen: Funnel Event → Ticket-Klick, Crew-Posts/Gruppen/Nachrichten, Wiederkehr, Herkunft (Städte, Einladungslinks).
- Sitzungsaufnahmen nur mit Maskierung (Chats/Eingaben immer geschwärzt).
- Datenschutzerklärung: Abschnitt PostHog (Frankfurt, keine US-Übertragung) – Text vorbereiten.
- Vorlage: Branch `posthog/wizard-01a214927984` (vom PostHog-Assistenten, Commit `ce157b5`). **Nicht direkt mergen:** trackt ohne Einwilligung und wirft im Debug-Modus einen Fehler, wenn der Key fehlt. Brauchbare Teile (`posthog.dart`, Event-Aufrufe in `data.dart`/`social.dart`/`welcome.dart`) beim Bauen nach `dev` übernehmen.

## Promoter-Abo (Kontostufen, DB 029)
Stand 26.11.: Raver (kostenlos) und Promoter (Abo) sind gebaut (Web + Flutter). Nur Promoter und Admins tragen Events ein; das erste Event eines Promoters wird geprüft, danach geht es sofort online.
- 029 ist live (30.11.2026).
- Freischalten bis zur Online-Zahlung: Admin-Bereich → Promoter-Anfragen → „1 Monat“ / „12 Monate“, nach bezahlter Rechnung. Verlängern/Beenden unter „Aktive Promoter“.
- Offen: Preis festlegen; Online-Zahlung (Stripe auf der Website, Freischaltung per Webhook in einer Edge Function). Vorher Gewerbe, AGB mit Abo-Bedingungen, Kündigungsbutton (§ 312k BGB) für Verbraucher.
- iOS/Android: In der App keinen Preis und keinen Kauf-Link zeigen, solange nicht über Apple/Google abgerechnet wird (App Store 3.1.1 / 3.1.3, Google Play Payments). Die App zeigt deshalb nur „Anfrage stellen“.
- Später: Erinnerung kurz vor Abo-Ende, Promoter-Badge an Events.

## Genre-Filter: Mehrfachauswahl, Ober-/Untergenres, Rückfall (Notiz 27.11.)
**Von Felix (Idee):**
- Mehrere Genres gleichzeitig wählbar, nicht nur eins.
- Zwei Ebenen: Obergenre (z. B. Groove) mit Untergenres (z. B. Schranz).
- Gibt es für ein gewähltes Untergenre im gewählten Umkreis keine Events: Umkreis vergrößern **und** klar anzeigen „Kein Schranz in der Nähe, aber Groove-Events“ (Rückfall aufs Obergenre).

**Stand im Repo:** Filter ist Einzelauswahl über eine flache Liste mit 8 Genres, doppelt hart codiert (`flutter_app/lib/data.dart` `genres`, `app/app.js` `GENRES`). Events speichern `genres text[]`. Einen Umkreis-Filter gibt es noch nicht, gefiltert wird nach Stadt.

**Vorschlag Claude (offen, zu entscheiden):**
- Genre-Baum an einer Stelle pflegen (Tabelle `genres` mit `parent_id` oder eine gemeinsame JSON-Datei), statt zweier Listen.
- Mehrfachauswahl = ODER (Event passt, wenn es eins der Genres hat). Obergenre wählen schließt seine Untergenres ein.
- Rückfall nur anzeigen, nie still austauschen: Treffer fürs Untergenre zuerst, darunter eigener Abschnitt „Ähnlich: Groove“.
- Umkreis-Erweiterung in festen Stufen (z. B. 25 → 50 → 100 km) mit sichtbarem Hinweis; braucht Venue-Koordinaten und Standort nur im Vordergrund (Regel 7).
- Offene Frage: Wer ordnet Events Untergenres zu? Promoter beim Eintragen, sonst bleibt der Rückfall der Normalfall. Genre-Liste mit echten Kategorien aus der Szene abstimmen, keine erfundenen.
- Nicht Beta-blockierend → nach der Beta.

## Geschmacks-Swipe für Artists/Genres + Gemeinsamkeiten in der Crew (Notiz 27.11.)
**Von Felix (Idee):**
- Artists (und Genres) wie bei Tinder wischen: rechts = feier ich, links = nicht meins.
- Daraus gezielter Events vorschlagen, auf denen die gemochten Artists spielen.
- Crew: Beim Hinzufügen eines Freundes und auf dessen Profil Gemeinsamkeiten zeigen („Ihr feiert beide X“), gemeinsame Artists und Events, auf denen man schon war.

**Was es im Repo schon gibt (Basis):** `follows` (Profil folgt Artist-Profil), `event_lineup.artist_id` (Artist ↔ Event), `attendance` mit `visible` (privat hingehen möglich), `checkins` (027), Profilseite `person.dart`.

**Vorschlag Claude (offen, zu entscheiden):**
- Rechts-Wisch = bestehendes `follows` nutzen, statt neue Struktur; Links-Wisch nur als „nicht mehr zeigen“ speichern, nie anderen anzeigen.
- Swipe-Stapel nur aus Artists, die echt in Events im Repo vorkommen (keine erfundenen Profile).
- Event-Vorschläge: zuerst simpel „Events mit Artists, denen du folgst“, ohne Algorithmus-Blackbox.
- Gemeinsamkeiten nur aus Daten, die beide sichtbar haben: `attendance.visible`, Check-ins nur mit Opt-in. Eigene Einstellung „Meinen Musikgeschmack/meine Events in der Crew zeigen“ (DSGVO: Zweck klar, standardmäßig nur Crew).
- Nicht Beta-blockierend → nach der Beta. Gute Kandidat-Funktion für Bindung nach dem Start, weil sie den USP „Finde deine Crew“ direkt stützt.

## Chat: Sticker + GIFs (Stand 07.12.2026, Web)
- Web-Chat hat jetzt Glas-Overlay (Kopf + Eingabe), 12 eigene Rave-Sticker (DE/EN), große Emojis ohne Blase, Sticker-/GIF-Fach über der Eingabe. Gespeichert wird nur ein Kürzel im Text: `[[sticker:<key>]]`, `[[gif:<GIPHY-ID>]]` – keine DB-Änderung nötig.
- **GIFs sind aus, bis Jannik einen GIPHY-API-Key einträgt:** `GIPHY_KEY` oben im Chat-Teil von `app/app.js` (Key von developers.giphy.com, öffentlicher Client-Key). CSP erlaubt `api.giphy.com` schon.
- Datenschutz: GIFs laden erst nach Antippen bzw. nach dem ersten Öffnen des GIF-Fachs (Merker `rs-gif-ok` im Browser). Vor dem Einschalten Abschnitt „GIPHY (USA)“ in die Datenschutzerklärung.
- Flutter zeigt Sticker/GIFs inzwischen auch (Commit 1667418).

## Messenger wie Instagram-DMs (Stand 08.12.2026, Web + App, DB 036)
- **Migration `036_messenger.sql` einspielen** (braucht 033 + 034). Ohne 036 läuft alles im alten Modus weiter (nur Text, Sticker, Events, Reaktionen).
- Neu: Postfach mit Suche (Chats, Leute, Nachrichten), Crew-Reihe, Filter, Anfragen-Ordner (Leute, denen du nicht folgst), Archiv, Anpinnen, Stumm, Chat löschen (nur für dich), Antworten mit Zitat (Wischen), Bearbeiten (15 Min.), Zurückziehen, Weiterleiten, Kopieren, Fotos (privater Bucket `chat-media`, Links 1 h gültig), Sprachnachrichten (Aufnahme nur Web, max. 2 Min.), Tippt-gerade, Online/zuletzt aktiv (abschaltbar), Lesebestätigungen (abschaltbar), Links klickbar, Datums-Trenner, Event als Karte teilen.
- Fotos werden vor dem Hochladen ohne Standort-/Kameradaten gespeichert (Web: neu als JPEG gezeichnet, App: EXIF entfernt bzw. neu gezeichnet).
- **Offen:** Push aufs Handy braucht Firebase (FCM) + APNs. Bis dahin: Browser-Benachrichtigung im Web (nur solange ein Tab offen ist) und Zähler/Realtime in der App.
- **Offen:** Sprachnachrichten in der App nur abspielen (öffnet den Player). Aufnehmen bräuchte Mikrofon-Rechte in `prepare_ios.sh`/`prepare_android.sh` und ein Audio-Paket.
- **Offen:** Datenschutzerklärung ergänzen: Fotos/Sprachnachrichten im Chat (Speicherort Supabase, Löschen beim Zurückziehen), Aktivitätsstatus, Lesebestätigungen.
- Gruppe erstellen/umbenennen/Leute hinzufügen gibt es weiter nur im Web.

## Sicherheits-Check (Stand 08.12.2026)
Geprüft: alle RLS-Policies, Rechte pro Spalte, SECURITY-DEFINER-Funktionen, Storage, Web (XSS, Links, CSP), App (Links).
Behoben: DB 037 (Profil-Längen, Wiederverkaufs-Link braucht neue Prüfung, Bewertung nicht verschiebbar, Ref-Zähler-Deckel),
036 (Online-Status nicht über offene Event-Chats), Web (Club-Name im Ticket-Tausch-Knopf escaped, CSP ohne `'unsafe-inline'`
für Skripte, Deep-Links beim Kaltstart), App (nur http/https-Links öffnen).
Offen:
- **Jannik:** im Supabase-Dashboard „Leaked password protection“ einschalten (Authentication → Passwords). Nur ein Haken.
- `conversation_members`: Mitglieder eines Chats können die Zeilen der anderen lesen (last_read_at, muted_until, archived_at,
  pinned_at). Damit lässt sich „Gesehen aus“ umgehen und man sieht, ob jemand den Chat stumm/archiviert hat. Fix braucht
  Rechte pro Spalte + Umbau der Abfragen in Web und App (eigene Werte über my_inbox); alte App-Versionen fragen last_read_at
  direkt ab und würden sonst brechen. Erst machen, wenn alle auf der 036-App sind.
- Fehlermeldungen in der App (debugPrint) landen auch im Release-Log; später durch eine stille Log-Funktion ersetzen.

## Anmelden mit Google / Apple (vorbereitet 17.12.2026)
Knöpfe stehen in Web und App. Was noch fehlt, wenn es final ist:
- **Jannik, Google:** Google Cloud → OAuth-Client (Webanwendung), Weiterleitungs-URI `https://wnmxloykrnbrpvzxhnsb.supabase.co/auth/v1/callback`. Client-ID + Secret nur in Supabase → Authentication → Providers → Google eintragen. Kostenlos.
- **Apple:** braucht das Apple-Entwicklerkonto. Dann Services-ID + Schlüssel in Supabase → Providers → Apple.
- **Supabase → URL Configuration → Redirect URLs:** `https://jxnnk.github.io/rave-strangers/`, `…/dev/` und `ravestrangers://login-callback` (App).
- **Migration 038** einspielen (Name aus Google/Apple statt „Raver“).
- **Web** schaltet sich selbst frei (liest `/auth/v1/settings`). **App:** in `flutter_app/lib/screens/welcome.dart` `oauthReady = true` setzen. Deep Link setzen `tool/prepare_android.sh` und `tool/prepare_ios.sh` (Fero: einmal neu laufen lassen).
- App Store 4.8: Wenn Google in der iOS-App an ist, muss Apple auch an sein.
- Neue Konten über Google/Apple werden beim ersten Login nach ihrem Nutzernamen gefragt (Web; App folgt).
