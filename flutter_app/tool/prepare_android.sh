#!/usr/bin/env bash
# Kopiert das App-Icon in das lokal erzeugte android/-Projekt (android/ liegt nicht im Repo).
# Aufruf aus flutter_app/ nach `flutter create --platforms=android .`:  bash tool/prepare_android.sh
set -euo pipefail
cd "$(dirname "$0")/.."
[ -d android/app/src/main/res ] || { echo "android/ fehlt: erst flutter create --platforms=android ."; exit 1; }
cp -R android_assets/res/. android/app/src/main/res/
# Manifest muss auf @mipmap/ic_launcher zeigen (Flutter-Standard)
grep -q '@mipmap/ic_launcher' android/app/src/main/AndroidManifest.xml && echo "App-Icon gesetzt."
# Release-Build braucht INTERNET (steht sonst nur in den debug/profile-Manifesten), groben Standort und das Mikrofon
# (Sprachnachrichten und Spracheingabe im Chat).
M=android/app/src/main/AndroidManifest.xml
for p in INTERNET ACCESS_COARSE_LOCATION RECORD_AUDIO; do
  grep -q "android.permission.$p" "$M" || sed -i.bak "s#<application#<uses-permission android:name=\"android.permission.$p\"/><application#" "$M"
done
# Spracheingabe: Android 11+ zeigt den Spracherkennungs-Dienst nur, wenn er im Manifest abgefragt wird.
grep -q 'android.speech.RecognitionService' "$M" || sed -i.bak 's#<application#<queries><intent><action android:name="android.speech.RecognitionService"/></intent></queries><application#' "$M"
rm -f "$M.bak"
grep -q 'android.permission.INTERNET' "$M" && echo "INTERNET-Recht gesetzt."
