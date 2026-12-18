# KITECOURT — Rooftop Card Duel

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![Rank](https://make.fun/badge/best-card-game-20261218-0000/NaufalDzz/kitecourt-card-game-20261218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![Reward](https://make.fun/badge/best-card-game-20261218-0000/NaufalDzz/kitecourt-card-game-20261218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

An original sunlit rooftop tabletop card duel built for MakeFun's **Make the best card game** bounty (`best-card-game-20261218-0000`).

## Core Rule — Beat a Rival's Suit on the Wheel to Flip & Claim Their Card

Every duel unfolds across **3 sunlit rooftop wind-lanes** between your hand and a named Rival Kite-Master's hand. Four suits — **Sun** (Gold Sunburst), **Tide** (Blue Droplet), **Spark** (Red Triangle), and **Leaf** (Green Diamond) — form a color-and-shape Counter Wheel (`Sun > Tide > Spark > Leaf > Sun`).

- **Counter-Claim:** Beat the rival card facing you on the wheel (`+2` power) to physically **flip and claim it onto your side** for that clash!
- **Multi-Way Combos:** Stack **Counter-Claim** (`+2` & steal), **Squadron Flush** (`2+` same suit, `+3`), **Wind Run** (`3` sequential values, `+4`), **Twin Echo** (`2` equal values, `+3` & draw 1), and **Grand Sweep** (win all 3 lanes for `×2` flourish damage!).
- **Readable & Adaptive Rivals:** Every rival telegraphs their commitment, hides select veiled cards with suit seals you can **Peek** with earned Seals, and visibly adapts to the suit you favored last round.
- **Deep Campaign & Replayability:** **144 distinct illustrated cards** (`288` with Gilded forms), **12 named Rivals** across a **3-Act Coastal Championship**, **36 Campaign Boons** (`Pick 1 of 3` on victory), **18 Wind-Field Lane Conditions**, **Quick Duel**, **Daily Seed**, live **Hint / Plan Preview**, **Undo**, full **Codex**, and synthesized Web Audio.

## Controls

- **Mouse:** Click or drag a hand card onto West Pier, Clock Roof, or Wind Gate; click **Clash!**, **Hint**, **Undo**, or **Peek**.
- **Keyboard:** `1–6` pick card · `Q / W / E` place into lane 1 / 2 / 3 · `Space / Enter` Clash · `H` Hint · `Z` Undo · `P` Peek veiled card · `C` Codex · `R` Rules · `M` Mute audio.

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
