# Measuring scripts (round 130)

The numbers in ARCHITECTURE's round 130 notes come from these. Run from the repo root after `python3 build.py epl`;
`ENGINE_NOW=42` or `43` picks the engine a new career gets.

- `sc-divisions.js [file] [games]`: goals, results, shots and ms a match by division.
- `sc-worth.js file N keys [D]`: each attribute's worth per point of its team term, through rosters and team sheets
  (engine 42's eight read 0.92-1.00). `SC43C`/`SC43F` env pass contest weights through.
- `sc-goldenboot.js`: the Premier League's top scorer over eight seasons (`DIST` env: the dist folder).
- `sc-setpieces.js [file] [games]`: the full match's fouls, corners and offsides a side; bookings and the man sent off.
- `sc-cards.js`, `sc-aggression.js`: cards, chain fouls and corners; who fouls by Aggression.
