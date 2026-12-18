// Live PLAN bar preview: projects a raised hand card into a lane via the real rules.

import { LANE_NAMES, SLOTS_PER_LANE } from '../core/game-config.js';
import { SUITS } from '../cards/suit-colour-and-shape.js';
import { resolveClash } from './clash-resolution.js';
import { sketch, previewClash } from './turn-plan-and-hint-preview.js';
import { comboLabel } from './multi-way-card-combos.js';
import { lethalTag } from './lethal-and-counter-detector.js';

const laneLabels = (l) => l.youCombos.map(comboLabel).concat(l.youFork ? [comboLabel(l.youFork)] : []);

export function cardPreview(duel, handIndex, laneIndex) {
  const card = duel.you.hand[handIndex];
  if (!card) return null;
  const table = sketch(duel);
  const before = resolveClash(table).lanes[laneIndex];
  table.lanes[laneIndex].you.push(card);
  const result = resolveClash(table);
  const lane = result.lanes[laneIndex];
  const claim = lane.claims.find((k) => k.by === card.uid);
  const row = claim ? lane.youRows.find((r) => r.card.uid === claim.card.uid) : null;
  const had = new Set(laneLabels(before));
  const cost = Math.max(1, card.cost - duel.mods.costCut[card.suit]);
  return {
    card, lane: laneIndex, youBefore: before.youPower, youAfter: lane.youPower, foeAfter: lane.foePower,
    claim: claim ? claim.card : null, claimPower: row ? row.power : 0,
    combos: laneLabels(lane).filter((l) => !had.has(l)),
    deal: result.toFoe, take: result.toYou,
    playable: cost <= duel.wind && duel.lanes[laneIndex].you.length < SLOTS_PER_LANE,
    result,
  };
}

export function bestLaneFor(duel, handIndex) {
  let best = { lane: 0, score: -Infinity };
  duel.lanes.forEach((_, i) => {
    const p = cardPreview(duel, handIndex, i);
    if (!p || !p.playable) return;
    const s = p.deal - p.take + (p.claim ? 2 : 0);
    if (s > best.score) best = { lane: i, score: s };
  });
  return best.lane;
}

const cn = (c) => `${c.value} ${SUITS[c.suit].name}`;

const shortCombo = (s) => s.replace('Squadron ', '').replace('Triad ', '').replace('Crosswind ', '');

export function planSentence(duel, p) {
  const parts = [`${cn(p.card)} → ${LANE_NAMES[p.lane]}`];
  if (p.claim) parts.push(`FLIPS ${cn(p.claim)} (+${p.claimPower})`);
  if (p.result.claimChain) parts.push(`${p.result.claimChain.label} (+${p.result.claimChain.bonusDmg})`);
  parts.push(...p.combos.slice(0, 3).map(shortCombo));
  parts.push(`${lethalTag(duel, p.result)}DEAL ${p.deal}, TAKE ${p.take}`);
  return parts.join(' · ');
}

export function planLine(duel) {
  const r = previewClash(duel);
  const notes = r.lanes.flatMap((l, i) => (l.claims.length ? [`CLAIM at ${LANE_NAMES[i]}`] : []).concat(laneLabels(l)));
  if (r.youRun) notes.push(comboLabel(r.youRun));
  return { text: [`Deal ${r.toFoe} · take ${r.toYou}`, ...notes.slice(0, 3)].join('  ·  '), result: r };
}
