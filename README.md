# The Last Beacon

[Play in your browser](https://kaosjammo.github.io/castle-of-the-winds/) · [Design reference](docs/GAME_DESIGN_SEED.md)

A turn-based dungeon crawler inspired by the readable grid combat and equipment choices of Rick Saada’s *Castle of the Winds*. This independent game has its own setting, maps and artwork.

A lighthouse has gone dark above a frozen harbour. Recover two embers from the vault and carry them to the beacon before the ships reach the reef.

## First playable build

One handmade vault. Tap a floor tile to walk there or use the arrow keys or WASD. Walk into an enemy to strike. Only your actions advance time. Swap weapons freely, spend a flask to heal or use a gust to hold nearby enemies in place. Progress saves in this browser when local storage is available.

## Where to take it

- Start in a harbour where each rescued ship brings back a new service, such as a smith who repairs storm-damaged gear or a sage who identifies relics.
- Introduce a paper doll and a belt with two quick slots. Let players try one expedition with these before adding bags, bulk and cursed items.
- Build three seeded floors around wind vents. A gust that keeps a wraith away can also blow an ember across a grate. Preview the affected squares before casting.
- Add an optional ironman mode and exportable saves after the core expedition feels good.

## Development

Run `python3 -m http.server 8000 --directory play` and open http://localhost:8000/. No build or account required. Run `node --test` to check the game rules. GitHub Pages serves the static files via GitHub Actions.

## Licence

[MIT](LICENSE) covers this project’s original work. The historical design notes describe the inspiration. No original Castle of the Winds game files are distributed.
