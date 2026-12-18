# KITECOURT — Rooftop Card Duel

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![Rank](https://make.fun/badge/best-card-game-20261218-0000/NaufalDzz/kitecourt-card-game-20261218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![Reward](https://make.fun/badge/best-card-game-20261218-0000/NaufalDzz/kitecourt-card-game-20261218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

An original golden-hour coastal rooftop card duel built for MakeFun's **Make the best card game** bounty (`best-card-game-20261218-0000`).

## Core Rule — Beat a Rival's Suit on the Wheel to Flip & Claim Their Kite

Every duel unfolds across **3 golden-hour rooftop wind-lanes** between your hand and a named Rival Kite-Master's hand. Four suits — **Sun** (Gold Sunburst), **Tide** (Blue Droplet), **Spark** (Red Triangle), and **Leaf** (Green Diamond) — form a color-and-shape Counter Wheel (`Sun > Tide > Spark > Leaf > Sun`).

- **Flip & Claim:** Beat the rival card facing you on the wheel (`+2` power) and match or pass its value to physically **yank, flip, and claim it across the ridge onto your side** for that clash!
- **Live Turn Plan & 12 Multi-Way Combos:** Preview exact lane damage, steals, and **Claim Chain x2!** bursts in the live **PLAN** bar before committing. Stack **12 named combos**: **Counter-Claim** (`+2` & steal), **Claim Chain** (`2+` lane claims -> `+2` dmg & `+1` Seal), **Squadron Flush** (`2+` same suit, `+3`), **Twin Echo** (`2` equal values, `+3` & draw 1), **Wind Run** (`3` sequential values, `+4`), **Crosswind Fork** (win two adjacent lanes, `+3` each), **Triad Volley** (`+3`), **Four Winds** (`+4`), **Grand Sweep** (win all 3 lanes for `×2` flourish damage!), and more!
- **Readable & Adaptive Rivals:** Every rival telegraphs their commitment, hides veiled cards with suit seals you can **Peek** with earned Seals, and visibly adapts to the suit you favored last round.
- **Deep Campaign & Replayability:** **720 distinct illustrated cards** (`1,440` with Gilded forms across 16 painterly kite motifs), **12 named Combos**, **interactive Sky Seal Gambits** (`[P] Peek`, `[G] Gust +2`, `[F] Reach +2`), **3 playable Sky Captains** (`Kestrel`, `Saffron`, `Bram`), **18 named Adaptive Rivals** across a **3-Act Coastal Championship**, **60 Campaign Boons**, **24 Rooftop Wind Conditions**, **24 Feats**, **Quick Duel**, **Daily Seed**, live **Hint / Plan Preview**, **Undo**, full **Codex (720)**, and synthesized Web Audio.

## Controls

- **Mouse:** Click or drag a hand card onto West Pier, Clock Roof, or Wind Gate (release outside to spring back); click **Clash!**, **Hint**, **Undo**, or any **Sky Seal Gambit** (`Peek`, `Gust +2`, `Reach +2`).
- **Keyboard:** `1–6` pick card · `Q / W / E` place into lane 1 / 2 / 3 · `Space / Enter` Clash · `H` Hint · `Z` Undo · `P / G / F` Sky Seal Gambits (`Peek` / `Gust +2` / `Reach +2`) · `C` Codex · `R` Rules · `M` Mute audio.

## Run Locally

```bash
node serve.ts
# Open http://localhost:8080 in Chrome
```

Generate the static hand-in bundle and deterministic dossier:

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
