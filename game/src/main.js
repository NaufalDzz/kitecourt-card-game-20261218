// KITECOURT entry: boots the canvas, routes input to actions, runs the clash
// reveal animation and switches between title, table, victory and defeat.

import { makeRng, dailySeed, hashString } from './core/seeded-rng.js';
import { bindInput, onAction, clearRegions } from './core/input-controls.js';
import { createDuel, startRound, undo, peek, outcome } from './core/duel-state.js';
import {
  loadCampaign, currentRival, campaignMods, duelSeed, recordVictory, chooseBoon, recordDefeat,
  starsFor, campaignComplete, newCampaign,
} from './core/campaign-progress.js';
import { RIVALS, emptyMods } from './cards/campaign-rivals-and-boons.js';
import { bestPlay, hintText } from './rules/turn-plan-and-hint-preview.js';
import { updateFlights, clearFlights } from './feel/cards-slide-flip-and-snap.js';
import { playWithFlight, revealClash } from './feel/clash-reveal-choreography.js';
import { markDealt, resetDeal } from './feel/dealt-hand-with-weight.js';
import { unlockAudio, sfx, toggleMute } from './feel/table-audio-synth.js';
import { setupCanvas } from './stage/table-scene-canvas.js';
import { drawTitleScreen } from './ui/title-screen-view.js';
import { drawTableScreen } from './ui/table-screen-view.js';
import { drawVictoryScreen } from './ui/victory-flourish-screen.js';
import { drawDefeatScreen } from './ui/defeat-autopsy-screen.js';
import { drawCodex, drawRules, codexPages } from './ui/codex-and-rules-drawer.js';
import { stageShot } from './ui/shot-staging.js';

const canvas = document.getElementById('table');
const ctx = setupCanvas(canvas);
const params = new URLSearchParams(window.location.search);
const DIFFS = ['easy', 'normal', 'hard'];

const app = {
  screen: 'title', overlay: null, duel: null, campaign: loadCampaign(), difficulty: 'normal',
  mode: 'campaign', selected: -1, hint: null, pops: [], muted: false, revealing: false,
  codex: { suit: 'all', page: 0, gilded: false }, picked: -1, frozen: false, frozenT: 0,
};

function startDuel(mode) {
  app.mode = mode;
  let rival = currentRival(app.campaign);
  let seed = duelSeed(app.campaign);
  let mods = campaignMods(app.campaign);
  if (mode !== 'campaign') {
    const daily = dailySeed();
    seed = mode === 'daily' ? daily.seed : hashString(`quick-${Date.now()}`);
    rival = makeRng(seed).pick(RIVALS);
    mods = emptyMods();
  }
  if (mode === 'campaign' && campaignComplete(app.campaign)) app.campaign = newCampaign(app.campaign.seed + 1);
  app.duel = createDuel({ rival, mods, seed, mode, difficulty: mode === 'quick' ? app.difficulty : 'normal' });
  app.screen = 'table';
  app.selected = -1;
  app.hint = null;
  resetDeal();
  clearFlights();
  markDealt(app.duel.you.hand, performance.now());
  sfx('deal');
}

function play(handIndex, lane) {
  return playWithFlight(app, handIndex, lane);
}

function doClash() {
  return revealClash(app);
}

function nextRound() {
  const duel = app.duel;
  const end = outcome(duel);
  if (end === 'victory') {
    app.picked = -1;
    if (duel.mode === 'campaign') recordVictory(app.campaign, duel, makeRng(duel.seed + 7));
    app.stars = starsFor(duel);
    app.screen = 'victory';
    sfx('gong');
    return;
  }
  if (end === 'defeat') {
    if (duel.mode === 'campaign') recordDefeat(app.campaign);
    app.screen = 'defeat';
    sfx('lose');
    return;
  }
  const had = new Set(duel.you.hand.map((c) => c.uid));
  startRound(duel);
  clearFlights();
  markDealt(duel.you.hand.filter((c) => !had.has(c.uid)), performance.now());
  sfx('deal');
}

function selectCard(i) {
  app.selected = app.selected === i ? -1 : i;
  sfx('click');
}

function confirmTable() {
  if (app.duel.phase === 'plan') doClash();
  else if (!app.revealing) nextRound();
}

function showHint() {
  const plan = bestPlay(app.duel);
  app.hint = { moves: plan.moves, text: hintText(plan) };
  sfx('click');
}

const TABLE = {
  card: selectCard,
  lane: (i) => app.selected >= 0 && play(app.selected, i),
  drop: (d) => play(d.hand, d.lane),
  clash: confirmTable,
  confirm: confirmTable,
  hint: showHint,
  undo: () => undo(app.duel) && sfx('slide'),
  peek: () => peek(app.duel) && sfx('flip'),
  back: () => {
    app.screen = 'title';
  },
};

function toggleOverlay(name) {
  app.overlay = app.overlay === name ? null : name;
}

function handle(action, data) {
  if (action === 'gesture') return unlockAudio();
  if (action === 'mute') {
    app.muted = toggleMute();
    return null;
  }
  if (action === 'codex' || action === 'rules') return toggleOverlay(action);
  if (app.overlay) return handleOverlay(action, data);
  if (app.screen === 'title') return handleTitle(action);
  if (app.screen === 'table') {
    if (action.startsWith('lane-')) return TABLE.lane(Number(action.slice(5)));
    return TABLE[action] ? TABLE[action](data) : null;
  }
  if (app.screen === 'victory') return handleVictory(action, data);
  if (action === 'confirm' || action === 'clash') startDuel(app.mode);
  if (action === 'back') app.screen = 'title';
  return null;
}

function handleTitle(action) {
  if (action === 'campaign' || action === 'confirm') startDuel('campaign');
  if (action === 'quick' || action === 'lane-0') startDuel('quick');
  if (action === 'daily') startDuel('daily');
  if (action === 'difficulty') app.difficulty = DIFFS[(DIFFS.indexOf(app.difficulty) + 1) % 3];
}

function handleVictory(action, data) {
  const offer = app.campaign.offer;
  if (action === 'boon' || (action === 'card' && data < 3)) {
    app.picked = data;
    sfx('click');
    return;
  }
  if (action === 'back') {
    app.screen = 'title';
    return;
  }
  if (action !== 'confirm' && action !== 'clash') return;
  if (app.duel.mode === 'campaign' && offer) chooseBoon(app.campaign, Math.max(0, app.picked));
  startDuel(app.duel.mode);
}

function handleOverlay(action, data) {
  const c = app.codex;
  if (action === 'back') app.overlay = null;
  if (action === 'codex-suit') Object.assign(c, { suit: data, page: 0 });
  if (action === 'codex-gild') c.gilded = !c.gilded;
  if (action === 'next') c.page = (c.page + 1) % codexPages(c);
  if (action === 'prev') c.page = (c.page + codexPages(c) - 1) % codexPages(c);
}

function frame(t) {
  const now = app.frozen ? app.frozenT : t;
  updateFlights(now);
  clearRegions();
  if (app.screen === 'title') drawTitleScreen(ctx, app, now);
  else if (app.screen === 'table') drawTableScreen(ctx, app, now);
  else if (app.screen === 'victory') {
    const campaign = app.duel.mode === 'campaign' ? app.campaign : null;
    drawVictoryScreen(ctx, app.duel, campaign, app.stars, now, app.picked);
  } else drawDefeatScreen(ctx, app.duel, now);
  if (app.overlay === 'codex') drawCodex(ctx, app.codex);
  if (app.overlay === 'rules') drawRules(ctx);
  if (!app.frozen) requestAnimationFrame(frame);
}

window.__kc = {
  app,
  debugState: () => ({
    screen: app.screen,
    playerLife: app.duel ? app.duel.you.life : null,
    rivalLife: app.duel ? app.duel.foe.life : null,
    hand: app.duel ? app.duel.you.hand.map((c) => `${c.value}${c.suit}`) : [],
    lanes: app.duel ? app.duel.lanes.map((l) => ({ you: l.you.length, foe: l.foe.length })) : [],
    lastCombos: app.duel && app.duel.result ? app.duel.result.lanes.flatMap((l) => l.youCombos.map((c) => c.name)) : [],
  }),
};

bindInput(canvas);
onAction(handle);
if (params.get('shot')) {
  stageShot(app, params.get('shot'), Number(params.get('seed') || 1));
  app.frozen = true;
  frame(app.frozenT);
  document.body.dataset.ready = '1';
} else {
  requestAnimationFrame(frame);
}
