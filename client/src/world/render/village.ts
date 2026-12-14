// Tema Vilarejo: o escritório vira uma vila de aventura vista de cima. Troca o piso, os tapetes, as paredes e a
// área externa, e veste cada agente conforme a função dele. O resto (salas, móveis, movimento) é o mesmo escritório.
import type { AgentInfo } from '../../../../shared/types';
import type { Appearance, ArtModule, Doorway, FloorKind } from '../../art/api';
import { hash32 } from '../../../../shared/hash';
import { villageFurniture } from './village-furniture';

export type Species = 'link' | 'hylian' | 'kokiri' | 'zora' | 'sheikah' | 'goron' | 'gerudo' | 'rito';

/** A espécie é a função do agente: o principal é sempre Hylian (um deles é o Link, ver linkOf). */
export function speciesOf(a: Pick<AgentInfo, 'kind' | 'role' | 'activity'>): Species {
  if (a.kind === 'main') return 'hylian';
  const role = (a.role || '').toLowerCase();
  const doing = a.activity?.kind;
  if (/secur|segur/.test(role)) return 'gerudo';
  if (/explore|research|pesquis/.test(role)) return 'zora';
  if (/plan|review|revis/.test(role)) return 'sheikah';
  if (/test|build/.test(role) || doing === 'test') return 'goron';
  if (/web|fetch|browser/.test(role) || doing === 'web' || doing === 'browser') return 'rito';
  return 'kokiri';
}

/** Só um Link no vilarejo: o agente principal aberto há mais tempo. */
export function linkOf(agents: Iterable<Pick<AgentInfo, 'id' | 'kind' | 'startedAt'>>): string | undefined {
  let best: Pick<AgentInfo, 'id' | 'startedAt'> | undefined;
  for (const a of agents) {
    if (a.kind === 'main' && (!best || a.startedAt < best.startedAt || (a.startedAt === best.startedAt && a.id < best.id))) best = a;
  }
  return best?.id;
}

/** Roupas dos moradores Hylian: túnica, detalhe e calça. Pele, cabelo e penteado continuam os do agente. */
const VILLAGERS: ReadonlyArray<Partial<Appearance>> = [
  { top: '#3b62a8', topAccent: '#e9d48a', bottom: '#e6dcc0', shoes: '#6b4428' },
  { top: '#a83a3a', topAccent: '#f0e2c0', bottom: '#5a4632', shoes: '#3f2c1c' },
  { top: '#c98a2c', topAccent: '#7a4a22', bottom: '#6e5a40', shoes: '#4a321e' },
  { top: '#7a4a96', topAccent: '#e9c45a', bottom: '#d8cfe6', shoes: '#4a2f5c' },
  { top: '#e8e2cf', topAccent: '#2f8a84', bottom: '#3f6f6a', shoes: '#6b4428' },
  { top: '#b8627e', topAccent: '#fff0d8', bottom: '#8a4560', shoes: '#5c2f40' },
  { top: '#5b7a34', topAccent: '#d9b36a', bottom: '#7a5c3c', shoes: '#4a321e' },
];

const LOOKS: Record<Exclude<Species, 'hylian'>, Partial<Appearance>> = {
  link: { skin: '#f3c7a0', hair: '#e8bf4f', top: '#2f8a44', topAccent: '#e9c45a', bottom: '#e6dcc0', shoes: '#6b4428' },
  kokiri: { skin: '#f3c7a0', hair: '#c9641e', top: '#46a84a', topAccent: '#2c6b33', bottom: '#2c6b33', shoes: '#7a5232' },
  zora: { skin: '#62b6da', hair: '#2a6f9c', top: '#dcecf2', topAccent: '#2a6f9c', bottom: '#4a9cc4', shoes: '#2a6f9c' },
  sheikah: { skin: '#d6a07a', hair: '#e8e8ee', top: '#2b3a67', topAccent: '#c0392b', bottom: '#1f2a4c', shoes: '#2a2a38' },
  goron: { skin: '#bd8550', hair: '#7a5232', top: '#bd8550', topAccent: '#e9c45a', bottom: '#8a5a2b', shoes: '#6b4a2a' },
  gerudo: { skin: '#b4744a', hair: '#c8321e', top: '#6d2a86', topAccent: '#e9c45a', bottom: '#d8d0e0', shoes: '#6d2a86' },
  rito: { skin: '#e9e4d6', hair: '#b8322c', top: '#3b6fb0', topAccent: '#e8a020', bottom: '#e9e4d6', shoes: '#e8a020' },
};

const looks = new WeakMap<Appearance, Map<Species, Appearance>>();

/** A aparência do agente com as cores da espécie (o penteado e o corpo continuam os dele). */
export function villageAppearance(a: Appearance, species: Species, seed = 0): Appearance {
  let by = looks.get(a);
  if (!by) looks.set(a, (by = new Map()));
  let out = by.get(species);
  if (!out) by.set(species, (out = { ...a, ...(species === 'hylian' ? VILLAGERS[(seed >>> 0) % VILLAGERS.length]! : LOOKS[species]), accessory: 'none' }));
  return out;
}

// ---------------------------------------------------------------- cenário

/** Número 0–1 estável para uma posição do mundo (o mesmo desenho a cada reconstrução). */
const noise = (x: number, y: number, salt = 0): number => (hash32(`${x},${y},${salt}`) % 1000) / 1000;

type Ctx = CanvasRenderingContext2D;
const fill = (g: Ctx, x: number, y: number, w: number, h: number, c: string): void => {
  g.fillStyle = c;
  g.fillRect(x, y, w, h);
};

function grass(g: Ctx, x: number, y: number, w: number, h: number): void {
  fill(g, x, y, w, h, '#58a549');
  for (let gy = y; gy < y + h; gy += 8) {
    for (let gx = x; gx < x + w; gx += 8) {
      const n = noise(gx, gy);
      if (n < 0.14) fill(g, gx, gy, 8, 8, '#52993f');
      else if (n > 0.88) fill(g, gx, gy, 8, 8, '#62b052');
      const tx = gx + Math.floor(noise(gx, gy, 1) * 5);
      const ty = gy + Math.floor(noise(gx, gy, 2) * 5);
      if (noise(gx, gy, 3) < 0.45) {
        fill(g, tx, ty + 1, 1, 2, '#3f8236');
        fill(g, tx + 2, ty, 1, 3, '#3f8236');
        fill(g, tx + 1, ty + 2, 1, 1, '#7cc765');
      } else if (noise(gx, gy, 4) < 0.05) {
        const petal = noise(gx, gy, 5) < 0.5 ? '#fff4c4' : '#f29ac0';
        fill(g, tx + 1, ty, 1, 3, petal);
        fill(g, tx, ty + 1, 3, 1, petal);
        fill(g, tx + 1, ty + 1, 1, 1, '#e9a520');
      }
    }
  }
}

function dirt(g: Ctx, x: number, y: number, w: number, h: number): void {
  fill(g, x, y, w, h, '#c8a06a');
  for (let gy = y; gy < y + h; gy += 6) {
    for (let gx = x; gx < x + w; gx += 6) {
      const n = noise(gx, gy, 7);
      const px = gx + Math.floor(noise(gx, gy, 8) * 4);
      const py = gy + Math.floor(noise(gx, gy, 9) * 4);
      if (n < 0.1) {
        fill(g, px, py, 3, 2, '#9c7b50');
        fill(g, px, py, 2, 1, '#e3c592');
      } else if (n < 0.4) fill(g, px, py, 2, 1, '#b58d5a');
      else if (n > 0.85) fill(g, px, py, 1, 1, '#ddba84');
    }
  }
}

function planks(g: Ctx, x: number, y: number, w: number, h: number, tones: readonly string[], seam: string): void {
  for (let row = 0; row * 6 < h; row++) {
    const py = y + row * 6;
    const rowH = Math.min(6, y + h - py);
    let px = x - Math.floor(noise(x, py, 11) * 30);
    while (px < x + w) {
      const len = 22 + Math.floor(noise(px, py, 12) * 26);
      const left = Math.max(x, px);
      const right = Math.min(x + w, px + len);
      if (right > left) {
        fill(g, left, py, right - left, rowH, tones[hash32(`${px},${py}`) % tones.length]!);
        fill(g, left, py, right - left, 1, 'rgba(255,240,205,0.22)');
        fill(g, left, py + rowH - 1, right - left, 1, seam);
        if (right - left > 10) fill(g, left + 4, py + 2, Math.floor((right - left) * 0.4), 1, 'rgba(70,40,15,0.18)');
      }
      if (px + len < x + w) fill(g, px + len - 1, py, 1, rowH, seam);
      px += len;
    }
  }
}

function cobble(g: Ctx, x: number, y: number, w: number, h: number, mortar: string, stones: readonly string[]): void {
  fill(g, x, y, w, h, mortar);
  for (let row = 0; row * 9 < h; row++) {
    const py = y + row * 9;
    for (let px = x - (row % 2) * 6; px < x + w; px += 12) {
      const left = Math.max(x, px + 1);
      const right = Math.min(x + w, px + 11);
      const tall = Math.min(8, y + h - py);
      if (right - left < 3 || tall < 3) continue;
      fill(g, left + 1, py, right - left - 2, tall, stones[hash32(`${px},${py}`) % stones.length]!);
      fill(g, left, py + 1, right - left, tall - 2, stones[hash32(`${px},${py}`) % stones.length]!);
      fill(g, left + 1, py, right - left - 2, 1, 'rgba(255,255,255,0.28)');
      fill(g, left + 1, py + tall - 1, right - left - 2, 1, 'rgba(30,30,40,0.25)');
      if (noise(px, py, 13) < 0.16) fill(g, left + 2, py + tall - 2, 3, 1, '#6c9b4c');
    }
  }
}

function floor(g: Ctx, kind: FloorKind, x: number, y: number, w: number, h: number): void {
  if (kind === 'grass') grass(g, x, y, w, h);
  else if (kind === 'sidewalk' || kind === 'street') dirt(g, x, y, w, h);
  else if (kind === 'concrete') {
    dirt(g, x, y, w, h);
    for (let gx = x; gx < x + w; gx += 5) {
      // capim invadindo as beiradas da estrada
      fill(g, gx, y, 3, 2 + Math.floor(noise(gx, y, 14) * 4), '#58a549');
      const low = 2 + Math.floor(noise(gx, y + h, 15) * 4);
      fill(g, gx, y + h - low, 3, low, '#58a549');
    }
  } else if (kind === 'carpet') planks(g, x, y, w, h, ['#c08f58', '#b8854f', '#c8985f'], '#8a5c33');
  else if (kind === 'wood') cobble(g, x, y, w, h, '#6f6a5c', ['#b9b09a', '#aaa18c', '#c5bca6']);
  else if (kind === 'tile_check') planks(g, x, y, w, h, ['#8e5a34', '#84522f', '#986239'], '#5a361d');
  else if (kind === 'tile_white') cobble(g, x, y, w, h, '#4d7c86', ['#b7dfe0', '#a4d2d8', '#c9ebe8']);
  else cobble(g, x, y, w, h, '#7c6a50', ['#d9c9a3', '#ccbb95', '#e3d5b2']);
}

function rug(g: Ctx, x: number, y: number, w: number, h: number, seed: number): void {
  const [base, edge] = ([['#9c2f2f', '#e9c45a'], ['#2f5a8c', '#e9d48a'], ['#2f6b46', '#e6c873'], ['#6b3a7a', '#f0cf7a']] as const)[(seed >>> 0) % 4]!;
  fill(g, x, y, w, h, base);
  fill(g, x + 1, y + 1, w - 2, 1, edge);
  fill(g, x + 1, y + h - 2, w - 2, 1, edge);
  fill(g, x + 1, y + 1, 1, h - 2, edge);
  fill(g, x + w - 2, y + 1, 1, h - 2, edge);
  for (let fx = x + 1; fx < x + w - 1; fx += 3) {
    fill(g, fx, y - 1, 1, 1, '#e6dcc0');
    fill(g, fx, y + h, 1, 1, '#e6dcc0');
  }
  for (let cx = x + 10; cx < x + w - 6; cx += 16) {
    const cy = y + Math.floor(h / 2);
    for (let d = 0; d <= 3; d++) {
      fill(g, cx - d, cy - 3 + d, d * 2 + 1, 1, edge);
      fill(g, cx - d, cy + 3 - d, d * 2 + 1, 1, edge);
    }
    fill(g, cx - 1, cy, 3, 1, base);
  }
}

const inDoor = (doorways: Doorway[] | undefined, x: number): boolean => !!doorways?.some((d) => x >= d.x && x < d.x + d.w);

/** Trechos contínuos de [x, x+w) fora das passagens. */
function spans(x: number, w: number, doorways?: Doorway[]): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  let from: number | null = null;
  for (let px = x; px <= x + w; px++) {
    const open = px === x + w || inDoor(doorways, px);
    if (!open && from === null) from = px;
    if (open && from !== null) {
      out.push([from, px - from]);
      from = null;
    }
  }
  return out;
}

/** Fachada de casa: telhado de barro, reboco com vigas de madeira e base de pedra (2 tiles de altura). */
function wallFace(g: Ctx, x: number, y: number, w: number, doorways?: Doorway[]): void {
  for (const [sx, sw] of spans(x, w, doorways)) {
    fill(g, sx, y, sw, 11, '#a5402f');
    for (let row = 0; row < 3; row++) {
      for (let px = sx - (row % 2) * 3; px < sx + sw; px += 6) {
        const left = Math.max(sx, px);
        const right = Math.min(sx + sw, px + 5);
        if (right <= left) continue;
        fill(g, left, y + row * 4, right - left, 2, '#c4573f');
        fill(g, left, y + row * 4, right - left, 1, '#da7455');
      }
    }
    fill(g, sx, y + 11, sw, 2, '#5e2a1e');
    fill(g, sx, y + 13, sw, 11, '#eadcb4');
    for (let px = sx; px < sx + sw; px += 3) if (noise(px, y, 16) < 0.3) fill(g, px, y + 15 + Math.floor(noise(px, y, 17) * 7), 2, 1, '#d4c296');
    fill(g, sx, y + 13, sw, 1, 'rgba(60,35,15,0.3)');
    for (let px = sx - (sx % 32) + 32; px < sx + sw - 3; px += 32) {
      fill(g, px, y + 13, 3, 11, '#6e4526');
      fill(g, px, y + 13, 1, 11, '#8d5d33');
    }
    fill(g, sx, y + 13, 2, 11, '#6e4526');
    fill(g, sx + sw - 2, y + 13, 2, 11, '#6e4526');
    cobble(g, sx, y + 24, sw, 8, '#5f594c', ['#a39a86', '#968d7a', '#b0a792']);
  }
}

/** Muro baixo de pedra (parede sul). */
function southWall(g: Ctx, x: number, y: number, w: number, doorways?: Doorway[]): void {
  for (const [sx, sw] of spans(x, w, doorways)) {
    cobble(g, sx, y + 6, sw, 10, '#4f4a40', ['#a39a86', '#8f8775', '#b3aa95']);
    fill(g, sx, y + 3, sw, 3, '#c6bda6');
    fill(g, sx, y + 3, sw, 1, '#ded6bf');
  }
}

/** Divisórias: viga de madeira. */
function wallTop(g: Ctx, x: number, y: number, w: number, h: number): void {
  fill(g, x, y, w, h, '#6e4526');
  const tall = h > w;
  fill(g, x, y, tall ? 1 : w, tall ? h : 1, '#94633a');
  fill(g, tall ? x + w - 1 : x, tall ? y : y + h - 1, tall ? 1 : w, tall ? h : 1, '#422815');
  for (let d = 6; d < (tall ? h : w); d += 12) fill(g, tall ? x + 1 : x + d, tall ? y + d : y + 1, tall ? w - 2 : 1, tall ? 1 : h - 2, '#543319');
}

const wrapped = new WeakMap<ArtModule, ArtModule>();

/** O módulo de arte com o cenário e os móveis do vilarejo; o que não muda continua vindo do original. */
export function villageArt(art: ArtModule): ArtModule {
  let out = wrapped.get(art);
  if (!out) {
    out = {
      ...art,
      furnitureSprites: (kind, variant, state, opts) => villageFurniture(kind, variant, state, opts?.seed) ?? art.furnitureSprites(kind, variant, state, opts),
      drawFloor: (g, kind, x, y, w, h) => floor(g, kind, x, y, w, h),
      drawRug: (g, x, y, w, h, _color, seed) => rug(g, Math.round(x), Math.round(y), Math.round(w), Math.round(h), seed),
      drawWallFace: (g, x, y, w, _style, opts) => wallFace(g, x, y, w, opts?.doorways),
      drawWallTop: (g, x, y, w, h) => wallTop(g, x, y, w, h),
      drawSouthWall: (g, x, y, w, _style, opts) => southWall(g, x, y, w, opts?.doorways),
    };
    wrapped.set(art, out);
  }
  return out;
}
