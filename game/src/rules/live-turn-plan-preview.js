// Live PLAN bar preview: projects a raised hand card into a lane via the real rules.

import { LANE_NAMES, SLOTS_PER_LANE } from '../core/game-config.js';
import { SUITS } from '../cards/suit-colour-and-shape.js';
import { resolveClash } from './clash-resolution.js';
import { sketch, previewClash } from './turn-plan-and-hint-preview.js';
import { comboLabel } from './multi-way-card-combos.js';

const laneLabels = (lane) => lane.youCombos.map(comboLabel).concat(lane.youFork ? [comboLabel(lane.youFork)] : []);

function fits(duel, card, laneIndex) {
  const cost = Math.max(1, card.cost - duel.mods.costCut[card.suit]);
  return cost <= duel.wind && duel.lanes[laneIndex].you.length < SLOTS_PER_LANE;
}

export function cardPreview(duel, handIndex, laneIndex) {
  const card = duel.you.hand[handIndex];
  if (!card) return null;
  const table = sketch(duel);
  const before = resolveClash(table).lanes[laneIndex];
  table.lanes[laneIndex].you.push(card);
  const result = resolveClash(table);
  const lane = result.lanes[laneIndex];
  const claim = lane.claims.find((k) => k.by === card.uid);
  const claimRow = claim ? lane.youRows.find((r) => r.card.uid === claim.card.uid) : null;
  const had = new Set(laneLabels(before));
  return {
    card,
    lane: laneIndex,
    youBefore: before.youPower,
    youAfter: lane.youPower,
    foeAfter: lane.foePower,
    claim: claim ? claim.card : null,
    claimPower: claimRow ? claimRow.power : 0,
    combos: laneLabels(lane).filter((label) => !had.has(label)),
    deal: result.toFoe,
    take: result.toYou,
    playable: fits(duel, card, laneIndex),
    result,
  };
}

export function bestLaneFor(duel, handIndex) {
  let best = { lane: 0, score: -Infinity };
  duel.lanes.forEach((_, i) => {
    const p = cardPreview(duel, handIndex, i);
    if (!p || !p.playable) return;
    const score = p.deal - p.take + (p.claim ? 2 : 0);
    if (score > best.score) best = { lane: i, score };
  });
  return best.lane;
}

const cardName = (card) => `${card.value} ${SUITS[card.suit].name}`;

export function planSentence(duel, p) {
  const parts = [`${p.card.name} (${cardName(p.card)}) → ${LANE_NAMES[p.lane]}`];
  if (p.claim) {
    const owner = duel.rival.name.split(' ').slice(-1)[0];
    parts.push(`FLIPS ${owner}'s ${cardName(p.claim)} (+${p.claimPower} to YOU)`);
  }
  parts.push(...p.combos);
  parts.push(`DEAL ${p.deal}, TAKE ${p.take}`);
  return parts.join(' · ');
}

export function planLine(duel) {
  const r = previewClash(duel);
  const notes = r.lanes.flatMap((lane, i) => (lane.claims.length ? [`CLAIM at ${LANE_NAMES[i]}`] : []).concat(laneLabels(lane)));
  if (r.youRun) notes.push(comboLabel(r.youRun));
  return { text: [`Deal ${r.toFoe} · take ${r.toYou}`, ...notes.slice(0, 3)].join('  ·  '), result: r };
}
