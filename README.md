# The Last Beacon

[Play the campaign](https://kaosjammo.github.io/castle-of-the-winds/) · [Historical design reference](docs/GAME_DESIGN_SEED.md)

A turn-based browser RPG inspired by the overhead combat and equipment management of Rick Saada’s *Castle of the Winds*. The lighthouse has gone dark. Follow the missing crew from Greyhaven through High Tor to Stormgate and relight the beacon.

## Start in Greyhaven

Pick a Warden for armour, a Seer for mana on kills or a Scout for critical hits and immunity to spikes. Your choice locks when you leave town. Spend your two starting attribute points with the plus buttons. Strength raises attack, intelligence improves spells and mana, constitution raises health and dexterity improves critical hits.

The campaign has three chapters of four floors each. Each new game draws a seed for the whole journey. Room positions, outlines, routes, chest contents, traps and encounters vary. The Journal lists spells, keyboard shortcuts and clues for three optional rescues.

## Exploring and fighting

- Tap a tile, use WASD or press the arrow keys. Walk into a foe to strike. Travel slows to one step near enemies. On small screens, use Zoom for a closer view.
- Use the spell buttons or keys 1–9 and 0. Fire bolt automatically targets the nearest visible foe in range. Space waits and restores one mana.
- Step onto treasure to collect it. Select a backpack item to wear it or a worn item to remove it. Sealed gear reveals its identity on wear. A curse binds it to its slot and costs two armour until lifted.
- Follow the objective above the map. Look for amber crystals, gold-bordered enemies and blue rescue lanterns. Stairs lead down permanently. Defeat the Drowned King and reach the torch on the final floor.

## Towns

Visit town when the closest enemy is more than three steps away. Returning places you back on the same square. Each region has an eight-kill bounty. Claim it at the inn before moving to the next region. The first rest on each floor is free. Merchants trade equipment and supplies, sages teach spells and identify sealed gear, and shrines lift known curses.

The game saves one campaign in this browser when local storage is available. Death offers a retry from the start of the floor. Starting a new campaign replaces the current campaign. Older prototypes used separate save keys.

## Development

Run `python3 -m http.server 8000 --directory play` and open http://localhost:8000/. No build or account required. Run `node --test` to check generated maps, combat, equipment, trade and complete expeditions. GitHub Actions publishes the static files to GitHub Pages.

## Licence and artwork

[MIT](LICENSE) covers this project's original work. The sprite, settlement, equipment and stone texture sheets were generated for this project with OpenAI image generation. No original Castle of the Winds game files are distributed.
