// Emberfall Duel — entry point: screens, mouse + keyboard input, turn flow with the Warden AI,
// event animation (floating numbers, bursts, sound), and staged states for screenshots (?shot=).

import { cardById } from './cards.js';
import { newMatch, pushLog } from './state.js';
import { playCard, beginTurn, canPlay } from './rules.js';
import { chooseAiCard } from './ai.js';
import { renderTitle, renderDuel, renderEnd } from './render.js';
import { sfx, toggleMute, muted } from './sound.js';
import { startAmbientEmbers, burst, healSparkle, shieldRing, victoryRain, floatText, shakeStage } from './fx.js';

const app = document.getElementById('app');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || (Date.now() % 1000000000);

let state = newMatch(seed, 'warden');
state.muted = muted; state.banner = null;
let matchCount = 0;

function fitStage() {
  const s = Math.min(innerWidth / 1280, innerHeight / 720);
  document.getElementById('stage').style.transform = `scale(${s})`;
}
addEventListener('resize', fitStage); fitStage();
startAmbientEmbers();

function render() {
  state.muted = muted;
  app.innerHTML = state.screen === 'title' ? renderTitle(state)
    : state.screen === 'end' ? renderEnd(state) : renderDuel(state);
  status.textContent = state.screen === 'duel'
    ? `Round ${state.round}. You ${state.hero.hp} HP, Warden ${state.foe.hp} HP.` : state.screen;
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const panelPos = (who) => (who === state.foe ? [156, 118] : [156, 592]);

function animateEvents(events) {
  for (const e of events) {
    const [x, y] = e.who ? panelPos(e.who) : [640, 330];
    if (e.type === 'damage') {
      floatText(x, y, `-${e.amount}`, '#ff8a5c', e.amount >= 8 ? 58 : 42);
      burst(x, y); sfx.hit(e.amount >= 8);
      if (e.amount >= 8) shakeStage();
    } else if (e.type === 'shield-soak') { floatText(x, y - 34, `SHIELD -${e.amount}`, '#bfe3ff', 26); shieldRing(x, y); }
    else if (e.type === 'heal') { floatText(x, y, `+${e.amount} HP`, '#8df0b4', 40); healSparkle(x, y); sfx.heal(); }
    else if (e.type === 'shield') { floatText(x, y, `+${e.amount} SHIELD`, '#bfe3ff', 34); shieldRing(x, y); sfx.shield(); }
    else if (e.type === 'burn-applied') { floatText(x, y - 40, `BURN ${e.amount}`, '#ffb35c', 32); sfx.burn(); }
    else if (e.type === 'freeze') { floatText(x, y - 40, 'FROZEN -1 ENERGY', '#aee6ff', 28); }
    else if (e.type === 'energy') { floatText(x, y - 40, '+1 ENERGY', '#ffd23c', 30); }
    else if (e.type === 'draw') { sfx.draw(); }
    else if (e.type === 'played') {
      sfx.play();
      if (e.bonus > 0) floatText(640, 300, `RESONANCE +${e.bonus}!`, '#ffd23c', 44);
    }
  }
}

async function finishIfOver() {
  if (!state.over) return false;
  state.busy = true; render();
  await wait(1100);
  if (state.over === 'win') { state.wins++; sfx.win(); victoryRain(); }
  else { state.losses++; sfx.loss(); }
  state.screen = 'end'; state.busy = false; render();
  return true;
}

async function heroPlay(index) {
  if (state.screen !== 'duel' || state.busy || state.turn !== 'hero' || state.over) return;
  const card = cardById(state.hero.hand[index]);
  if (!card || !canPlay(state, state.hero, card)) {
    floatText(640, 470, 'NOT ENOUGH ENERGY', '#ff9a6b', 30);
    return;
  }
  state.busy = true;
  const events = playCard(state, state.hero, index);
  state.selected = Math.min(state.selected, Math.max(0, state.hero.hand.length - 1));
  render(); animateEvents(events);
  await wait(520);
  state.busy = false;
  if (await finishIfOver()) return;
  render();
}

async function endHeroTurn() {
  if (state.screen !== 'duel' || state.busy || state.turn !== 'hero' || state.over) return;
  state.busy = true; state.turn = 'foe'; state.banner = "WARDEN'S TURN";
  pushLog(state, '<b>You</b> end your turn.');
  render(); sfx.turn();
  await wait(750);
  state.banner = null;
  animateEvents(beginTurn(state, state.foe));
  render();
  if (await finishIfOver()) return;
  // The Warden plays one card at a time so every choice can be read and countered.
  for (;;) {
    await wait(880);
    const idx = chooseAiCard(state);
    if (idx < 0 || state.over) break;
    const events = playCard(state, state.foe, idx);
    render(); animateEvents(events);
    if (await finishIfOver()) return;
  }
  state.round++;
  state.turn = 'hero'; state.banner = 'YOUR TURN';
  animateEvents(beginTurn(state, state.hero));
  render(); sfx.turn();
  await wait(700);
  state.banner = null; state.busy = false;
  if (await finishIfOver()) return;
  render();
}

function startDuel(difficulty = state.difficulty) {
  const wins = state.wins, losses = state.losses;
  state = newMatch(seed + (++matchCount) * 7919, difficulty);
  state.wins = wins; state.losses = losses;
  state.screen = 'duel'; state.banner = null;
  state.hero.energy = state.hero.maxEnergy = 3;
  pushLog(state, 'The Warden shuffles ash into the deck. <b>Your move.</b>');
  render(); sfx.deal();
}

function toTitle() {
  const wins = state.wins, losses = state.losses, diff = state.difficulty;
  state = newMatch(seed, diff);
  state.wins = wins; state.losses = losses; state.screen = 'title'; state.banner = null;
  render();
}

// ---- input: clicks (delegated, survives re-renders) ----
app.addEventListener('click', (ev) => {
  const diffBtn = ev.target.closest('[data-diff]');
  if (diffBtn) { state.difficulty = diffBtn.dataset.diff; render(); return; }
  const cardEl = ev.target.closest('[data-hand-index]');
  if (cardEl) { heroPlay(Number(cardEl.dataset.handIndex)); return; }
  switch (ev.target.closest('button')?.id) {
    case 'start-btn': startDuel(); break;
    case 'end-turn': endHeroTurn(); break;
    case 'rematch-btn': startDuel(); break;
    case 'title-btn': case 'quit-btn': toTitle(); break;
    case 'mute-btn': toggleMute(); render(); break;
  }
});

// ---- input: keyboard ----
addEventListener('keydown', (ev) => {
  const key = ev.key.toLowerCase();
  if (key === 'm') { toggleMute(); render(); return; }
  if (state.screen === 'title') {
    if (key === 'enter' || key === ' ') { ev.preventDefault(); startDuel(); }
    return;
  }
  if (state.screen === 'end') {
    if (key === 'enter' || key === 'r') startDuel();
    if (key === 'escape') toTitle();
    return;
  }
  if (key === 'escape') { toTitle(); return; }
  if (key === 'r') { startDuel(); return; }
  if (state.busy || state.turn !== 'hero') return;
  if (/^[1-7]$/.test(key)) heroPlay(Number(key) - 1);
  else if (key === 'arrowleft') { state.selected = Math.max(0, state.selected - 1); render(); }
  else if (key === 'arrowright') { state.selected = Math.min(state.hero.hand.length - 1, state.selected + 1); render(); }
  else if (key === 'enter') heroPlay(state.selected);
  else if (key === 'e' || key === ' ') { ev.preventDefault(); endHeroTurn(); }
});

// ---- staged states for screenshots: real renders of this same code, set up mid-duel ----
function stageShot(kind) {
  document.body.classList.add('shot');
  if (kind === 'title') { state.screen = 'title'; render(); return; }
  startDuel('warden');
  const { hero, foe } = state;
  if (kind === 'cover') {
    state.round = 4; state.turn = 'hero'; state.selected = 99;
    hero.hp = 24; hero.shield = 6; hero.energy = 3; hero.maxEnergy = 5;
    hero.hand = ['flame-lance', 'ember-brand', 'moonwell', 'granite-skin', 'storm-herald'];
    hero.deck = hero.deck.slice(0, 14); hero.discard = ['cinder-bolt', 'oak-ward', 'gust-step'];
    foe.hp = 17; foe.shield = 4; foe.burn = 3; foe.energy = 1; foe.maxEnergy = 5;
    foe.hand = foe.hand.slice(0, 5); foe.deck = foe.deck.slice(0, 13);
    foe.discard = ['frostbite', 'thorn-seed'];
    state.lastHeroCard = 'cinder-bolt'; state.lastFoeCard = 'frostbite';
    state.resonanceEl = 'ember'; state.resonanceCount = 2;
    state.wins = 2; state.losses = 1;
    state.log = [
      '<b>You</b> played <b>Cinder Bolt</b>. <span class="dmg">-4 HP</span> <span class="good">Resonance +2!</span>',
      '<b>Warden</b> played <b>Frostbite</b>. <span class="dmg">-3 HP</span>',
      '<b>You</b> played <b>Ember Brand</b>. <span class="dmg">-1 HP</span>',
      '<b>Warden</b> burns for <span class="dmg">3</span>.',
      '<b>You</b> played <b>Oak Ward</b>.',
    ];
  } else if (kind === 'win' || kind === 'loss') {
    state.round = 7; state.over = kind;
    hero.hp = kind === 'win' ? 14 : 0; foe.hp = kind === 'win' ? 0 : 9;
    state.stats = { heroDamage: 34, foeDamage: 25, cardsPlayed: 17, biggestHit: 14, bestChain: 3 };
    state.wins = kind === 'win' ? 3 : 2; state.losses = kind === 'win' ? 1 : 2;
    state.screen = 'end';
  }
  render();
}

const shot = params.get('shot');
if (shot) stageShot(shot); else render();
