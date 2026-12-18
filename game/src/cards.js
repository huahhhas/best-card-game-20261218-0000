// Emberfall Duel — the card pool: five elements, each with its own colour, shape and job.
// Ember strikes, Tide heals and draws, Stone shields, Thorn burns over time, Gale bends tempo.

export const ELEMENTS = {
  ember: { name: 'EMBER', color: '#e04a1a', art: 'linear-gradient(160deg,#ffb35c,#e04a1a 62%,#7a1c08)' },
  tide:  { name: 'TIDE',  color: '#1478c8', art: 'linear-gradient(160deg,#7dd8f0,#1478c8 62%,#0a3468)' },
  stone: { name: 'STONE', color: '#7a5a28', art: 'linear-gradient(160deg,#d8b878,#8a6a34 62%,#46340f)' },
  thorn: { name: 'THORN', color: '#2e8b3a', art: 'linear-gradient(160deg,#a8e063,#2e8b3a 62%,#12471c)' },
  gale:  { name: 'GALE',  color: '#7a3cc8', art: 'linear-gradient(160deg,#d8a8ff,#7a3cc8 62%,#341060)' },
};

// kind: hit | shield | heal | burn | draw | energy | drain | pierce | nova
// power is the big readable number on the card; text is what it does, in one breath.
export const CARD_POOL = [
  { id: 'spark-jab',    name: 'Spark Jab',     el: 'ember', cost: 0, power: 2, kind: 'hit',    rarity: 'COMMON', text: 'Deal <b>2 damage</b>.' },
  { id: 'cinder-bolt',  name: 'Cinder Bolt',   el: 'ember', cost: 1, power: 4, kind: 'hit',    rarity: 'COMMON', text: 'Deal <b>4 damage</b>.' },
  { id: 'flame-lance',  name: 'Flame Lance',   el: 'ember', cost: 2, power: 7, kind: 'hit',    rarity: 'RARE',   text: 'Deal <b>7 damage</b>.' },
  { id: 'meteor-fall',  name: 'Meteor Fall',   el: 'ember', cost: 4, power: 12, kind: 'hit',   rarity: 'EPIC',   text: 'Deal <b>12 damage</b>.' },
  { id: 'ember-brand',  name: 'Ember Brand',   el: 'ember', cost: 1, power: 3, kind: 'burn',   rarity: 'COMMON', text: 'Deal 1, apply <b>Burn 3</b>.' },
  { id: 'pyre-heart',   name: 'Pyre Heart',    el: 'ember', cost: 3, power: 5, kind: 'nova',   rarity: 'EPIC',   text: 'Deal <b>5</b>. Burn ticks <b>+3</b> now.' },

  { id: 'tide-mend',    name: 'Tide Mend',     el: 'tide',  cost: 1, power: 5, kind: 'heal',   rarity: 'COMMON', text: 'Heal <b>5 HP</b>.' },
  { id: 'deep-current', name: 'Deep Current',  el: 'tide',  cost: 1, power: 2, kind: 'draw',   rarity: 'COMMON', text: 'Draw <b>2 cards</b>.' },
  { id: 'moonwell',     name: 'Moonwell',      el: 'tide',  cost: 2, power: 8, kind: 'heal',   rarity: 'RARE',   text: 'Heal <b>8 HP</b>, draw 1.' },
  { id: 'undertow',     name: 'Undertow',      el: 'tide',  cost: 2, power: 4, kind: 'drain',  rarity: 'RARE',   text: 'Deal <b>4</b>, heal <b>4</b>.' },
  { id: 'frostbite',    name: 'Frostbite',     el: 'tide',  cost: 2, power: 3, kind: 'freeze', rarity: 'RARE',   text: 'Deal <b>3</b>. Foe loses <b>1 energy</b>.' },

  { id: 'oak-ward',     name: 'Oak Ward',      el: 'stone', cost: 1, power: 6, kind: 'shield', rarity: 'COMMON', text: 'Gain <b>6 Shield</b>.' },
  { id: 'granite-skin', name: 'Granite Skin',  el: 'stone', cost: 2, power: 10, kind: 'shield', rarity: 'RARE',  text: 'Gain <b>10 Shield</b>.' },
  { id: 'quake-fist',   name: 'Quake Fist',    el: 'stone', cost: 3, power: 8, kind: 'pierce', rarity: 'RARE',   text: 'Deal <b>8</b>, ignores Shield.' },
  { id: 'bulwark',      name: 'Bulwark Oath',  el: 'stone', cost: 2, power: 5, kind: 'bulwark', rarity: 'RARE',  text: 'Gain <b>5 Shield</b>, heal 3.' },

  { id: 'thorn-seed',   name: 'Thorn Seed',    el: 'thorn', cost: 1, power: 2, kind: 'burn',   rarity: 'COMMON', text: 'Apply <b>Briar 2</b> (burns each turn).' },
  { id: 'bramble-maw',  name: 'Bramble Maw',   el: 'thorn', cost: 3, power: 4, kind: 'burn',   rarity: 'RARE',   text: 'Deal 2, apply <b>Briar 4</b>.' },
  { id: 'venom-kiss',   name: 'Venom Kiss',    el: 'thorn', cost: 0, power: 1, kind: 'burn',   rarity: 'COMMON', text: 'Apply <b>Briar 1</b>. Draw 1.' },

  { id: 'gust-step',    name: 'Gust Step',     el: 'gale',  cost: 0, power: 1, kind: 'energy', rarity: 'COMMON', text: 'Gain <b>1 energy</b>. Draw 1.' },
  { id: 'sky-dancer',   name: 'Sky Dancer',    el: 'gale',  cost: 2, power: 5, kind: 'hitdraw', rarity: 'RARE',  text: 'Deal <b>5</b>, draw 1.' },
  { id: 'storm-herald', name: 'Storm Herald',  el: 'gale',  cost: 3, power: 6, kind: 'storm',  rarity: 'EPIC',   text: 'Deal <b>6</b>, gain 1 energy, draw 1.' },
];

const byId = Object.fromEntries(CARD_POOL.map((c) => [c.id, c]));
export const cardById = (id) => byId[id];

// Both duelists draw from the same 26-card recipe, so every duel is a fair mirror of choices.
export const DECK_RECIPE = [
  'spark-jab', 'spark-jab', 'cinder-bolt', 'cinder-bolt', 'cinder-bolt', 'flame-lance', 'flame-lance',
  'meteor-fall', 'ember-brand', 'ember-brand', 'pyre-heart',
  'tide-mend', 'tide-mend', 'deep-current', 'deep-current', 'moonwell', 'undertow', 'frostbite',
  'oak-ward', 'oak-ward', 'granite-skin', 'quake-fist', 'bulwark',
  'thorn-seed', 'thorn-seed', 'bramble-maw', 'venom-kiss',
  'gust-step', 'gust-step', 'sky-dancer', 'sky-dancer', 'storm-herald',
];
