// Moonmail Express — shared constants: canvas size, palette, run shape.
export const W = 1280;
export const H = 720;

export const RUN = {
  floors: 15,          // rows on the sky-map; the last row is the boss
  mapWidth: 5,         // stations per row
  heroHp: 82,
  startGold: 99,
  energyPerTurn: 3,
  handSize: 5,
};

export const PALETTE = {
  ink: '#141a33',
  paper: '#fdf3d8',
  paperEdge: '#e8cf9a',
  gold: '#ffd68c',
  goldDeep: '#d99a3d',
  skyTop: '#131c42',
  skyMid: '#24356e',
  skyLow: '#4a4a86',
  moon: '#ffeec2',
  red: '#e4572e',
  teal: '#2ec4b6',
  violet: '#9b5de5',
  pink: '#f15bb5',
  green: '#7bc950',
  blue: '#4ea8de',
  cardAttack: '#b23a2e',
  cardSkill: '#2e6fb2',
  cardPower: '#7b3fb2',
  cardCurse: '#3a3a4a',
};

export const RARITY_COLOR = {
  starter: '#8d99c9',
  common: '#cfd8ff',
  uncommon: '#2ec4b6',
  rare: '#ffd68c',
  curse: '#8a8aa3',
};
