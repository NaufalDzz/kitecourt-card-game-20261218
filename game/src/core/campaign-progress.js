// Campaign progress across the 3-act, 18-rival trail: captain, boons, stars and saving.

import { RIVALS } from '../cards/coastal-rivals-roster.js';
import { modsFromBoons, offerBoons } from '../cards/campaign-boons.js';
import { withCaptain } from '../cards/sky-captains-and-archetypes.js';
import { hashString } from './seeded-rng.js';

const SAVE_KEY = 'kitecourt-campaign-v2';

export function newCampaign(seed = 1, captain = 'kestrel') {
  return { seed, captain, rivalIndex: 0, boons: [], stars: [], wins: 0, losses: 0, offer: null };
}

export function loadCampaign() {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    return raw ? { ...newCampaign(), ...JSON.parse(raw), offer: null } : newCampaign();
  } catch {
    return newCampaign();
  }
}

export function saveCampaign(campaign) {
  try {
    const { offer, ...rest } = campaign;
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(rest));
  } catch {
    // Storage can be unavailable (private mode); progress simply stays in memory.
  }
}

export function currentRival(campaign) {
  return RIVALS[Math.min(campaign.rivalIndex, RIVALS.length - 1)];
}

export function campaignMods(campaign) {
  return withCaptain(modsFromBoons(campaign.boons), campaign.captain);
}

export function duelSeed(campaign) {
  return hashString(`${campaign.seed}-${campaign.rivalIndex}-${campaign.losses}`);
}

// Stars: 1 for the win, +1 for finishing above half life, +1 for any Grand Sweep.
export function starsFor(duel) {
  let stars = 1;
  if (duel.you.life >= duel.you.maxLife / 2) stars += 1;
  if (duel.stats.sweeps > 0) stars += 1;
  return stars;
}

export function recordVictory(campaign, duel, rng) {
  campaign.stars[campaign.rivalIndex] = Math.max(campaign.stars[campaign.rivalIndex] || 0, starsFor(duel));
  campaign.wins += 1;
  campaign.offer = offerBoons(rng, campaign.boons);
  return campaign.offer;
}

export function chooseBoon(campaign, index) {
  const boon = campaign.offer && campaign.offer[index];
  if (!boon) return null;
  campaign.boons.push(boon.id);
  campaign.offer = null;
  campaign.rivalIndex = Math.min(RIVALS.length, campaign.rivalIndex + 1);
  saveCampaign(campaign);
  return boon;
}

export function recordDefeat(campaign) {
  campaign.losses += 1;
  saveCampaign(campaign);
}

export function campaignComplete(campaign) {
  return campaign.rivalIndex >= RIVALS.length;
}
