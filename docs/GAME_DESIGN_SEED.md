# Castle of the Winds — Game Design Seed

A concise reference of the original 1993 *Castle of the Winds* pillars and the highest-impact areas for a modern revamp.

## 1. Story & World Structure

- **Part I — A Question of Vengeance**
  - Opens at the hero's ruined childhood farmstead after a raid kills their foster parents.
  - A nearby Norse hamlet provides supplies, healing, banking, identification, and rumors.
  - Descend into the dungeon beneath the mine/ruins, uncover the hero's lineage, and defeat **Hrungnir** (the frost giant warlord behind the raid).
- **Part II — Lifthransir's Bane**
  - Continues from a larger border town / city toward the Mountain of the Winds and **Surtur**'s fortress.
  - Expands monster tiers, high-level magic, cursed/blessed artifacts, and multi-floor endgame dungeon challenges.

## 2. Core Gameplay Systems

- **Character & Stats:** Custom name, portrait/icon, gender/title, and point-buy across four core attributes:
  - **Strength (STR):** Melee damage, carrying weight capacity.
  - **Intelligence (INT):** Max mana, spell learning/success, magic power.
  - **Constitution (CON):** Max HP, regeneration, poison/physical resilience.
  - **Dexterity (DEX):** Hit chance, evasion/armor synergy, trap/combat agility.
- **Grid & Turn Model:** Simultaneous-feeling turn-based grid (8-directional movement, bump-to-attack, wait/rest, search for traps and secret doors, pickup, cast, read, quaff).
- **Signature Inventory System:**
  - Visual **paperdoll** (head, neck, body armor, cloak/belt, weapon, shield/offhand, gauntlets, rings, boots, bracers/quiver).
  - **Nested containers** (packs, sacks, belts, chests) tracking both **weight** and **bulk/volume**.
  - **Unidentified gear & consumables** (scrolls, potions, wands, rings, weapons/armor) with blessed, normal, and cursed states, plus identification via spell, scroll, or town sage.
- **Magic & Progression:**
  - Spellbooks and tiered Norse-themed spell schools (healing, combat/elemental, movement/teleportation, divination/detection, buffs/wards).
  - XP, levels, hit point/mana scaling, and status effects (poison, paralysis, confusion, haste, resist elements, light radius).
- **Town Services:**
  - General store, weaponsmith, armorer, magic shop, junk/pawn shop, sage (identify/uncurse), temple (heal/cure/remove curse/bless), bank/storage, and inn.
- **Dungeon Generation:**
  - Procedural rooms, corridors, vaults, traps, secret doors, locked doors, staircases, stairs-up/down persistence per floor, and hand-authored story maps.

## 3. Revamp Opportunities

- **Modern Ergonomics:**
  - Unified single-window layout (replacing floating Windows 3.1 MDI child windows) with collapsible inspector, minimap, hotbar, and streamlined drag-and-drop inventory.
  - Full keyboard (arrow/numpad/vi/WASD), mouse click-to-move/pathfind, and optional touch support.
  - Auto-explore, smart pickup/sort, quick-compare tooltips, and clear telegraphing of traps, resistances, and monster threat levels.
- **Visual & Audio Upgrade:**
  - Dynamic lighting / warm torchlight falloff in dungeons, weather/wind ambiance on overworld/town maps, crisp tile/character art, subtle combat hit feedback, and Nordic ambient audio.
- **Accessibility & Difficulty Presets:**
  - **Classic Ironman** (single save / permadeath option) alongside **Adventurer** (checkpoint/town saves or manual slots) so players can choose how unforgiving they want the run to be.
- **Clean Architecture:**
  - Deterministic, data-driven simulation engine cleanly separated from rendering and UI so maps, items, monsters, and spells are easy to balance, test, and expand from Part I into Part II.
