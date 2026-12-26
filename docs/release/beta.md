# Beta plan · The Last Beacon

Use a fresh profile and fictional names. Back up a real campaign before an
upgrade. Record the candidate’s commit, version, archive hash, install
channel and device. Run the same seed across builds when comparing play.
Do not attach personal saves or private tester details to a public report.

## A first session for testers

1. Make a hero without opening the instructions. Get from town to the
   first dungeon, survive one encounter and return to town.
2. Name a save, write a short journal note and load the save. Which part
   of your adventure did you expect to come back?
3. Read a letter or speak to a resident. Follow a clue or search for a
   hidden passage. Mark the first moment you felt stuck.
4. Try an unfamiliar discipline or a different calling. Describe a turn
   when the choice mattered. Which danger could you see coming?
5. End with the action you most wanted to take next. Mention any small
   text, controls you missed, long waits, heat or unexpected battery use.

For a [Google Play closed test](https://support.google.com/googleplay/android-developer/answer/14151465),
invite enough volunteers to allow for withdrawals. Check continuous
enrolment in Play Console. Request fresh-install feedback early, then
send an update through the same track and ask testers to resume their
campaign. Record the problems reported, what changed and the retest
results before applying for production access.

## Coverage for the release candidate

| Run | Exercise | Expected result |
| --- | --- | --- |
| Original campaign | Start in Greyhaven, complete the hunt and seals, reach the beacon and choose an ending. | Objectives remain legible. Scene choices, location and ending agree after reload. |
| Risk and recovery | Fall in Story and Ironman, retry where available, then load a named snapshot. | Retry availability follows the mode. Restoring preserves a separate recovery save. |
| The Undertow | Cancel passage first, then confirm. Change regions, leave a hunter wounded, save during a boss fight, reach floor 60 and load the previous route. | Cancellation leaves progress intact. The voyage, objective, enemies, rewards and ending survive reload. The original route remains retrievable. |
| Abyss and Mayhem | Descend past 60 in the Abyss. Use oil, fire, ice and water in a crowded room. Repeat a long run on the slowest phone. | No stranded objectives, repeated rewards or skipped input. Record longest turn, save size, crashes and battery observations. |
| Town choices | Train a discipline, craft and equip gear, pursue a resident’s errand and advance the calendar. | Costs apply once, rewards persist and the next goal is clear. |
| Portable saves | Export a file and restore code. Move browser → desktop → Android → browser. Try a truncated file and cancel a valid restore. | Hero, equipment, note, map, progress and checkpoint match. Invalid and cancelled transfers preserve the active run. |
| Legacy upgrade | Import a backup from the previous published build. Save, close and reopen in the candidate. | Prior decisions, notes, stats and equipment survive. New systems initialise safely. |
| Layout sharing | Paint a floor and load its map code in another profile. | Only the map travels. A malformed code cannot replace the current campaign. |
| Offline and privacy | Disconnect before launching installed copies. For web, first cache the game online. Read the policy, mute sound and enable reduced motion. | Gameplay, local saves and policy remain available. Third-party links are optional. Validate network behaviour separately while connected. |
| Android hardware | Use a small phone and a tablet. Rotate with a dialogue open, suspend during play, resume after process loss, use Back, cancel a file picker and reconnect a Bluetooth pad. | No hidden action, extra turn, lost save or stuck dialogue. Touch and gamepad focus both resume. |
| Desktop and Deck | Start from the installed client on Windows, Linux and a physical Steam Deck. Use a pad for creation, writing, prompts, named saves, a restore code and map painting. Suspend and resume. | No pointer needed for in-game actions. Test operating system file pickers separately. Check handheld text, focus, audio and movement after wake. |
| Connected services | With publisher test accounts, earn an achievement, switch accounts and compare local profiles. On Steam, try Cloud disabled, then upload and restore, post a daily score and try an unlisted map. | Only the intended account receives each result. Verify it in the provider’s client. Declining or losing a service preserves local play. |

## Recording results

Use one row per platform and test. Record **PASS**, **FAIL**, **PARTIAL**
or **UNRUN**. Keep simulated controls, emulators, physical devices, signed
store builds and public installs separate. Link the exact failing seed,
turn and shortest reproduction. Keep private supporting evidence in the
test channel.

| Build and channel | Device and OS | Test | Result | Evidence and next action |
| --- | --- | --- | --- | --- |
| Pending | Pending | First session | UNRUN | Record observed behaviour here. |

Investigate data loss, impossible progression, crashes, unexpected data
transmission and inaccessible core controls before public release. Recheck
the fixed build on the original affected device and repeat the save round
trip. Qualify store claims only for platforms and features actually tested.
