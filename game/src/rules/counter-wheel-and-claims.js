// The counter wheel in play: beating the facing suit adds power and claims it.

import { COUNTER_BONUS } from '../core/game-config.js';
import { beats } from '../cards/suit-colour-and-shape.js';
import { cardPower } from '../cards/card-catalog.js';

const counterAmt = (c, w, m) => COUNTER_BONUS + (m ? m.counterBonus[c.suit] : 0) + (w.counterDelta || 0);

export function resolveCounters(lane, wind, mods, foeMods = null, reachBonus = 0) {
  const counters = [];
  const claims = [];
  const claimedUids = new Set();
  lane.you.forEach((c, slot) => {
    const f = lane.foe[slot];
    if (!f || !beats(c.suit, f.suit)) return;
    const amount = counterAmt(c, wind, mods);
    counters.push({ side: 'you', slot, uid: c.uid, target: f.uid, amount });
    if (!wind.noClaim && cardPower(c) + amount + reachBonus + (c.ability === 'gild' ? 2 : 0) >= cardPower(f)) {
      claims.push({ slot, by: c.uid, card: f });
      claimedUids.add(f.uid);
    }
  });
  lane.foe.forEach((c, slot) => {
    const f = lane.you[slot];
    if (claimedUids.has(c.uid) || !f || !beats(c.suit, f.suit)) return;
    counters.push({ side: 'foe', slot, uid: c.uid, target: f.uid, amount: counterAmt(c, wind, foeMods) });
  });
  return { counters, claims, claimedUids };
}

export const wouldCounter = (card, lane, slot) => Boolean(lane.foe[slot] && beats(card.suit, lane.foe[slot].suit));

export function wouldClaim(card, lane, slot, wind, mods, reachBonus = 0) {
  const f = lane.foe[slot];
  if (!f || f.veiled || wind.noClaim || !beats(card.suit, f.suit)) return false;
  return cardPower(card) + counterAmt(card, wind, mods) + reachBonus + (card.ability === 'gild' ? 2 : 0) >= cardPower(f);
}
