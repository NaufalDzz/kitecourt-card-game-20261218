// The counter wheel in play: beating the facing card's suit adds power, and a
// strong enough counter flips the rival card and claims it onto your side.

import { COUNTER_BONUS } from '../core/game-config.js';
import { beats } from '../cards/suit-colour-and-shape.js';
import { cardPower } from '../cards/card-catalog.js';

function counterAmount(card, wind, mods) {
  const boon = mods ? mods.counterBonus[card.suit] : 0;
  return COUNTER_BONUS + boon + (wind.counterDelta || 0);
}

// Returns, per slot, who countered whom and which rival cards get claimed.
export function resolveCounters(lane, wind, mods) {
  const counters = [];
  const claims = [];
  const claimedUids = new Set();
  lane.you.forEach((card, slot) => {
    const facing = lane.foe[slot];
    if (!facing || !beats(card.suit, facing.suit)) return;
    const amount = counterAmount(card, wind, mods);
    counters.push({ side: 'you', slot, uid: card.uid, target: facing.uid, amount });
    const reach = cardPower(card) + amount + (card.ability === 'gild' ? 2 : 0);
    if (!wind.noClaim && reach >= cardPower(facing)) {
      claims.push({ slot, by: card.uid, card: facing });
      claimedUids.add(facing.uid);
    }
  });
  lane.foe.forEach((card, slot) => {
    const facing = lane.you[slot];
    if (claimedUids.has(card.uid) || !facing || !beats(card.suit, facing.suit)) return;
    const amount = COUNTER_BONUS + (wind.counterDelta || 0);
    counters.push({ side: 'foe', slot, uid: card.uid, target: facing.uid, amount });
  });
  return { counters, claims, claimedUids };
}

// The plain-English line shown on the counter wheel for a pairing.
export function counterLine(attackerSuit, defenderSuit, names) {
  return `${names[attackerSuit]} beats ${names[defenderSuit]} +${COUNTER_BONUS}`;
}

// Quick check used by hints and hand badges: would this card counter the slot it lands in?
export function wouldCounter(card, lane, slot) {
  const facing = lane.foe[slot];
  return Boolean(facing && beats(card.suit, facing.suit));
}

export function wouldClaim(card, lane, slot, wind, mods) {
  const facing = lane.foe[slot];
  if (!facing || facing.veiled || wind.noClaim || !beats(card.suit, facing.suit)) return false;
  const reach = cardPower(card) + counterAmount(card, wind, mods) + (card.ability === 'gild' ? 2 : 0);
  return reach >= cardPower(facing);
}
