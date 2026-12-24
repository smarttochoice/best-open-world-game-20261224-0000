// Saltmarsh Courier — world constants, landmarks and the delivery route.
export const WORLD = { w: 3400, h: 2400 };
export const TITLE = 'SALTMARSH COURIER';

export const LANDMARKS = [
  { id: 'port',    name: 'Port Saltwick',  x: 620,  y: 1650, kind: 'port',    color: '#e8b04b' },
  { id: 'market',  name: 'Market Cross',   x: 1350, y: 1500, kind: 'market',  color: '#d96c47' },
  { id: 'windmill',name: 'Windmill Hill',  x: 1150, y: 760,  kind: 'windmill',color: '#f2e3c6' },
  { id: 'bridge',  name: 'Stone Bridge',   x: 1980, y: 1280, kind: 'bridge',  color: '#b8c4c9' },
  { id: 'observatory', name: 'Star Observatory', x: 2620, y: 520, kind: 'observatory', color: '#8fb7d9' },
  { id: 'shrine',  name: 'Ember Shrine',   x: 2900, y: 1500, kind: 'shrine',  color: '#e2543e' },
  { id: 'pinewatch', name: 'Pinewatch Camp', x: 700, y: 520,  kind: 'camp',    color: '#7fae6d' },
  { id: 'ruin',    name: 'Sunken Ruin',    x: 2350, y: 1950, kind: 'ruin',    color: '#9a8fb0' },
];

// The courier route: a chain of parcels that pulls you across the whole map,
// on foot for the short hops and by cart for the long crossings.
export const DELIVERIES = [
  { from: 'port',    to: 'market',      item: 'a crate of salt cod',      pay: 30 },
  { from: 'market',  to: 'windmill',    item: 'three sacks of barley',    pay: 35 },
  { from: 'windmill',to: 'bridge',      item: 'a repaired millstone pin', pay: 40 },
  { from: 'bridge',  to: 'observatory', item: 'a brass star lens',        pay: 55 },
  { from: 'observatory', to: 'shrine',  item: 'a vial of comet ash',      pay: 60 },
  { from: 'shrine',  to: 'ruin',        item: 'an ember lantern',         pay: 50 },
  { from: 'ruin',    to: 'pinewatch',   item: 'a map of the drowned road',pay: 65 },
  { from: 'pinewatch', to: 'port',      item: 'a bundle of pine resin',   pay: 70 },
];

export const WAYSTONES = [
  [900, 1100], [1600, 900], [2100, 700], [1500, 1950], [2500, 1150], [3050, 950],
  [500, 950], [1850, 1650], [2750, 2050], [1100, 2050], [3200, 1750], [2050, 350],
];

// Roads the cart loves: polylines through the landmarks.
export const ROADS = [
  [[620, 1650], [950, 1600], [1350, 1500], [1650, 1400], [1980, 1280], [2400, 1350], [2900, 1500]],
  [[1350, 1500], [1280, 1120], [1150, 760], [900, 600], [700, 520]],
  [[1980, 1280], [2250, 950], [2620, 520]],
  [[2900, 1500], [2700, 1780], [2350, 1950], [1800, 2000], [1200, 1900], [620, 1650]],
  [[700, 520], [1050, 420], [1600, 430], [2150, 460], [2620, 520]],
];

// The River Liss, crossed only at Stone Bridge (or by swimming very slowly).
export const RIVER = [[2050, -60], [2000, 420], [2060, 860], [1980, 1280], [2030, 1700], [1960, 2100], [2010, 2460]];

export const COLORS = {
  ink: '#22301f', parchment: '#f4e7c8', parchmentEdge: '#c9a86a',
  gold: '#e8b04b', red: '#d94f3d', teal: '#2e7d74',
};
