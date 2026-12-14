// Móveis do vilarejo: o mesmo lugar e o mesmo espaço dos móveis do escritório, com outra cara. Cada desenho é
// ancorado no centro da base (como os originais); o que não está aqui continua sendo o móvel do escritório.
import type { FurnitureKind, FurnitureSprites, Sprite } from '../../art/api';

type Ctx = CanvasRenderingContext2D;
type Pen = (x: number, y: number, w: number, h: number, color: string) => void;

const OUTLINE = '#2a1a10';
const WOOD = '#9a6434';
const WOOD_LIGHT = '#bf8750';
const WOOD_DARK = '#6b4222';
const STONE = '#a59d8b';
const STONE_LIGHT = '#c9c1ac';
const STONE_DARK = '#6d675a';
const GOLD = '#f0c34c';

/** Contorno de 1 px em volta do desenho, como nos sprites originais. */
function outline(g: Ctx, w: number, h: number): void {
  const data = g.getImageData(0, 0, w, h);
  const a = (x: number, y: number) => (x >= 0 && y >= 0 && x < w && y < h ? data.data[(y * w + x) * 4 + 3]! : 0);
  g.fillStyle = OUTLINE;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (a(x, y) < 200 && (a(x - 1, y) === 255 || a(x + 1, y) === 255 || a(x, y - 1) === 255 || a(x, y + 1) === 255)) g.fillRect(x, y, 1, 1);
    }
  }
}

/** Desenha num canvas de w x h; as coordenadas são relativas ao centro da base (y negativo sobe). */
function sprite(w: number, h: number, draw: (p: Pen) => void): Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = w + 2;
  canvas.height = h + 2;
  const g = canvas.getContext('2d')!;
  const ax = Math.floor((w + 2) / 2);
  const ay = h + 1;
  draw((x, y, pw, ph, color) => {
    g.fillStyle = color;
    g.fillRect(ax + x, ay + y, pw, ph);
  });
  outline(g, canvas.width, canvas.height);
  return { canvas, ax, ay };
}

/** Bancada de madeira com pernas, usada pelas mesas. */
function table(p: Pen, half: number, top: number): void {
  p(-half, -top, half * 2, 5, WOOD_LIGHT);
  p(-half, -top + 5, half * 2, 4, WOOD);
  p(-half, -top + 8, half * 2, 1, WOOD_DARK);
  p(-half + 1, -top + 9, 3, top - 9, WOOD_DARK);
  p(half - 4, -top + 9, 3, top - 9, WOOD_DARK);
}

function book(p: Pen, x: number, y: number, cover: string): void {
  p(x, y, 12, 6, cover);
  p(x + 1, y + 1, 4, 4, '#f6ecd0');
  p(x + 7, y + 1, 4, 4, '#f6ecd0');
  p(x + 2, y + 2, 2, 1, '#9a8a6a');
  p(x + 8, y + 3, 2, 1, '#9a8a6a');
}

function candle(p: Pen, x: number, y: number): void {
  p(x, y, 2, 5, '#f2e8c8');
  p(x, y - 3, 2, 3, '#ff9d2e');
  p(x, y - 2, 1, 1, '#ffe98a');
  p(x - 1, y + 5, 4, 1, GOLD);
}

function barrel(p: Pen, x: number, y: number): void {
  p(x - 5, y - 14, 10, 14, WOOD);
  p(x - 6, y - 11, 12, 8, WOOD);
  p(x - 3, y - 13, 2, 12, WOOD_LIGHT);
  p(x - 6, y - 11, 12, 2, STONE_DARK);
  p(x - 6, y - 5, 12, 2, STONE_DARK);
  p(x - 4, y - 15, 8, 2, WOOD_LIGHT);
}

function chest(p: Pen, lid: string): void {
  p(-7, -9, 14, 9, WOOD);
  p(-7, -13, 14, 4, lid);
  p(-6, -14, 12, 1, lid);
  p(-7, -10, 14, 2, GOLD);
  p(-2, -10, 4, 5, GOLD);
  p(-1, -8, 2, 2, OUTLINE);
}

function potPlant(p: Pen, tall: boolean, seed: number): void {
  p(-5, -7, 10, 7, '#b8663c');
  p(-6, -9, 12, 3, '#d07c4c');
  p(-3, -5, 2, 4, '#dd9468');
  if (tall) {
    p(-1, -18, 2, 10, WOOD_DARK);
    p(-7, -26, 14, 8, '#2f7a3a');
    p(-5, -30, 10, 5, '#2f7a3a');
    p(-4, -28, 4, 3, '#58a549');
    p(2, -23, 3, 2, '#58a549');
    if (seed % 2 === 0) for (const [x, y] of [[-4, -22], [2, -27], [4, -20]]) p(x!, y!, 2, 2, '#e0432f');
  } else {
    p(-6, -13, 12, 5, '#3f8a3c');
    p(-4, -15, 8, 3, '#58a549');
    if (seed % 2 === 0) { p(-3, -15, 2, 2, '#f29ac0'); p(2, -13, 2, 2, '#fff4c4'); }
  }
}

function portal(p: Pen, state: number): void {
  p(-15, -30, 6, 30, STONE);
  p(9, -30, 6, 30, STONE);
  p(-13, -34, 26, 6, STONE);
  p(-8, -36, 16, 3, STONE_LIGHT);
  for (let y = -28; y < 0; y += 6) { p(-15, y, 6, 1, STONE_DARK); p(9, y, 6, 1, STONE_DARK); }
  p(-9, -28, 18, 28, '#1d1b33');
  p(-2, -33, 4, 4, state > 0 ? '#7df0ff' : '#3a5f8a');
  // o véu azul cresce conforme o portal abre
  const glow = state * 4;
  if (glow) {
    const half = Math.min(9, Math.ceil(glow / 2) + 1);
    p(-half, -28, half * 2, 28, '#2f7fd0');
    p(-Math.ceil(half / 2), -24, half, 22, '#62c4f0');
    if (state >= 3) { p(-1, -18, 2, 10, '#e8fbff'); p(-5, -12, 2, 2, '#e8fbff'); p(3, -22, 2, 2, '#e8fbff'); }
  }
  p(-16, -2, 8, 2, STONE_DARK);
  p(8, -2, 8, 2, STONE_DARK);
}

/** Desenho do vilarejo para um móvel, ou null quando ele continua como está. */
function build(kind: FurnitureKind, variant: string | undefined, state: number, seed: number): FurnitureSprites | null {
  switch (kind) {
    case 'desk':
    case 'desk_back':
      return {
        base: sprite(30, 24, (p) => {
          table(p, 15, 15);
          book(p, -6, -18, ['#8c2f2f', '#2f5a8c', '#2f6b46', '#6b3a7a'][seed % 4]!);
          candle(p, kind === 'desk' ? -12 : 10, -20);
          p(kind === 'desk' ? 9 : -12, -18, 4, 4, '#62c4f0');
          p(kind === 'desk' ? 10 : -11, -20, 2, 2, '#e6dcc0');
        }),
      };
    case 'office_chair':
      return {
        base: sprite(14, 12, (p) => { p(-6, -8, 12, 4, WOOD_LIGHT); p(-5, -4, 2, 4, WOOD_DARK); p(3, -4, 2, 4, WOOD_DARK); }),
        front: sprite(14, 14, (p) => { p(-6, -12, 12, 3, WOOD_LIGHT); p(-6, -9, 2, 6, WOOD); p(4, -9, 2, 6, WOOD); p(-6, -5, 12, 2, WOOD); }),
      };
    case 'office_chair_front':
      return { base: sprite(14, 20, (p) => { p(-6, -18, 12, 4, WOOD_LIGHT); p(-6, -14, 2, 8, WOOD); p(4, -14, 2, 8, WOOD); p(-6, -8, 12, 4, WOOD_LIGHT); p(-5, -4, 2, 4, WOOD_DARK); p(3, -4, 2, 4, WOOD_DARK); }) };
    case 'meeting_table':
      return {
        base: sprite(46, 30, (p) => {
          table(p, 23, 22);
          p(-23, -26, 46, 5, WOOD_LIGHT);
          p(-15, -25, 30, 10, '#e8d8a8');
          p(-11, -23, 8, 5, '#7cb05a'); p(2, -21, 9, 4, '#7cb05a'); p(-2, -20, 3, 3, '#62a8d0');
          p(5, -24, 2, 4, '#c0392b');
          candle(p, -20, -27);
          candle(p, 18, -27);
        }),
      };
    case 'fridge':
      return { base: sprite(14, 30, (p) => { barrel(p, 0, 0); barrel(p, 0, -14); }) };
    case 'vending_machine':
      // banca de poções
      return {
        base: sprite(16, 32, (p) => {
          p(-7, -24, 2, 24, WOOD_DARK); p(5, -24, 2, 24, WOOD_DARK);
          for (let i = 0; i < 4; i++) p(-8 + i * 4, -31, 4, 6, i % 2 ? '#f2ead0' : '#c0392b');
          p(-8, -10, 16, 10, WOOD); p(-8, -11, 16, 2, WOOD_LIGHT);
          ['#e0432f', '#3fa7ff', '#3ddc84'].forEach((c, i) => { p(-6 + i * 5, -16, 3, 5, c); p(-5 + i * 5, -18, 1, 2, '#e6dcc0'); });
        }),
      };
    case 'water_cooler':
      // poço
      return {
        base: sprite(16, 28, (p) => {
          p(-7, -8, 14, 8, STONE); p(-8, -10, 16, 3, STONE_LIGHT); p(-5, -9, 10, 1, '#3f7fc0');
          p(-6, -22, 2, 13, WOOD_DARK); p(4, -22, 2, 13, WOOD_DARK);
          p(-8, -26, 16, 4, '#a5402f'); p(-6, -28, 12, 2, '#c4573f');
          p(0, -22, 1, 6, '#e6dcc0'); p(-1, -17, 3, 3, WOOD);
        }),
      };
    case 'coffee_machine':
      // caldeirão sobre o fogo; borbulha quando está passando café
      return {
        base: sprite(16, 24, (p) => {
          p(-6, -3, 12, 3, WOOD_DARK); p(-4, -6, 3, 3, '#ff7a1e'); p(1, -5, 3, 2, '#ffd23f');
          p(-7, -15, 14, 9, '#3a3a46'); p(-8, -17, 16, 3, '#54546a'); p(-6, -18, 12, 2, state ? '#8cf07a' : '#4a7a4a');
          p(-5, -13, 2, 4, '#6a6a80');
          if (state) { p(-3, -21, 2, 2, '#c8ffb8'); p(2, -23, 2, 2, '#c8ffb8'); p(0, -19, 1, 1, '#c8ffb8'); }
        }),
      };
    case 'counter':
    case 'counter_sink':
    case 'microwave':
      return {
        base: sprite(16, kind === 'microwave' ? 28 : 18, (p) => {
          p(-8, -12, 16, 12, WOOD); p(-8, -15, 16, 3, STONE_LIGHT); p(-8, -12, 16, 1, WOOD_DARK); p(0, -11, 1, 11, WOOD_DARK);
          if (kind === 'counter_sink') p(-4, -15, 8, 2, '#3f7fc0');
          if (kind === 'microwave') { p(-6, -26, 12, 11, '#b8663c'); p(-4, -27, 8, 1, '#d07c4c'); p(-3, -22, 6, 6, '#2a1a10'); p(-2, -19, 4, 3, '#ff9d2e'); }
        }),
      };
    case 'filing_cabinet':
      return { base: sprite(15, 16, (p) => chest(p, '#8c2f2f')) };
    case 'arcade':
      // baú grande sobre um pedestal
      return { base: sprite(16, 24, (p) => { p(-7, -6, 14, 6, STONE); p(-8, -8, 16, 3, STONE_LIGHT); p(-7, -16, 14, 8, WOOD); p(-7, -20, 14, 4, '#2f5a8c'); p(-7, -17, 14, 2, GOLD); p(-2, -17, 4, 5, GOLD); }) };
    case 'printer':
      return { base: sprite(15, 20, (p) => { p(-6, -10, 12, 10, WOOD); p(-7, -12, 14, 3, WOOD_LIGHT); p(-4, -16, 8, 5, '#f2e8c8'); p(-5, -17, 10, 2, '#d8c89a'); p(3, -20, 2, 6, '#e8e8ee'); }) };
    case 'trash_bin':
      return { base: sprite(10, 13, (p) => { p(-4, -8, 8, 8, '#b8663c'); p(-3, -10, 6, 2, '#b8663c'); p(-4, -12, 8, 2, '#d07c4c'); p(-4, -5, 8, 2, '#7a3f22'); }) };
    case 'plant_small':
      return { base: sprite(14, 17, (p) => potPlant(p, false, seed)) };
    case 'plant_tall':
      return { base: sprite(16, 32, (p) => potPlant(p, true, seed)) };
    case 'floor_lamp': {
      const base = sprite(12, 28, (p) => {
        p(-1, -18, 2, 18, WOOD_DARK); p(-4, -2, 8, 2, STONE_DARK);
        p(-4, -21, 8, 4, STONE_DARK);
        p(-3, -25, 6, 4, '#ff7a1e'); p(-2, -28, 3, 4, '#ff9d2e'); p(-1, -23, 2, 2, '#ffe98a');
      });
      base.rects = { glow: { x: base.ax - 3, y: base.ay - 26, w: 6, h: 6 } };
      return { base };
    }
    case 'coffee_table':
      // fogueira da praça
      return {
        base: sprite(30, 20, (p) => {
          for (const [x, y] of [[-11, -5], [-7, -2], [-1, -1], [5, -2], [9, -5], [5, -8], [-7, -8]]) p(x!, y!, 5, 3, STONE);
          p(-7, -6, 14, 2, WOOD_DARK); p(-3, -7, 6, 3, WOOD);
          p(-4, -13, 8, 7, '#e5532f'); p(-2, -17, 5, 6, '#ff7a1e'); p(-1, -19, 2, 3, '#ff9d2e'); p(-2, -11, 4, 5, '#ffd23f');
        }),
      };
    case 'sink':
      // fonte da fada
      return {
        base: sprite(16, 22, (p) => {
          p(-6, -6, 12, 6, STONE); p(-8, -10, 16, 4, STONE_LIGHT); p(-6, -10, 12, 2, '#7df0ff');
          p(-1, -16, 2, 6, STONE); p(-3, -18, 6, 2, '#bff6ff');
          p(3, -21, 2, 2, '#ffd1f0'); p(2, -22, 1, 1, '#ffffff'); p(5, -22, 1, 1, '#ffffff');
        }),
      };
    case 'elevator':
      return { base: sprite(32, 36, (p) => portal(p, state)) };
    default:
      return null;
  }
}

const cache = new Map<string, FurnitureSprites | null>();

export function villageFurniture(kind: FurnitureKind, variant?: string, state = 0, seed = 0): FurnitureSprites | null {
  const key = `${kind}|${variant ?? '-'}|${state}|${seed % 4}`;
  let out = cache.get(key);
  if (out === undefined) cache.set(key, (out = build(kind, variant, state, seed % 4)));
  return out;
}
