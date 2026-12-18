// KITECOURT entry: canvas boot, input routing, clash choreography and screens.

import { makeRng, dailySeed, hashString } from './core/seeded-rng.js';
import { bindInput, onAction, clearRegions } from './core/input-controls.js';
import { createDuel, startRound, undo, gambit, outcome } from './core/duel-state.js';
import {
  loadCampaign, currentRival, campaignMods, duelSeed, recordVictory, chooseBoon,
  recordDefeat, starsFor, campaignComplete, newCampaign,
} from './core/campaign-progress.js';
import { RIVALS } from './cards/coastal-rivals-roster.js';
import { emptyMods } from './cards/campaign-boons.js';
import { withCaptain, nextCaptain } from './cards/sky-captains-and-archetypes.js';
import { bestPlay, hintText } from './rules/turn-plan-and-hint-preview.js';
import { updateFlights, clearFlights } from './feel/cards-slide-flip-and-snap.js';
import { playWithFlight, revealClash } from './feel/clash-reveal-choreography.js';
import { markDealt, resetDeal } from './feel/dealt-hand-with-weight.js';
import { startSpringBack, clearSprings } from './feel/drag-card-or-spring-back.js';
import { isHitstopped, resetImpact } from './feel/impact-hitstop-and-screen-shake.js';
import { spawnPop } from './feel/floating-damage-and-claim-popups.js';
import { shouldCommitClash, clearClashGuard } from './feel/clash-commit-guard.js';
import { unlockAudio, sfx, toggleMute } from './feel/table-audio-synth.js';
import { setupCanvas } from './stage/canvas-and-paint-kit.js';
import { loadArtAtlases } from './stage/painted-art-atlas.js';
import { drawTitleScreen } from './ui/title-screen-view.js';
import { drawTableScreen } from './ui/table-screen-view.js';
import { drawVictoryScreen } from './ui/victory-flourish-screen.js';
import { drawDefeatScreen } from './ui/defeat-autopsy-screen.js';
import { drawCodex, drawRules, codexAction } from './ui/codex-and-rules-drawer.js';
import { stageShot } from './ui/shot-staging.js';

const canvas = document.getElementById('table');
const ctx = setupCanvas(canvas);
const params = new URLSearchParams(window.location.search);
const DIFFS = ['easy', 'normal', 'hard'];

const app = {
  screen: 'title', overlay: null, duel: null, campaign: loadCampaign(), difficulty: 'normal',
  mode: 'campaign', selected: -1, hint: null, pops: [], muted: false, revealing: false,
  codex: { suit: 'all', page: 0, gilded: false }, picked: -1, frozen: false, frozenT: 0, clashGuard: null,
};

function startDuel(mode) {
  app.mode = mode;
  let rival = currentRival(app.campaign);
  let seed = duelSeed(app.campaign);
  let mods = campaignMods(app.campaign);
  if (mode !== 'campaign') {
    seed = mode === 'daily' ? dailySeed().seed : hashString(`quick-${Date.now()}`);
    rival = makeRng(seed).pick(RIVALS);
    mods = withCaptain(emptyMods(), app.campaign.captain);
  } else if (campaignComplete(app.campaign)) {
    app.campaign = newCampaign(app.campaign.seed + 1, app.campaign.captain);
  }
  const difficulty = mode === 'quick' ? app.difficulty : 'normal';
  app.duel = createDuel({ rival, mods, seed, mode, difficulty, captain: app.campaign.captain });
  Object.assign(app, { screen: 'table', selected: -1, hint: null, clashGuard: null });
  resetDeal();
  clearFlights();
  clearSprings();
  resetImpact();
  markDealt(app.duel.you.hand, performance.now());
  sfx('deal');
}

function nextRound() {
  const duel = app.duel;
  const end = outcome(duel);
  if (end === 'victory') {
    if (duel.mode === 'campaign') recordVictory(app.campaign, duel, makeRng(duel.seed + 7));
    Object.assign(app, { picked: -1, stars: starsFor(duel), screen: 'victory' });
    return sfx('gong');
  }
  if (end === 'defeat') {
    if (duel.mode === 'campaign') recordDefeat(app.campaign);
    app.screen = 'defeat';
    return sfx('lose');
  }
  const had = new Set(duel.you.hand.map((c) => c.uid));
  startRound(duel);
  clearFlights();
  markDealt(duel.you.hand.filter((c) => !had.has(c.uid)), performance.now());
  return sfx('deal');
}

function confirmTable() {
  if (app.duel.phase === 'plan') {
    if (shouldCommitClash(app, app.duel, performance.now())) revealClash(app);
    else sfx('click');
  } else if (!app.revealing) nextRound();
}

function triggerGambit(id) {
  const lane = app.duel.lanes.findIndex((l) => l.you.length > 0);
  const res = gambit(app.duel, id, lane >= 0 ? lane : 0);
  if (!res) return sfx('click');
  clearClashGuard(app);
  spawnPop(app, { text: res.text, x: 484, y: 260, size: 28 }, performance.now());
  return sfx(id === 'peek' ? 'flip' : 'bell');
}

function showHint() {
  const plan = bestPlay(app.duel);
  app.hint = { moves: plan.moves, text: hintText(plan) };
  sfx('click');
}

const TABLE = {
  card: (i) => { app.selected = app.selected === i ? -1 : i; sfx('click'); },
  lane: (i) => app.selected >= 0 && playWithFlight(app, app.selected, i),
  drop: (d) => playWithFlight(app, d.hand, d.lane),
  'drag-cancel': (d) => startSpringBack(app.duel.you.hand[d.hand], d.x, d.y, 0, performance.now()),
  clash: confirmTable,
  confirm: confirmTable,
  hint: showHint,
  undo: () => { clearClashGuard(app); return undo(app.duel) && sfx('slide'); },
  peek: () => triggerGambit('peek'),
  gambit: (id) => triggerGambit(id),
  'gambit-gust': () => triggerGambit('gust'),
  'gambit-reach': () => triggerGambit('reach'),
  back: () => { app.screen = 'title'; },
};

function handle(action, data) {
  if (action === 'mute') app.muted = toggleMute();
  if (action === 'gesture' || action === 'mute') return unlockAudio();
  if (action === 'codex' || action === 'rules') {
    app.overlay = app.overlay === action ? null : action;
    return null;
  }
  if (app.overlay) return codexAction(app, action, data);
  if (app.screen === 'title') return handleTitle(action, data);
  if (app.screen === 'table') {
    if (action.startsWith('lane-')) return TABLE.lane(Number(action.slice(5)));
    return TABLE[action] ? TABLE[action](data) : null;
  }
  if (app.screen === 'victory') return handleVictory(action, data);
  if (action === 'confirm' || action === 'clash') startDuel(app.mode);
  if (action === 'back') app.screen = 'title';
  return null;
}

function handleTitle(action, data) {
  if (action === 'campaign' || action === 'confirm') startDuel('campaign');
  if (action === 'quick' || action === 'lane-0') startDuel('quick');
  if (action === 'daily') startDuel('daily');
  if (action === 'difficulty') app.difficulty = DIFFS[(DIFFS.indexOf(app.difficulty) + 1) % 3];
  if (action === 'captain') app.campaign.captain = data;
  if (action === 'lane-1') app.campaign.captain = nextCaptain(app.campaign.captain);
}

function handleVictory(action, data) {
  if (action === 'boon' || (action === 'card' && data < 3)) {
    app.picked = data;
    return sfx('click');
  }
  if (action === 'back') app.screen = 'title';
  if (action !== 'confirm' && action !== 'clash') return null;
  if (app.duel.mode === 'campaign' && app.campaign.offer) chooseBoon(app.campaign, Math.max(0, app.picked));
  return startDuel(app.duel.mode);
}

function frame(t) {
  const now = app.frozen ? app.frozenT : t;
  if (app.frozen || !isHitstopped(now)) updateFlights(now);
  clearRegions();
  if (app.screen === 'title') drawTitleScreen(ctx, app, now);
  else if (app.screen === 'table') drawTableScreen(ctx, app, now);
  else if (app.screen === 'victory') drawVictoryScreen(ctx, app.duel, app.duel.mode === 'campaign' ? app.campaign : null, app.stars, now, app.picked);
  else drawDefeatScreen(ctx, app.duel, now);
  if (app.overlay === 'codex') drawCodex(ctx, app.codex);
  if (app.overlay === 'rules') drawRules(ctx);
  if (!app.frozen) requestAnimationFrame(frame);
}

window.__kc = {
  app,
  debugState: () => ({
    screen: app.screen, playerLife: app.duel?.you.life, rivalLife: app.duel?.foe.life,
    rival: app.duel?.rival.name, hand: app.duel?.you.hand.map((c) => `${c.value} ${c.suit}`),
    lanes: app.duel?.lanes.map((l) => ({ you: l.you.length, foe: l.foe.length })),
    offer: app.campaign.offer?.map((b) => b.name),
  }),
};

bindInput(canvas);
onAction(handle);
loadArtAtlases().then(() => {
  if (!params.get('shot')) return requestAnimationFrame(frame);
  stageShot(app, params.get('shot'), Number(params.get('seed') || 1));
  app.frozen = true;
  frame(app.frozenT);
  document.body.dataset.ready = '1';
  return null;
});
