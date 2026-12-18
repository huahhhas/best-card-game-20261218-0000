// Emberfall Duel — match state and the seeded shuffle. One plain object holds the whole duel,
// so the renderer and the AI always read the same truth.

import { DECK_RECIPE } from './cards.js';

export const MAX_HP = 30;
export const HAND_LIMIT = 7;

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

function shuffledDeck(rng) {
  const deck = [...DECK_RECIPE];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function makeDuelist(name, title, rng) {
  return {
    name, title, hp: MAX_HP, maxHp: MAX_HP, shield: 0, burn: 0,
    energy: 0, maxEnergy: 3, deck: shuffledDeck(rng), hand: [], discard: [],
    frozen: 0, // energy stolen by Frostbite, applied at the next refill
  };
}

export function newMatch(seed, difficulty) {
  const rng = makeRng(seed);
  const hero = makeDuelist('You', 'the Emberfall challenger', rng);
  const foe = makeDuelist('Cinder Warden', 'keeper of the ash gate', rng);
  if (difficulty === 'nightmare') { foe.hp = foe.maxHp = 36; }
  if (difficulty === 'apprentice') { foe.hp = foe.maxHp = 26; }
  const state = {
    screen: 'title', difficulty, seed, rng,
    hero, foe, round: 1, turn: 'hero', busy: false, over: null,
    lastHeroCard: null, lastFoeCard: null,
    resonanceEl: null, resonanceCount: 0, // same-element chain this turn
    log: [], selected: 0,
    stats: { heroDamage: 0, foeDamage: 0, cardsPlayed: 0, biggestHit: 0, bestChain: 0 },
    wins: 0, losses: 0,
  };
  drawCards(state, hero, 5);
  drawCards(state, foe, 5);
  return state;
}

export function drawCards(state, who, n) {
  let drawn = 0;
  for (let i = 0; i < n; i++) {
    if (who.hand.length >= HAND_LIMIT) break;
    if (who.deck.length === 0) { // reshuffle the discard pile, fatigue never ends a duel early
      who.deck = who.discard; who.discard = [];
      for (let k = who.deck.length - 1; k > 0; k--) {
        const j = Math.floor(state.rng() * (k + 1));
        [who.deck[k], who.deck[j]] = [who.deck[j], who.deck[k]];
      }
      if (who.deck.length === 0) break;
    }
    who.hand.push(who.deck.pop());
    drawn++;
  }
  return drawn;
}

export function pushLog(state, html) {
  state.log.unshift(html);
  if (state.log.length > 9) state.log.length = 9;
}
