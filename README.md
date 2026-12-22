# Paper Grand Prix 🏁

Origami kart racer on a folded-paper circuit. Built as an entry for the make.fun kart racer bounty.

[![competition](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)

## How to open

Serve `game/` with any static HTTP server (e.g. `python3 -m http.server --directory game`) and open `http://localhost:8000` in desktop Chrome. No build step, no network requests.

## Controls

- **Arrows / WASD** — steer + accelerate/brake
- **Space** — use held item (lightning-fold boost)

## Gameplay

- 3 laps around a folded-paper circuit against 3 origami rivals
- Lightning-fold boost pickups scattered on the track
- Grass slows you down; drift corners for speed
- Cross the finish first to win — standings screen shows final positions
- HUD: lap counter, position, speed, best lap, minimap

## Bot interface / adding a bot

`game/js/ai.js` exports the rival driver logic: each bot receives the visible race state (own kart, track waypoints, nearby karts and items) and returns steering/throttle inputs. Add a new bot by appending a driver descriptor to `AI_DRIVERS` in `ai.js` — no other file needs to change.

## License

MIT
