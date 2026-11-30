# EMBERFALL VALE

[![make.fun bounty](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/nagajaja02-pixel/makefun-best-survival-game-20261130-2200/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/nagajaja02-pixel/makefun-best-survival-game-20261130-2200/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)

An original top-down 2D survival game built for the make.fun bounty
"Make the best survival game" (`best-survival-game-20261130-2200`).

Gather wood, stone and berries, craft tools at your campfire, survive the
wolves and the cold nights, and light the Signal Pyre to be rescued.

## How to run

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser.

## The expedition

**EMBERFALL VALE** is an original, self-contained canvas survival game. No build,
packages, images, audio files, external fonts, libraries, or network services are
needed. Open the local server in a modern browser. Audio begins after your first
key or tap. The island, resources, and scenery come from a seeded generator:
append `?seed=your-island` to explore a repeatable world.

### How to play

Your first campfire is already burning. Hold the action button beside a tree,
rock, or berry bush until the ring fills to collect one resource. Each tree or
rock has several resources; empty bushes regrow. Start with an axe, then build a
shelter before cold weather arrives. Craft at the campfire within 185 world units.
Open your pack slots to eat berries or cooked food. Cooked food is much better.

A day lasts 90 seconds and a night lasts 45 seconds. Hunger falls continuously;
starvation damages health. Sprinting, working, and fighting use stamina. Resting
restores it. At night, cold drains warmth away from your campfire and torch.
Wolves stalk you at night; both kinds of light repel them. Use your axe or fists
if cornered. Rain can extinguish an exposed campfire after 18 seconds. A shelter
protects it. To relight a dry or protected fire, hold E beside it with 2 wood.
Stand under the shelter without moving to rest and heal while fed.

### Controls

| Action | Desktop |
| --- | --- |
| Move | WASD or arrow keys |
| Sprint | Shift while moving |
| Gather / attack / relight / signal rescue | Hold E, Space, or mouse button |
| Select pack slot | 1–5 or click a slot |
| Eat raw berries | Slot 3, then E or click |
| Eat cooked food | Slot 4, then E or click |
| Toggle crafted torch | T, or slot 5 then E |
| Crafting menu | C or click Craft at camp |
| Craft a recipe | Click its row, or 1–5 while menu is open |
| Mute / unmute | M or click Sound |
| Pause / resume | P or Escape, or click Pause |
| Begin / restart | Enter or the on-screen button |

On phones, drag the left joystick and hold ACTION on the right. Tap pack slots,
Craft, and recipe rows. With slot 5 selected, ACTION toggles your crafted torch.
The canvas adapts its HUD and controls to a narrow screen. Crafting and pause
menus stop simulation time; changing tabs releases held controls.

### Campfire recipes

| Item | Cost | Benefit |
| --- | --- | --- |
| Flint axe | 5 wood + 3 stone | Chops in 0.65s instead of 1.35s; stronger attacks |
| Pitch torch | 4 wood + 1 stone | Portable warmth and wolf-repelling light |
| Rain shelter | 14 wood + 5 stone | Protects campfire; restores health when resting |
| Roasted berries | 3 berries | One serving restores 48 hunger; needs a lit fire |
| Signal Pyre | 40 wood + 22 stone | Your rescue signal after five complete days |

Raw berries restore 14 hunger. The torch is automatically raised when crafted.
You can always craft a shelter beside an extinguished fire, so rain cannot
permanently lock the expedition.

### Win and lose

Survive **five full day/night cycles** (11 minutes 15 seconds of active play),
build the Signal Pyre northeast of camp, then stand beside it and hold E with
slot 1 or 2 selected. A rescue ending shows full days survived and total
resources gathered. If health reaches zero, the death screen records the same
stats and offers a fresh expedition. Restart keeps your island seed.

### Screenshot staging

`shots.json` describes four stable, complete views. The coordinator captures the
real browser frames; this repository intentionally contains no screenshots.

- `?shot=title&seed=emberfall` — title over a dawn world.
- `?shot=day&seed=emberfall` — gathering, full HUD, shelter, campfire and a wolf.
- `?shot=night&seed=emberfall` — firelight, raised torch, cold and nearby wolves.
- `?shot=win&seed=emberfall` — rescue statistics with the Signal Pyre burning.

Aliases `start`, `play`, and `end` are also supported. Staged gameplay freezes
survival and threats for consistent captures; movement, E, or a click in the world resumes the run.
Particles, light flicker, and character animation continue. No staged view
requires a network request or an asset download.

### Hand-in

With the coordinator's real images placed beside the game in `screenshots/`:

```sh
mkdir -p out
MAKEFUN_OUTPUT_DIR=out node main.ts
```

The entrypoint copies `game/` and `screenshots/` into the existing destination,
then writes `dossier.json` with the unchanged vendored make.fun library. It uses
the starter's exact caps and prints every independently detected refusal before
exiting nonzero. Missing screenshots intentionally cause a loud refusal.

### Source map and credits

`config` owns constants and seeded randomness; `world` generates terrain;
`player` owns survival and gathering; `creatures` owns wolves; `crafting` owns
recipes; `audio` synthesizes sound; `input` handles keys and touch; `render`
draws the world; `hud` draws menus and interface; `shots` stages captures;
`main` runs the game. All art, names, code, and synthesized sounds are original.
The kit library alone is vendored unchanged. Licensed MIT.
