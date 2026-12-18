// Campaign progress across the 3-act, 18-rival trail: captain, boons, stars and 24 Feats.

import { RIVALS } from '../cards/coastal-rivals-roster.js';
import { modsFromBoons, offerBoons } from '../cards/campaign-boons.js';
import { withCaptain } from '../cards/sky-captains-and-archetypes.js';
import { hashString } from './seeded-rng.js';

const SAVE_KEY = 'kitecourt-campaign-v3';

export const FEATS = [
  'First Claim', 'Double Chain', 'Triple Chain', 'Grand Sweep', 'Squadron Master', 'Twin Echoes',
  'Wind Runner', 'Crosswind Ace', 'Triad Volley', 'High Crown', 'Low Draft', 'Four Winds',
  'Gilded Wing', 'Flawless Duel', 'Pier Champion', 'Roof Champion', 'Spire Crown', 'Seal Tactician',
  'Gust Master', 'Long Reach', 'Quick Victory', 'Heavy Hitter', 'Adaptive Counter', 'Sky Legend',
];

export const newCampaign = (seed = 1, captain = 'kestrel') => ({
  seed, captain, rivalIndex: 0, boons: [], stars: [], wins: 0, losses: 0, offer: null,
});

export function loadCampaign() {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    return raw ? { ...newCampaign(), ...JSON.parse(raw), offer: null } : newCampaign();
  } catch { return newCampaign(); }
}

export function saveCampaign(campaign) {
  try {
    const { offer, ...rest } = campaign;
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(rest));
  } catch { /* ignore */ }
}

export const currentRival = (c) => RIVALS[Math.min(c.rivalIndex, RIVALS.length - 1)];
export const campaignMods = (c) => withCaptain(modsFromBoons(c.boons), c.captain);
export const duelSeed = (c) => hashString(`${c.seed}-${c.rivalIndex}-${c.losses}`);
export const campaignComplete = (c) => c.rivalIndex >= RIVALS.length;

export function starsFor(duel) {
  return 1 + (duel.you.life >= duel.you.maxLife / 2 ? 1 : 0) + (duel.stats.sweeps > 0 ? 1 : 0);
}

export function recordVictory(campaign, duel, rng) {
  campaign.stars[campaign.rivalIndex] = Math.max(campaign.stars[campaign.rivalIndex] || 0, starsFor(duel));
  campaign.wins += 1;
  campaign.offer = offerBoons(rng, campaign.boons);
  return campaign.offer;
}

export function chooseBoon(campaign, index) {
  const boon = campaign.offer?.[index];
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
