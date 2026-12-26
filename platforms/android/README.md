# The Last Beacon for Android

The Android app packages the shared [game](../../play/) inside Capacitor.
It loads the bundled files on first launch, works offline and stores progress
in the WebView profile. Updating the installed app with the same package
name and signing key should preserve that profile. Export a backup before
uninstalling, switching signing keys or clearing app storage.

## Build and check

Use Node 22 or later, JDK 21, Python 3, Android SDK Platform 36 and Build
Tools 36.0.0. Set `JAVA_HOME` and `ANDROID_HOME` to those installations.
Run the following from this directory on Linux or macOS.

```sh
npm ci
npm test
npm run package
```

The package command copies the latest web files, builds both variants,
runs Android lint and compares every game file against both archives.
Rebuild after any change to the web game. Gradle and npm need internet
access to populate their dependency caches. The Android wrapper targets
API 36 and allows API 24 or later with a current WebView.

- [Debug APK](android/app/build/outputs/apk/debug/app-debug.apk) uses the
  local Android debug certificate and is for development testing.
- [Release bundle](android/app/build/outputs/bundle/release/app-release.aab)
  is unsigned. Use the publisher’s upload key in Android Studio or a
  protected signing job before upload. Never commit credentials or keys.
- [Lint report](android/app/build/reports/lint-results-debug.html) gives
  diagnostics for the debug variant.

For Android Studio, run `npm ci` and `npm run sync`, then open the
[Gradle project](android/). The Capacitor-generated plugin project and web
assets are deliberately ignored by Git. Use `npm run debug` or
`npm run bundle` to rebuild just one package.

## Playing on a phone or tablet

Rotate between portrait and landscape without leaving the expedition.
Use touch or an Android-compatible controller recognised by WebView.
Android Back closes the active dialogue first, then a drawer, then moves
the game into the background. Pausing cancels queued walking and saves
the expedition. Under Guide, turn on **Battery saver** to disable animated
weather, movement, transitions and combat effects.

Use **Saves → Download backup** and choose a destination in the system
file picker. Use **Import a backup** to load a JSON file from another
device. Restore codes also work between the browser, Android and desktop
editions. Keep backups somewhere safe. They include journal notes and
the retry checkpoint.

## Optional Google Play Games services

The default build omits the Play Games SDK. To build with it, configure
[platform authentication](https://developer.android.com/games/pgs/android/android-signin)
for `games.kaosjammo.lastbeacon` with the correct signing certificate.
Create five standard achievements in Play Console. Set the following
Gradle properties in an isolated build environment.

| Property | Value |
| --- | --- |
| `beaconGamesId` | Numeric Play Games project ID |
| `beacon_FIRST_KILL` | Achievement ID for defeating a monster |
| `beacon_HIGH_TOR` | Achievement ID for reaching the second chapter |
| `beacon_STORMGATE` | Achievement ID for reaching the third chapter |
| `beacon_LIGHT_THE_BEACON` | Achievement ID for victory |
| `beacon_DAILY_VICTORY` | Achievement ID for winning today’s UTC challenge |

Use Gradle’s `ORG_GRADLE_PROJECT_` prefix if supplying these through the
environment. Rebuild and verify against an authorised test account. The
SDK attempts automatic authentication on launch. Players can open
**Guide → Google Play achievements** to sign in and view their progress.
An unavailable service leaves the offline game playable. Check the
[release checklist](../../docs/release/README.md) before distribution.

The archives include the project and Capacitor MIT notices and the
Apache 2.0 licence for AndroidX and Apache Cordova under `assets/licences`.

## Separate direct download

The offline direct channel has its own package ID
`games.kaosjammo.lastbeacon.direct`. Use **Saves** to transfer between
the browser, direct download and Google Play profiles. The signed APK is
in `dist/LastBeacon-direct.apk`. It contains no Play Games SDK.

After installing dependencies, run `./direct.sh` for each update with
the original signing directory available. Increment the version code for
new published builds. Use `./direct.sh --initialise` only for a new
distribution that has never shipped. This creates a local, owner-only
directory at `~/.local/share/last-beacon/signing/direct` or the path
specified by `BEACON_DIRECT_KEYS`. Keep the certificate and its passphrase
private and back up both securely. Loss prevents compatible updates.
Never include the signing directory in a download or repository.
