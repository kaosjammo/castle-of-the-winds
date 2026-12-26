# The Last Beacon · release checklist

The game is intended to cost players nothing. There are no paid unlocks
in the shared game. These are working materials for the publisher. Record
the results for each build before describing a platform as released.

- [English store copy and Steam survey drafts](store-copy.md)
- [Privacy policy distributed with the game](../../play/privacy.html)
- [Asset register and licence checks](assets.md)
- [Beta plan and test record](beta.md)

## Before spending money

1. Confirm the public title. An unrelated science-fiction gamebook already
   uses [The Last Beacon on Google Play](https://play.google.com/store/apps/details?id=com.oscarpeli.ultimofaro).
   Consider **The Last Beacon: Undertow** as a more distinctive title.
   Check names and rights in the intended territories before finalising the
   listing. A title match alone does not establish legal rights. Align the
   chosen name across the game, privacy policy, icons, listings and artwork.
2. Check the Android application ID and publisher details in Play Console
   before the first upload. Package names are permanent there. Set up a
   monitored public support address. Keep identity, tax, bank, tester and
   signing information out of this repository.
3. Check the [asset register](assets.md) against the actual distributions,
   including any additional media, runtime licences and SDK notices.
4. Save the candidate commit, package hashes, platform build IDs and the
   previous working version. Run the repository tests and [beta plan](beta.md).
   Preserve a recovery save before testing an upgrade.

## Steam

- [ ] The publisher completes [Steam Direct](https://partner.steamgames.com/steamdirect)
      agreements, identity, tax and payment details. The product fee is
      US$100. Plan for the fee to remain a cost for a game with no revenue.
      For the first few releases, Valve currently lists a 21-day wait from
      fee payment and at least two weeks with a public Coming Soon page.
      Use the date shown for this product in Steamworks.
- [ ] Select [free distribution](https://partner.steamgames.com/doc/store/freetoplay)
      when creating the product. Associate the assigned App ID with the
      Windows and Linux depots, executables and release branches.
- [ ] Complete the store, support and content fields, including pre-generated
      AI, mature content and any community-content functions. Supply actual
      gameplay screenshots and [required artwork](assets.md). Submit the
      store page for [Valve review](https://partner.steamgames.com/doc/store/review_process)
      before submitting the build, then publish Coming Soon when approved.
- [ ] Configure the release features against the actual partner account.
      Verify achievements, leaderboards, Workshop permissions, Cloud quota,
      controller layout and save isolation on a private branch. Only advertise
      features tested end to end. Valve determines the [Steam Deck compatibility rating](https://partner.steamgames.com/doc/steamhardware/compat).
- [ ] Confirm the release branch installs on clean machines. Submit the
      build for review and resolve feedback. After both approvals and the
      applicable waits, follow the [release process](https://partner.steamgames.com/doc/store/releasing).
      Check a fresh public install, the free licence and a save round trip.

## Google Play

- [ ] The publisher completes [Play Console registration](https://support.google.com/googleplay/android-developer/answer/6112435),
      the developer agreement, identity checks and any device verification.
      Registration costs US$25 once for a new account.
- [ ] [Create a game](https://support.google.com/googleplay/android-developer/answer/9859152)
      with free pricing. Set contact details, countries, category and the
      appropriate audience. Complete app access, ads, content rating, Data
      safety and other declarations requested by Play Console.
- [ ] Open the [privacy page](https://kaosjammo.github.io/castle-of-the-winds/privacy.html)
      without signing in. Check the published text against the packaged
      copy, including the contact method. Use that URL in Play Console and
      verify access inside the game. See [User Data](https://support.google.com/googleplay/android-developer/answer/10144311).
- [ ] Check the [target API requirement](https://support.google.com/googleplay/android-developer/answer/11926878)
      for the submission date. Increment the version code for each upload.
      Sign the release AAB with the protected upload key and enrol in
      [Play App Signing](https://developer.android.com/studio/publish/app-signing).
      Keep the key and recovery material outside the checkout. Use the Play
      app signing certificate when configuring Play Games for Play installs.
- [ ] Start with an internal test and check the pre-launch report.
      [New personal accounts](https://support.google.com/googleplay/android-developer/answer/14151465)
      created after 13 November 2023 require a closed test with at least
      12 testers continuously opted in for the preceding 14 days when
      applying for production access. Keep evidence of play, feedback and
      fixes. Approval is a separate step.
- [ ] After approval, submit the tested build to production. Verify the
      public listing, install via Play, check the installed version and
      replay the offline and save tests. Direct APK distribution has its own
      [Android verification considerations](https://developer.android.com/developer-verification/guides).

## Privacy and data safety checks

Use the [Data safety form guidance](https://support.google.com/googleplay/android-developer/answer/10787469)
to assess every distributed Android variant. Record what actually leaves
the device. Local-only processing, user-directed exports and an integrated
SDK can have different reporting requirements.

| Surface | Inspect before answering |
| --- | --- |
| Local campaign | Hero name, notes, preferences, progress and snapshots live in local storage. Verify no unexpected remote requests and test clearing storage. |
| Player exports | Save files, restore codes and clipboard data can include private text. Recheck file picker destinations, clipboard sync and cancellation. |
| Web | [GitHub Pages logs IP addresses for security](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection). Confirm the installed app uses bundled game assets. |
| Android | Inspect the merged manifest and release dependency list. Confirm the default build omits Play Games. With [Play Games enabled](https://developer.android.com/games/pgs/platform-authentication), check automatic sign-in, account identifiers, achievements and the SDK’s actual data handling. Update disclosures before distribution. |
| Steam | Check account-specific storage, achieved milestones, score submissions, uploaded saves and published layout visibility. Check disabled Cloud and offline behaviour. |
| Support | Public issues can expose account names and reports. Keep player saves, private data and tester lists out of issues. |

## If the release fails

Pause further distribution where possible. Preserve the affected save and
build privately. Never ask a player to uninstall before exporting a backup.
Test the fix with saves from the prior and affected builds. On Steam use a
known working depot only if it can read current saves. On Android publish
the correction with a higher version code. Recheck the public download and
record the fixed version, scope and remaining limitations.
