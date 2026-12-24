<img src="assets/icon.svg" width="64" height="64" alt="Castle of the Winds">

# Castle of the Winds (Revamp)

A modernized remake of Rick Saada's 1993 Norse-mythology roguelike RPG **Castle of the Winds** (*Part I: A Question of Vengeance* and *Part II: Lifthransir's Bane*).

## Goal

Preserve the clarity, tactile inventory management, tactical turn-based dungeon crawling, and mythic Norse atmosphere of the original game while revamping the presentation, controls, UI ergonomics, audio, and quality-of-life systems for modern play.

## Core Pillars

- **Faithful Roguelike Loop:** Turn-based grid exploration, line-of-sight/fog-of-war, procedural dungeon floors anchored by iconic story locations, and lethal tactical combat.
- **Tactile Paperdoll & Container Inventory:** Drag-and-drop equipment slots, nested bags/packs/chests, weight and bulk management, identification, enchantments, and curses.
- **Classic Norse Progression:** Four-stat character creation (`STR`, `INT`, `CON`, `DEX`), spell schools and mana management, shrines, town services (sage, healer, temple, bank, shops), and the two-part quest arc.
- **Revamped UX & Presentation:** Crisp modern tile/sprite art, responsive mouse/keyboard/touch controls, readable combat log & inspection tooltips, atmospheric soundscape, and optional modern save/difficulty modes alongside classic ironman.

## Project Structure

- `assets/icon.svg` — Project emblem.
- `docs/GAME_DESIGN_SEED.md` — Reference breakdown of original *Castle of the Winds* systems and revamp opportunities to guide architecture and prototyping.

## Open Decisions Before First Prototype

1. **Target Platform & Stack** (e.g., standalone browser app in HTML/JS/TS + Canvas, or desktop/native engine).
2. **Art Direction** (crisp modern pixel art, illustrated dark-Norse tiles, or clean high-res remaster of the classic icon aesthetic).
3. **Initial Milestone Scope** (e.g., vertical slice of the burned farmstead + hamlet + first dungeon levels vs. full Part I engine foundation).
