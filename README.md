# The Last Beacon

[Play in your browser](https://kaosjammo.github.io/castle-of-the-winds/) · [Historical design reference](docs/GAME_DESIGN_SEED.md)

An independent turn-based dungeon crawler inspired by the overhead combat and equipment management of Rick Saada’s *Castle of the Winds*. The lighthouse has gone dark. Retrieve two embers and fight through the Drowned Keep to relight it.

## Playing

- Tap a tile, use WASD or press the arrow keys. Walk into a foe to strike. Near enemies each tap moves a single step. Space waits and restores one mana.
- Step onto chests and fallen loot. Select an item in the backpack to wear it, or select a worn item to put it away. There are eight equipment slots.
- Spend two starting points and two per level. Strength raises attack, intelligence improves spells and mana, constitution increases health and dexterity improves critical hits.
- Press 1 for Fire bolt, 2 for Hoarfrost, 3 for Mend or 4 for Ward. Hover over an enemy to inspect its ability.
- Collect an ember before descending each of the first two staircases. Stairs are one-way. Defeat the Drowned King and reach the beacon on the third floor.

The three floors are hand-built. A single expedition saves in this browser when local storage is available. This version uses a separate save from the first prototype.

## Development

Run `python3 -m http.server 8000 --directory play` and open http://localhost:8000/. No build or account required. Run `node --test` to check the rules and a complete expedition. GitHub Actions publishes the static files to GitHub Pages.

## Licence and artwork

[MIT](LICENSE) covers the project's original work. The sprite, equipment and stone texture sheets were generated for this project with OpenAI image generation. No original Castle of the Winds game files are distributed.
