# The Last Beacon · desktop

Extract the entire download and run `LastBeacon` on Linux or
`LastBeacon.exe` on Windows. Keep all the files together. The game runs
offline. Toggle full screen with F11, Alt+Enter or **Guide → Toggle full
screen**. The Guide also has a controller-accessible **Quit game** action.

On Steam Deck, use the standard Steam Input **Gamepad** template. The game
reads the resulting standard controller through the Gamepad API. Steam Deck
launches in full screen when Steam reports handheld mode. For a standalone
shortcut, add `--fullscreen` to the launch options if needed.

The local profile and each connected Steam account have separate saved
games. To move between profiles or platforms, export a backup from
**Saves**, then import it in the destination profile. A fresh hero on
startup can mean that a different profile is active. Check the Guide before
starting over. Steam must be running with the right game for account
features to appear.

## Build and test

Use Node.js 22.12+ and Python 3 on a Linux x64 build host. Run these commands
from `platforms/desktop`. The first build needs network access to download
dependencies and the pinned Electron binaries.

```sh
npm ci
npm test
npm run package
npm run smoke
npm run smoke -- --test-steam-ui
npm run archive
(cd dist/offline && sha256sum -c SHA256SUMS)
```

The outputs are `dist/offline/LastBeacon-linux-x64.tar.gz` and
`dist/offline/LastBeacon-windows-x64.zip`. The Windows executable is
unsigned. Publish the checksums with the archives. No Valve libraries are
included in these standalone downloads.

`npm start` runs the working tree. In a terminal inherited from Electron,
unset `ELECTRON_RUN_AS_NODE` before starting it. For a quick source check
run `npm run smoke -- --source`. The default smoke test starts the Linux
binary with a disposable profile and checks that it creates a game save.
A development-only harness opens the packaged application archive, checks
the sandbox, fetches local content, creates a hero, navigates the Guide and
Undertow, saves a game, creates a restore code, opens the map editor, takes
a dungeon turn and reloads. Add `--screenshots` to capture test views in
`dist/`. The Steam UI test uses an in-memory fixture. It cannot validate
Valve's services. Run the Windows binary on Windows and test on a physical
Deck before making compatibility claims.

## Steam partner build

Obtain this game's App ID and confirm redistribution rights under the
[Steamworks SDK terms](https://partner.steamgames.com/doc/sdk) before
preparing depots. Set `BEACON_STEAM_APP_ID` to the assigned decimal ID in
the build environment and run `npm run package`. Keep account credentials
and publisher keys out of the game. This step writes the separate
`dist/steam` folders, including the Steam Bridge native module and its
matching Valve libraries. Use a Windows x64 depot for `LastBeacon.exe`
and a Linux x64 depot for `LastBeacon`. Never publish these folders as the
standalone downloads. The launcher enables Steam features only when the
Steam client's App ID matches the packaged ID and initialisation succeeds.

Configure the following in the partner dashboard and test with entitled
accounts on a private release branch.

- Publish the five achievement API names `FIRST_KILL`, `HIGH_TOR`,
  `STORMGATE`, `LIGHT_THE_BEACON` and `DAILY_VICTORY`. Check the first kill,
  regional arrivals, campaign victory and a same-day UTC daily victory.
  Custom map trials are excluded.
- Enable Steam Cloud for one cross-platform `expedition.json` file up to
  2,000,000 bytes. **Saves → Save to cloud** replaces it after confirmation.
  **Load from cloud** uses the game’s backup checks and recovery save.
  Verify synchronisation between machines after Steam finishes syncing.
  Local named slots stay on the device.
- Allow daily client-created leaderboards named `Beacon-YYYY-MM-DD` in UTC.
  **Adventure → Challenges** lists the five fastest completions. Submitting
  is optional. The board keeps the lowest turn count. Treat it as a casual
  leaderboard because players can edit local saves.
- Enable Workshop uploads and subscriptions. **Share trial** sends just
  the validated map as `map.txt` after confirmation. New items are unlisted.
  Use Steam to manage links and visibility. Check that a second account can
  subscribe, finish downloading and load a trial via **Find subscriptions**.
  The game validates each map and ignores other files.
- Configure a [Steam Input gamepad layout](https://partner.steamgames.com/doc/features/steam_controller/legacy_mode).
  Exercise combat, text entry, menu focus, save restore, map editing and
  quit confirmation with only the controller.

Test disabled Steam Cloud, disconnected Steam, invalid Workshop maps,
daily rollover, and switching Steam accounts. Record actual results in
the [release checklist](../../docs/release/README.md).
