// Resolves one clash without mutating the duel: counters, claims, abilities,
// combos and wind rules give each lane's power, winner and damage.

import { cardPower } from '../cards/card-catalog.js';
import { windById, windPower } from '../cards/lane-wind-conditions.js';
import { resolveCounters } from './counter-wheel-and-claims.js';
import { laneCombos, findWindRun, isGrandSweep, applyCrosswindFork } from './multi-way-card-combos.js';

function sidePowers(cards, enemy, wind, mods, tailwind) {
  const rows = cards.map((card) => {
    let power = cardPower(card) + windPower(wind, card, cards) + tailwind;
    if (mods) {
      power += mods.suitPower[card.suit];
      if (card.value >= 7) power += mods.crownBonus[card.suit];
    }
    return { card, power };
  });
  const enemyBest = Math.max(0, ...enemy.map(cardPower));
  for (const row of rows) {
    const a = row.card.ability;
    if (a === 'swap' && enemyBest > cardPower(row.card)) row.power += 2;
    if (a === 'feint' && enemy.length > cards.length) row.power += 3;
    if (a === 'gust') {
      for (const other of rows) {
        if (other !== row) other.power += 1;
      }
    }
  }
  for (const row of rows) {
    if (row.card.ability !== 'echo') continue;
    const ally = Math.max(0, ...rows.filter((r) => r !== row).map((r) => r.power));
    row.power += Math.floor(ally / 2);
  }
  if (wind.bestBonus && rows.length) {
    rows.reduce((a, b) => (b.power > a.power ? b : a)).power += wind.bestBonus;
  }
  return rows;
}

function snip(rows, enemy) {
  const snips = enemy.filter((c) => c.ability === 'snip').length;
  if (!snips || !rows.length) return;
  rows.reduce((a, b) => (b.power > a.power ? b : a)).power -= 2 * snips;
}

const tailwindCount = (lanes, side, skip) =>
  lanes.reduce((n, lane, i) => n + (i === skip ? 0 : lane[side].filter((c) => c.ability === 'tailwind').length), 0);

export function resolveClash(duel) {
  const mods = duel.mods;
  const lanes = duel.lanes.map((lane, i) => {
    const wind = windById(duel.winds[i]);
    const foeMods = duel.foeMods || null;
    const { counters, claims, claimedUids } = resolveCounters(lane, wind, mods, foeMods);
    const youCards = lane.you.concat(claims.map((c) => c.card));
    const foeCards = lane.foe.filter((c) => !claimedUids.has(c.uid));
    const youRows = sidePowers(youCards, foeCards, wind, mods, tailwindCount(duel.lanes, 'you', i));
    const foeRows = sidePowers(foeCards, youCards, wind, foeMods, tailwindCount(duel.lanes, 'foe', i));
    snip(youRows, foeCards);
    snip(foeRows, youCards);
    for (const c of counters) {
      const rows = c.side === 'you' ? youRows : foeRows;
      const row = rows.find((r) => r.card.uid === c.uid);
      if (row) row.power += c.amount;
    }
    const youCombos = youCards.length ? laneCombos(youCards, wind, mods) : [];
    const foeCombos = foeCards.length ? laneCombos(foeCards, wind, foeMods) : [];
    const sum = (rows, combos) => rows.reduce((n, r) => n + r.power, 0) + combos.reduce((n, c) => n + c.bonus, 0);
    return {
      wind, counters, claims, youCards, foeCards, youRows, foeRows, youCombos, foeCombos,
      youPower: sum(youRows, youCombos),
      foePower: sum(foeRows, foeCombos),
    };
  });
  const youRun = findWindRun(duel.lanes.flatMap((l) => l.you));
  const foeRun = findWindRun(duel.lanes.flatMap((l) => l.foe));
  for (const [run, key] of [[youRun, 'youPower'], [foeRun, 'foePower']]) {
    if (!run) continue;
    const top = lanes.reduce((a, b) => (b[key] > a[key] ? b : a));
    top[key] += run.bonus;
    top[key === 'youPower' ? 'youRunHere' : 'foeRunHere'] = true;
  }
  applyCrosswindFork(lanes);
  return finishLanes(duel, lanes, youRun, foeRun);
}

function finishLanes(duel, lanes, youRun, foeRun) {
  const mods = duel.mods;
  const out = { lanes, youRun, foeRun, toFoe: 0, toYou: 0, heal: 0, foeHeal: 0, seals: 0, draws: 0, sweep: null };
  for (const lane of lanes) {
    const anchorYou = lane.youCards.some((c) => c.ability === 'anchor');
    const anchorFoe = lane.foeCards.some((c) => c.ability === 'anchor');
    const youWin = lane.youPower > lane.foePower || (lane.youPower === lane.foePower && anchorYou && !anchorFoe);
    const foeWin = lane.foePower > lane.youPower || (lane.youPower === lane.foePower && anchorFoe);
    let winner = null;
    if (youWin) winner = 'you';
    else if (foeWin) winner = 'foe';
    if (!lane.youCards.length && !lane.foeCards.length) winner = null;
    lane.winner = winner;
    const diff = Math.abs(lane.youPower - lane.foePower);
    let dmg = winner ? Math.min(5, Math.max(1, Math.ceil(diff / 2))) : 0;
    dmg = Math.round(dmg * (lane.wind.damageMult || 1));
    if (winner === 'you') dmg += Math.max(0, ...lane.youCards.map((c) => mods.winDamage[c.suit]));
    if (winner === 'foe' && duel.foeMods) dmg += Math.max(0, ...lane.foeCards.map((c) => duel.foeMods.winDamage[c.suit]));
    const loserCards = winner === 'you' ? lane.foeCards : lane.youCards;
    if (winner && loserCards.some((c) => c.ability === 'guard')) dmg = Math.max(0, dmg - 3);
    lane.damage = dmg;
    if (winner === 'you') out.toFoe += dmg;
    if (winner === 'foe') out.toYou += dmg;
    if (winner === 'you') out.heal += lane.wind.winHeal || 0;
    if (winner === 'foe') out.foeHeal += lane.wind.winHeal || 0;
    if (winner === 'you') out.seals += lane.wind.winSeal || 0;
    for (const claim of lane.claims) {
      const by = lane.youCards.find((c) => c.uid === claim.by);
      out.seals += 1 + (by ? mods.claimSeal[by.suit] : 0);
      out.heal += by ? mods.claimHeal[by.suit] : 0;
    }
    const mends = lane.youCards.filter((c) => c.ability === 'mend' && !lane.claims.some((k) => k.card.uid === c.uid));
    out.heal += 2 * mends.length;
    out.draws += lane.youCombos.filter((c) => c.draw).length;
    out.draws += lane.youCards.filter((c) => c.ability === 'draw').length;
  }
  const winners = lanes.map((l) => l.winner);
  if (isGrandSweep(winners, 'you')) {
    out.sweep = 'you';
    out.toFoe *= 2;
  } else if (isGrandSweep(winners, 'foe')) {
    out.sweep = 'foe';
    out.toYou *= 2;
  }
  return out;
}
