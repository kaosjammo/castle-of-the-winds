#!/usr/bin/env bash
# Build an offline APK with its own identity, independent of Play App Signing.
set -eu
cd "$(dirname "$0")"
: "${ANDROID_HOME:?Set ANDROID_HOME}" "${JAVA_HOME:?Set JAVA_HOME}"
keydir=${BEACON_DIRECT_KEYS:-"$HOME/.local/share/last-beacon/signing/direct"}
tools="$ANDROID_HOME/build-tools/36.0.0"
export PATH="$JAVA_HOME/bin:$PATH"
if [[ ${1:-} == --initialise ]]; then
  (
    umask 077
    mkdir -p "$(dirname "$keydir")"
    mkdir "$keydir" || { echo 'Refusing to replace an existing key directory.' >&2; exit 1; }
    openssl rand -hex 32 > "$keydir/pass"
    keytool -genkeypair -alias beacon-direct -keyalg RSA -keysize 3072 \
      -dname 'CN=The Last Beacon Direct' -validity 10000 -storetype PKCS12 \
      -keystore "$keydir/beacon.p12" -storepass:file "$keydir/pass"
  )
fi
test -r "$keydir/pass" && test -r "$keydir/beacon.p12" || {
  echo 'Restore the direct signing directory before building an update.' >&2; exit 1;
}
npm run sync
(cd android && ./gradlew -PbeaconDirect=true :app:assembleRelease)
apk=dist/LastBeacon-direct.apk
mkdir -p dist
"$tools/apksigner" sign --ks "$keydir/beacon.p12" --ks-pass "file:$keydir/pass" \
  --out "$apk" android/app/build/outputs/apk/release/app-release-unsigned.apk
"$tools/apksigner" verify --verbose "$apk"
"$tools/aapt" dump badging "$apk" | grep "^package: name='games.kaosjammo.lastbeacon.direct'"
python3 verify.py "$apk"
