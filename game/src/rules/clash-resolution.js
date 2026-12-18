// Resolves one clash without mutating the duel: counters, claims, abilities,
// combos, Sky Seal buffs and wind rules give each lane's power, winner and damage.

import { cardPower } from '../cards/card-catalog.js';
import { windById, windPower } from '../cards/lane-wind-conditions.js';
import { resolveCounters } from './counter-wheel-and-claims.js';
import { laneCombos, findWindRun, findFourWinds, isGrandSweep, applyCrosswindFork } from './multi-way-card-combos.js';
import { applyClaimChain } from './claim-chain-and-sky-seals.js';

function sidePowers(cards, enemy, wind, mods, tailwind) {
  const rows = cards.map((card) => {
    let power = cardPower(card) + windPower(wind, card, cards) + tailwind;
    if (mods) power += mods.suitPower[card.suit] + (card.value >= 7 ? mods.crownBonus[card.suit] : 0);
    return { card, power };
  });
  const foeBest = Math.max(0, ...enemy.map(cardPower));
  for (const r of rows) {
    const a = r.card.ability;
    if (a === 'swap' && foeBest > cardPower(r.card)) r.power += 2;
    if (a === 'feint' && enemy.length > cards.length) r.power += 3;
    if (a === 'gust') rows.forEach((o) => { if (o !== r) o.power += 1; });
  }
  for (const r of rows) {
    if (r.card.ability === 'echo') {
      r.power += Math.floor(Math.max(0, ...rows.filter((o) => o !== r).map((o) => o.power)) / 2);
    }
  }
  if (wind.bestBonus && rows.length) rows.reduce((a, b) => (b.power > a.power ? b : a)).power += wind.bestBonus;
  return rows;
}

function snip(rows, enemy) {
  const n = enemy.filter((c) => c.ability === 'snip').length;
  if (n && rows.length) rows.reduce((a, b) => (b.power > a.power ? b : a)).power -= 2 * n;
}

const tailwinds = (lanes, side, skip) =>
  lanes.reduce((n, l, i) => n + (i === skip ? 0 : l[side].filter((c) => c.ability === 'tailwind').length), 0);

export function resolveClash(duel) {
  const { mods, foeMods = null } = duel;
  const reach = duel.sealReach || 0;
  const gust = duel.sealGust || [0, 0, 0];
  const lanes = duel.lanes.map((lane, i) => {
    const wind = windById(duel.winds[i]);
    const { counters, claims, claimedUids } = resolveCounters(lane, wind, mods, foeMods, reach);
    const youCards = lane.you.concat(claims.map((c) => c.card));
    const foeCards = lane.foe.filter((c) => !claimedUids.has(c.uid));
    const youRows = sidePowers(youCards, foeCards, wind, mods, tailwinds(duel.lanes, 'you', i));
    const foeRows = sidePowers(foeCards, youCards, wind, foeMods, tailwinds(duel.lanes, 'foe', i));
    snip(youRows, foeCards);
    snip(foeRows, youCards);
    for (const c of counters) {
      const row = (c.side === 'you' ? youRows : foeRows).find((r) => r.card.uid === c.uid);
      if (row) row.power += c.amount;
    }
    const youCombos = youCards.length ? laneCombos(youCards, wind, mods) : [];
    const foeCombos = foeCards.length ? laneCombos(foeCards, wind, foeMods) : [];
    const sum = (rs, cs) => rs.reduce((n, r) => n + r.power, 0) + cs.reduce((n, c) => n + c.bonus, 0);
    return {
      wind, counters, claims, youCards, foeCards, youRows, foeRows, youCombos, foeCombos,
      youPower: sum(youRows, youCombos) + (gust[i] || 0),
      foePower: sum(foeRows, foeCombos),
    };
  });
  const youAll = duel.lanes.flatMap((l) => l.you);
  const youRun = findWindRun(youAll);
  const foeRun = findWindRun(duel.lanes.flatMap((l) => l.foe));
  const youFourWinds = findFourWinds(youAll);
  for (const [b, key, flag] of [[youRun, 'youPower', 'youRunHere'], [foeRun, 'foePower', 'foeRunHere'], [youFourWinds, 'youPower', 'youFourWindsHere']]) {
    if (!b) continue;
    const top = lanes.reduce((a, x) => (x[key] > a[key] ? x : a));
    top[key] += b.bonus;
    top[flag] = true;
  }
  applyCrosswindFork(lanes);
  return finishLanes(duel, lanes, youRun, foeRun, youFourWinds);
}

function finishLanes(duel, lanes, youRun, foeRun, youFourWinds) {
  const { mods, foeMods } = duel;
  const out = { lanes, youRun, foeRun, youFourWinds, claimChain: null, toFoe: 0, toYou: 0, heal: 0, foeHeal: 0, seals: 0, draws: 0, sweep: null };
  for (const l of lanes) {
    const ay = l.youCards.some((c) => c.ability === 'anchor');
    const af = l.foeCards.some((c) => c.ability === 'anchor');
    let w = null;
    if (l.youPower > l.foePower || (l.youPower === l.foePower && ay && !af)) w = 'you';
    else if (l.foePower > l.youPower || (l.youPower === l.foePower && af)) w = 'foe';
    if (!l.youCards.length && !l.foeCards.length) w = null;
    l.winner = w;
    let dmg = w ? Math.round(Math.min(5, Math.max(1, Math.ceil(Math.abs(l.youPower - l.foePower) / 2))) * (l.wind.damageMult || 1)) : 0;
    if (w === 'you') {
      dmg += Math.max(0, ...l.youCards.map((c) => mods.winDamage[c.suit]));
      if (l.youCards.some((c) => c.gilded)) { dmg += 1; l.gildedWing = true; }
      out.heal += l.wind.winHeal || 0;
      out.seals += l.wind.winSeal || 0;
    } else if (w === 'foe') {
      if (foeMods) dmg += Math.max(0, ...l.foeCards.map((c) => foeMods.winDamage[c.suit]));
      out.foeHeal += l.wind.winHeal || 0;
    }
    if (w && (w === 'you' ? l.foeCards : l.youCards).some((c) => c.ability === 'guard')) dmg = Math.max(0, dmg - 3);
    l.damage = dmg;
    if (w === 'you') out.toFoe += dmg;
    if (w === 'foe') out.toYou += dmg;
    for (const cl of l.claims) {
      const by = l.youCards.find((c) => c.uid === cl.by);
      out.seals += 1 + (by ? mods.claimSeal[by.suit] : 0);
      out.heal += by ? mods.claimHeal[by.suit] : 0;
    }
    out.heal += 2 * l.youCards.filter((c) => c.ability === 'mend' && !l.claims.some((k) => k.card.uid === c.uid)).length;
    out.draws += l.youCombos.filter((c) => c.draw).length + l.youCards.filter((c) => c.ability === 'draw').length;
  }
  applyClaimChain(lanes, out);
  const ws = lanes.map((l) => l.winner);
  if (isGrandSweep(ws, 'you')) { out.sweep = 'you'; out.toFoe *= 2; }
  else if (isGrandSweep(ws, 'foe')) { out.sweep = 'foe'; out.toYou *= 2; }
  return out;
}
