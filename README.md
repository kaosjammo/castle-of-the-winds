# The Last Beacon

[Play in your browser](https://kaosjammo.github.io/castle-of-the-winds/) · [Design reference](docs/GAME_DESIGN_SEED.md)

An independent turn-based RPG inspired by the overhead combat and equipment management of Rick Saada’s *Castle of the Winds*. The lighthouse has gone dark. Track a missing crew from Greyhaven through High Tor to Stormgate and relight the beacon.

## Controllers and Steam Deck

Open the game in a browser with a standard gamepad. For Steam Input, use the **Gamepad** template for the browser shortcut. Press a button once to wake the control strip. Labels follow the Steam Deck face buttons (A at the bottom). Mouse, touch or keyboard input hides the strip.

- **Dungeon** — D-pad or left stick moves and attacks once per press. A waits, X searches, Y drinks a flask and LT drinks a tonic. LB and RB choose a prepared spell, RT casts it. L3 toggles the minimap and R3 visits town.
- **Shortcuts** — Menu opens Adventure, View opens the journal and B switches between walking and browsing the interface. In town, X opens Story and Y opens Saves.
- **Menus** — D-pad or left stick moves the highlight, A selects and B goes back. LB and RB cycle through controls. Use left and right to change a dropdown and the right stick to scroll.
- **Writing** — Press A on a name, note or code field. Choose letters with the D-pad and A. LB shifts case, X erases, Y adds a space, Menu accepts and B discards the edit.
- **Saves** — Use named saves or choose Get restore code. The in-game clipboard holds the most recently copied save or map code until you reload. Select Paste code on the in-game keyboard to insert it. File transfers through the operating system remain available with a pointer.
- **Map editor** — In Adventure → Challenges, highlight the brush and press RB to enter the grid. Move with the D-pad, change brushes with LT and RT, and paint with A. LB returns to the brush and RB jumps to the map code.

## The Living Coast

A ship brings home the dead. One of them is you. **Story ◆** opens the next scene in a five-act mystery. Each new floor unlocks a scene, and the final torch opens the ending. Close the window to keep exploring and catch up later. **Ledger** opens twelve letters you can answer before the final decision. **Timeline** records recent encounters and decisions. Nine endings are possible. None requires romance.

In town open **Living Coast → Village** to explore the streets or use **People** to find someone directly. Return to earlier towns from the same menu. Each day has four periods. Travel between floors, dungeon turns, conversation and dates advance time. A year has four 28-day seasons with festivals on days 7, 14 and 26.

- Talk, give a favourite gift or help out. At five hearts you can invite a resident on expeditions. At eight hearts each potential partner has a personal decision, including on the friendship path.
- **Quests** tracks 46 three-part stories, one per resident. At two hearts, investigate a street clue. At five, mark a find on the dungeon map and use **Search** within one step of the gold diamond. Return it to its owner. At eight, choose between town reputation and personal trust. Supplies can cover the first two tasks if you prefer to stay in town.
- Flirting is optional. Starting a relationship takes six hearts and two attraction. You can date one person at a time. Move into a cottage together, propose, marry or adopt. A clue to the hidden resident is in the cellar.
- **Home** has a communal garden. Plant turnips and herbs, harvest after two mornings and cook stew. Buy a cottage for pets, livestock and furnishings.
- Story decisions and major relationship milestones create local snapshots in **Saves**. Export any you want to keep. Backups and codes include the current calendar, home, relationships and story progress.

Choose **Play music** in the story or **Sound off** below the game to enable the score. The game crossfades between exploration, battle, town, personal scenes and the finale. Set your device to reduce motion to turn off the animated weather, movement and hit effects.

## Protect your expedition

Open **Saves** at any time. **Save now** makes a separate named snapshot. Loading or importing a save first keeps the current game under **Before restore**.

- **Download backup** exports a JSON file containing the active run and its retry checkpoint. Choose **Import a backup** on another device to resume.
- **Copy restore code** makes a compressed string beginning with `LB1-`. Paste the complete string into **Restore code** and select **Restore from code**. A campaign seed alone cannot restore progress.
- Each named slot has its own download and code buttons. Export the slots you want to keep before clearing site storage. There is no account or cloud sync. Anyone with a file or code can play its contents.
- Story mode lets you retry a floor. Ironman removes that retry button. Portable saves remain available in either mode.
- The previous three-chapter save is copied on first use. Its original browser key is left intact. Earlier one-floor and three-floor prototypes have separate, incompatible save formats.

If the browser refuses local storage or fills its quota, download a file before leaving. The application checks the backup format, checksum and game data before loading. These checks detect damage and do not prevent save editing.

## First expedition

Forge your hero on the character creation screen at the start of a campaign: choose from ten bespoke portraits (five male, five female), a name, calling (Warden, Seer or Scout), origin, campaign rules and two starting attribute points. You can also revisit character customisation before leaving Greyhaven. A Warden with a kite shield is a forgiving starting build.

Move with arrow keys or WASD, or on touch screens tap an explored tile, swipe on the map, or press and hold the direction pad. Hold a tile on touch screens to inspect it. On smaller screens, zoomed view follows the hero automatically and can be toggled with **Full** / **Zoom**. The sidebar minimap charts explored rooms, lets you click to walk, and toggles with **M**. Walk into a monster to attack and step on loot to collect it. Space waits and restores mana. Search near interior walls for passages. Use frost on water and lava, or fire near oil. Traps, levers and vaults reward exploration.

The main campaign has twelve seeded floors across three regions. Follow the objective above the map. A gold border marks a hunt target. Blue lanterns mark echoes of residents. Rescue an echo to earn their trust. Defeat the Drowned King and reach the torch on the last floor.

## Adventure

- **Character** offers three talent paths. Weapon and spell practice grant additional bonuses.
- **Bags** supports click or drag equipment, a two-slot belt, an inner sack, a town chest and a museum. Excess load disables critical hits. The sage identifies sealed equipment. The shrine lifts known curses.
- **Magic** lets you specialise in town and assign learnt spells to ten keys, 1–9 and 0. The Journal has a page for each floor you reach. Your choices, encounters and rescues shape the entries. Use the lined area for a personal note of up to 200 characters per floor. Notes travel with your saves, backups and restore codes. Find books or purchase spells from a sage.
- **Atlas** lets you visit explored floors from town, follow rumours to three optional guardians, walk the coast road and complete local errands. Five reputation earns a discount. Use **Visit town** when no enemy is within three steps.
- **Workshop** offers repairs, reforging, enchantment, alchemy, fishing and a cottage. Reel when the float crosses the gold band.
- **Guild** lets you hire a companion or retire. Later campaigns can encounter a fallen hero wearing their old gear. **Bestiary** records discoveries across 68 entries, including regional variants.
- **Challenges** offers a daily UTC seed, New Game Plus after victory, and a single-floor editor. Dungeon codes beginning with `LBMAP1-` share the layout only. Use the Saves menu for actual campaign progress.

## Offline and development

Once **Offline files ready** appears, the game can reopen from the browser cache. Installation options depend on the browser. Sound is optional and starts muted.

Run `python3 -m http.server 8000 --directory play` and open http://localhost:8000/. Use Node 22 or newer for `node --test`. GitHub Actions tests the game and publishes the static assets to GitHub Pages. No build step or server database is required.

## Licence and credits

[MIT](LICENSE) covers this project’s original work. Illustrations and sprite sheets were generated for the game with OpenAI image generation. The dungeon ambience and four instrumental themes were generated with Sound. No original Castle of the Winds game files are distributed.
