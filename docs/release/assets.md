# Asset and licence register

Run `sha256sum -c docs/release/media.sha256` from the repository root.
The [manifest](media.sha256) identifies the reviewed source files.
A matching hash establishes file identity. Permission to distribute each
asset needs separate evidence.

## Game content

The [project credits](../../README.md#licence-and-credits) attribute the PNG
art to OpenAI image generation and the audio to Sound. Confirm provenance
against the original generation records and applicable terms for the
publisher’s account before releasing. Include player-facing AI-assisted
writing in the [Steam disclosure](store-copy.md).

| Use | Files in `play/` | Evidence to retain |
| --- | --- | --- |
| Scenery and story | `acts.png`, `coast.png`, `dawn.png`, `household.png`, `north.png`, `south.png`, `stone.png`, `towns.png` | Generation records and any reference-image permissions |
| Characters, monsters and items | `atlas.png`, `beasts.png`, `items.png`, `people.png`, `portraits.png` | Generation records and a check for recognisable third-party imagery |
| Dungeon ambience | `vault.mp3` · 18 seconds | Source recording and export history |
| Combat effect | `parry.mp3` · 1.42 seconds | Trimmed from an original metallic strike made with Sound. Retain the source and edit record. |
| Music | `abyss.mp3`, `harbour.mp3`, `lens.mp3`, `promise.mp3` · 60 seconds each | Generation and export history for each track |
| Identity | `icon.svg`, inline game emblem, native launcher artwork | Confirm authorship. The separate `assets/icon.svg` carries an older title. |
| Game code and writing | JavaScript, CSS, HTML, narrative text and data | Retain the project [MIT licence](../../LICENSE) and check contributor and third-party rights. |

The shared game references system fonts. Check any added font files,
trailers, screenshots and promotional art individually. Keep creation
receipts privately with the release record. A generated asset, a public
repository or free pricing alone cannot demonstrate clearance.

## Runtime components

- **Desktop.** Keep the Electron licence and Chromium third-party notices
  from the packaged runtime. Check every shipped native library and the
  [desktop lockfile](../../platforms/desktop/package-lock.json).
- **Steam.** The `steam-bridge` wrapper carries an MIT notice. Treat Valve’s
  bundled redistributables separately and check the partner agreement and
  [Steamworks SDK guidance](https://partner.steamgames.com/doc/sdk).
  Inspect standalone archives for accidentally included Steam binaries.
- **Android.** Include the Capacitor MIT notice and inspect the Gradle
  release dependency graph and bundled notices, including AndroidX,
  Cordova and any Play Games components. The
  [npm lockfile](../../platforms/android/package-lock.json) covers the
  JavaScript dependencies. Check the release AAB as well.

## Artwork to supply to the stores

Build twelve original artwork candidates from the [store art sources](../../scripts/store-art/README.md)
with `node scripts/store-art/build.mjs`. The lighthouse, ships and lettering
are AI-assisted vector drawings. The working title needs confirmation.

Use [Steam’s current templates](https://partner.steamgames.com/doc/store/assets)
and check for changed dimensions before export. Use only artwork and a
legible game logo on the standard capsules. Keep the hero clear of text.

| Steam surface | Dimensions in pixels |
| --- | --- |
| Store and library headers | 920 × 430 |
| Small, main and vertical capsules | 462 × 174, 1232 × 706 and 748 × 896 |
| Library capsule and hero | 600 × 900 and 3840 × 1240 PNG |
| Library logo | Transparent PNG, 1280 wide or 720 high |
| Shortcut and app icons | 256 × 256 ICO or PNG and 184 × 184 JPG |
| Screenshots | Actual 16:9 gameplay, at least 1920 × 1080 |

For [Google Play](https://support.google.com/googleplay/android-developer/answer/9866151)
prepare a 512 × 512 app icon and a 1024 × 500 feature graphic. Capture at
least three real phone gameplay screens in a consistent orientation at
1080 × 1920 or 1920 × 1080. Check any extra device categories offered.
Use JPEG or 24-bit PNG without alpha for the feature graphic and screenshots.

**Capture list.** Use a fresh fictional character. Show a corridor fight
with a readable threat, a monster encounter near oil, a town investigation,
gear selection, a journal page and the map editor. Avoid story spoilers,
personal notes, live account names and restore codes. Capture separately
on each supported form factor.
