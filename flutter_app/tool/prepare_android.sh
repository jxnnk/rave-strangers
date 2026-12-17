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
# (Sprachnachrichten im Chat).
M=android/app/src/main/AndroidManifest.xml
for p in INTERNET ACCESS_COARSE_LOCATION RECORD_AUDIO; do
  grep -q "android.permission.$p" "$M" || sed -i.bak "s#<application#<uses-permission android:name=\"android.permission.$p\"/><application#" "$M"
done
rm -f "$M.bak"
grep -q 'android.permission.INTERNET' "$M" && echo "INTERNET-Recht gesetzt."
# Anmelden mit Google/Apple: Rücksprung in die App über ravestrangers://login-callback
grep -q 'android:scheme="ravestrangers"' "$M" || sed -i.bak 's#</activity>#<intent-filter><action android:name="android.intent.action.VIEW"/><category android:name="android.intent.category.DEFAULT"/><category android:name="android.intent.category.BROWSABLE"/><data android:scheme="ravestrangers" android:host="login-callback"/></intent-filter></activity>#' "$M"
rm -f "$M.bak"
grep -q 'android:scheme="ravestrangers"' "$M" && echo "Login-Deep-Link gesetzt."
