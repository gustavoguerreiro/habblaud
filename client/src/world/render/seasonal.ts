import type { CharacterFrameRequest, FurnitureKind, Sprite, WallStyle } from '../../art/api';
import { mix } from '../../art/core/color';
import { hash32 } from '../../../../shared/hash';
import { renderSeasonalProp, type SeasonalProp } from '../../art/seasonal';
import type { SeasonalTheme } from '../api';
import type { AreaLayout, WallSegment } from '../layout/types';

/** Cores de confete e serpentina do Carnaval. */
const CARNIVAL = ['#e8479a', '#ffd23f', '#3b8ee0', '#2fa86a', '#9b59d0'];

/** Temas de escolha fixa (além do Natal e do Halloween), todos com o mesmo desenho e a sua paleta. */
interface PartyStyle {
  colors: readonly string[];
  costumes: ReadonlyArray<NonNullable<CharacterFrameRequest['costume']>>;
  /** Enfeites no lugar da planta alta (um dos dois), da planta pequena e no elevador. */
  big: readonly [SeasonalProp, SeasonalProp];
  small: SeasonalProp;
  elevator: SeasonalProp;
  rug: string;
  wall: string;
  wallMix: number;
  trim: string;
  glow: string;
  /** Confete caindo nas janelas. */
  snow: boolean;
  /** Estrelas nos tapetes, no lugar do confete. */
  stars?: boolean;
}

/** Sem enfeites sazonais: o escritório original e o vilarejo (que tem o seu próprio cenário). */
const isPlain = (theme: SeasonalTheme): boolean => theme === 'none' || theme === 'village';

const PARTY: Partial<Record<SeasonalTheme, PartyStyle>> = {
  botafogo: {
    colors: ['#17181c', '#f4f4f4'], costumes: ['starcap', 'scarf'], big: ['banner', 'dog'], small: 'ball', elevator: 'star',
    rug: '#24262c', wall: '#ffffff', wallMix: 0.55, trim: '#17181c', glow: '#ffffff', snow: true, stars: true,
  },
  carnival: {
    colors: CARNIVAL, costumes: ['mask', 'headdress', 'clown'], big: ['drum', 'balloons'], small: 'balloons', elevator: 'mask',
    rug: '#1f8a6d', wall: '#ffd9ec', wallMix: 0.22, trim: '#b0388a', glow: '#ff9fd0', snow: true,
  },
  junina: {
    colors: ['#e5532f', '#ffd23f', '#2d5bd0', '#2fa86a', '#e8479a'], costumes: ['strawhat'], big: ['bonfire', 'lantern'], small: 'corn', elevator: 'lantern',
    rug: '#b3542e', wall: '#ffe2a8', wallMix: 0.26, trim: '#8a5a2b', glow: '#ffb54d', snow: false,
  },
  worldcup: {
    colors: ['#1f9d55', '#ffd23f', '#2d5bd0', '#ffffff'], costumes: ['headband'], big: ['trophy', 'flag'], small: 'ball', elevator: 'flag',
    rug: '#1f8a45', wall: '#fff0a6', wallMix: 0.24, trim: '#1f7a45', glow: '#ffe45c', snow: true,
  },
  cyberpunk: {
    colors: ['#35f0e0', '#ff3fb4', '#8b5cff'], costumes: ['visor', 'antenna'], big: ['neon', 'drone'], small: 'neon', elevator: 'drone',
    rug: '#2b2058', wall: '#2a1f55', wallMix: 0.62, trim: '#35f0e0', glow: '#8b5cff', snow: false,
  },
};

const pick = <T>(list: readonly T[], i: number): T => list[Math.abs(i) % list.length]!;

const sprites = new Map<SeasonalProp, Sprite>();
function prop(kind: SeasonalProp): Sprite {
  let sprite = sprites.get(kind);
  if (!sprite) {
    const { buf, ax, ay } = renderSeasonalProp(kind);
    const canvas = document.createElement('canvas');
    canvas.width = buf.w;
    canvas.height = buf.h;
    canvas.getContext('2d')!.putImageData(new ImageData(buf.data, buf.w, buf.h), 0, 0);
    sprites.set(kind, sprite = { canvas, ax, ay });
  }
  return sprite;
}

export function seasonalCostume(theme: SeasonalTheme, seed: number): CharacterFrameRequest['costume'] {
  const party = PARTY[theme];
  if (party) return pick(party.costumes, seed >>> 0);
  if (theme === 'christmas') return 'santa';
  if (theme === 'halloween') return (['witch', 'pumpkin', 'vampire'] as const)[(seed >>> 0) % 3];
  return undefined;
}

/** Reutiliza footprints de plantas: nenhuma nova colisão ou mudança de caminhos. */
export function seasonalFurniture(theme: SeasonalTheme, kind: FurnitureKind, area: AreaLayout, seed: number): Sprite | null {
  if (isPlain(theme) || area.kind === 'restroom') return null;
  if (kind === 'plant_tall') {
    const first = area.furniture.find((f) => f.kind === 'plant_tall');
    if (!first || hash32(first.id) !== seed) return null;
    const party = PARTY[theme];
    if (party) return prop(pick(party.big, seed));
    return prop(theme === 'christmas' ? 'tree' : seed % 3 === 0 ? 'ghost' : 'pumpkin');
  }
  if (kind === 'plant_small') return prop(PARTY[theme]?.small ?? (theme === 'christmas' ? 'gift' : 'pumpkin'));
  return null;
}

export function seasonalRugColor(theme: SeasonalTheme, original: string): string {
  return theme === 'christmas' ? '#a93649' : theme === 'halloween' ? '#60416f' : PARTY[theme]?.rug ?? original;
}

export function seasonalWallStyle(theme: SeasonalTheme, original: WallStyle): WallStyle {
  if (isPlain(theme) || original.pattern === 'glass') return original;
  const party = PARTY[theme];
  if (party) return { ...original, base: mix(original.base, party.wall, party.wallMix), trim: party.trim };
  return { ...original, base: mix(original.base, theme === 'christmas' ? '#ffe3b4' : '#bc97d1', 0.18), trim: theme === 'christmas' ? '#4e7756' : '#725486' };
}

/** Motivos de tapete (cacheados junto com o piso). */
export function decorateSeasonalRug(ctx: CanvasRenderingContext2D, theme: SeasonalTheme, rug: { x: number; y: number; w: number; h: number }): void {
  if (isPlain(theme)) return;
  const x = Math.round(rug.x), y = Math.round(rug.y), w = Math.floor(rug.w), h = Math.floor(rug.h);
  if (w < 25 || h < 16) return;
  ctx.save();
  ctx.fillStyle = theme === 'christmas' ? '#ddb66e' : '#e5a457';
  ctx.fillRect(x + 4, y + 4, w - 8, 1);
  ctx.fillRect(x + 4, y + h - 5, w - 8, 1);
  for (let cx = x + 14; cx < x + w - 10; cx += 28) {
    const cy = Math.round(y + h / 2);
    const party = PARTY[theme];
    if (party?.stars) {
      ctx.fillStyle = '#f4f4f4';
      ctx.fillRect(cx, cy - 4, 1, 3);
      ctx.fillRect(cx - 4, cy - 1, 9, 1);
      ctx.fillRect(cx - 2, cy, 5, 2);
      ctx.fillRect(cx - 3, cy + 2, 2, 2);
      ctx.fillRect(cx + 2, cy + 2, 2, 2);
    } else if (party) {
      // Confete espalhado.
      for (const [i, [dx, dy]] of [[-8, -3], [-3, 2], [1, -4], [5, 3], [9, -1]].entries()) {
        ctx.fillStyle = pick(party.colors, i + cx);
        ctx.fillRect(cx + dx!, cy + dy!, 2, 2);
      }
    } else if (theme === 'christmas') {
      ctx.fillRect(cx - 4, cy, 9, 1);
      ctx.fillRect(cx, cy - 4, 1, 9);
      for (const d of [-2, 2]) {
        ctx.fillRect(cx + d, cy + d, 1, 1);
        ctx.fillRect(cx + d, cy - d, 1, 1);
      }
    } else {
      ctx.fillRect(cx - 3, cy - 2, 7, 5);
      ctx.fillRect(cx, cy - 4, 1, 2);
      ctx.fillStyle = '#60416f';
      ctx.fillRect(cx - 2, cy - 1, 1, 1);
      ctx.fillRect(cx + 2, cy - 1, 1, 1);
      ctx.fillStyle = '#e5a457';
    }
  }
  ctx.restore();
}

/** Enfeites no alto da parede, longe das telas e placas. Os vãos ficam livres. */
export function decorateSeasonalWall(ctx: CanvasRenderingContext2D, theme: SeasonalTheme, wall: WallSegment): void {
  if (isPlain(theme) || wall.kind !== 'face') return;
  ctx.save();
  const party = PARTY[theme];
  if (party) {
    drawStreamers(ctx, wall, party.colors);
    ctx.restore();
    return;
  }
  const x0 = Math.round(wall.x + 3), end = Math.floor(wall.x + wall.w - 3), y = Math.round(wall.y + 5);
  for (let x = x0; x < end; x++) {
    if (wall.doorways?.some((d) => x >= d.x - 1 && x < d.x + d.w + 1)) continue;
    const sag = Math.round(Math.sin(((x - x0) % 48) / 48 * Math.PI) * 3);
    ctx.fillStyle = theme === 'christmas' ? '#347653' : '#584068';
    ctx.fillRect(x, y + sag, 1, theme === 'christmas' ? 3 : 1);
    if ((x - x0) % 12 === 6) {
      ctx.fillStyle = theme === 'christmas' ? '#f5d491' : '#eea24d';
      ctx.fillRect(x, y + sag + 3, 2, 3);
      ctx.fillStyle = theme === 'christmas' ? '#fff0be' : '#ffd78a';
      ctx.fillRect(x, y + sag + 3, 1, 1);
    }
  }
  if (theme === 'halloween') {
    // Teias pequenas nos cantos; não cobrem os equipamentos.
    ctx.strokeStyle = '#d6bfdd';
    ctx.lineWidth = 1;
    for (const side of [1, -1]) {
      const x = side === 1 ? x0 : end;
      ctx.beginPath();
      for (const [dx, dy] of [[15, 0], [13, 7], [7, 13], [0, 15]]) {
        ctx.moveTo(x, y + 2);
        ctx.lineTo(x + side * dx, y + 2 + dy);
      }
      for (const r of [5, 10, 15]) {
        ctx.moveTo(x + side * r, y + 2);
        ctx.lineTo(x + side * Math.round(r * 0.7), y + 2 + Math.round(r * 0.7));
        ctx.lineTo(x, y + 2 + r);
      }
      ctx.stroke();
    }
    if (wall.w > 90) {
      const bat = prop('bat');
      ctx.drawImage(bat.canvas, Math.round(wall.x + wall.w / 2 - bat.ax), y + 18 - bat.ay);
    }
  }
  ctx.restore();
}

/** Duas serpentinas cruzadas e bandeirolas coloridas no alto da parede. */
function drawStreamers(ctx: CanvasRenderingContext2D, wall: Extract<WallSegment, { kind: 'face' }>, colors: readonly string[]): void {
  const x0 = Math.round(wall.x + 3), end = Math.floor(wall.x + wall.w - 3), y = Math.round(wall.y + 5);
  for (let x = x0; x < end; x++) {
    if (wall.doorways?.some((d) => x >= d.x - 1 && x < d.x + d.w + 1)) continue;
    const t = x - x0;
    const wave = Math.round(Math.sin((t / 24) * Math.PI) * 2);
    ctx.fillStyle = pick(colors, Math.floor(t / 24));
    ctx.fillRect(x, y + 2 + wave, 1, 2);
    ctx.fillStyle = pick(colors, Math.floor(t / 24) + 2);
    ctx.fillRect(x, y + 2 - wave, 1, 1);
    if (t % 12 < 5) {
      const half = Math.abs((t % 12) - 2);
      ctx.fillStyle = pick(colors, Math.floor(t / 12) + 1);
      ctx.fillRect(x, y + 5, 1, 5 - half * 2);
    }
  }
}

/** Guirlandas nas molduras dos elevadores (sem cobrir a porta animada). */
export function decorateElevator(ctx: CanvasRenderingContext2D, theme: SeasonalTheme, x: number, y: number): void {
  if (isPlain(theme)) return;
  const sprite = prop(PARTY[theme]?.elevator ?? (theme === 'christmas' ? 'wreath' : 'bat'));
  ctx.drawImage(sprite.canvas, Math.round(x - sprite.ax), Math.round(y - 19 - sprite.ay));
}

const glows = new Map<SeasonalTheme, HTMLCanvasElement>();
function glowSprite(theme: SeasonalTheme): HTMLCanvasElement {
  let canvas = glows.get(theme);
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.width = canvas.height = 34;
    const ctx = canvas.getContext('2d')!;
    const glow = ctx.createRadialGradient(17, 17, 1, 17, 17, 17);
    glow.addColorStop(0, PARTY[theme]?.glow ?? (theme === 'christmas' ? '#ffd58b' : '#d8a5ed'));
    glow.addColorStop(1, 'rgba(255,220,180,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 34, 34);
    glows.set(theme, canvas);
  }
  return canvas;
}

/** Luz decorativa suave, limitada à face da parede. Não interfere com salas apagadas. */
export function drawSeasonalLights(ctx: CanvasRenderingContext2D, theme: SeasonalTheme, layout: AreaLayout, light: number): void {
  if (isPlain(theme) || light <= 0.01) return;
  ctx.save();
  for (const wall of layout.walls) {
    if (wall.kind !== 'face') continue;
    ctx.save();
    ctx.beginPath();
    ctx.rect(wall.x, wall.y + 4, wall.w, 27);
    ctx.clip();
    for (let x = wall.x + 14; x < wall.x + wall.w - 6; x += 24) {
      if (wall.doorways?.some((d) => x >= d.x - 10 && x <= d.x + d.w + 10)) continue;
      ctx.globalAlpha = light * 0.3;
      ctx.drawImage(glowSprite(theme), Math.round(x - 17), wall.y - 8);
      ctx.globalAlpha = light * 0.85;
      const party = PARTY[theme];
      ctx.fillStyle = party ? pick(party.colors, Math.floor(x / 24)) : theme === 'christmas' ? '#ffe4a9' : '#ffd181';
      ctx.fillRect(Math.round(x), wall.y + 9, 2, 2);
    }
    ctx.restore();
  }
  ctx.restore();
}

export function drawSeasonalWindow(ctx: CanvasRenderingContext2D, theme: SeasonalTheme, glass: { x: number; y: number; w: number; h: number }, now: number, seed: number): void {
  const party = PARTY[theme];
  if (theme !== 'christmas' && !party?.snow) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(glass.x, glass.y, glass.w, glass.h);
  ctx.clip();
  ctx.fillStyle = '#edf3f3';
  ctx.globalAlpha *= 0.7;
  if (theme === 'christmas') ctx.fillRect(glass.x, glass.y + glass.h - 2, glass.w, 2);
  for (let i = 0; i < 12; i++) {
    const x = ((seed >>> 0) + i * 17) % Math.max(1, Math.floor(glass.w));
    const y = (Math.floor(now / 180) + i * 11) % Math.max(1, Math.floor(glass.h));
    if (party) ctx.fillStyle = pick(party.colors, i);
    ctx.fillRect(Math.floor(glass.x + x), Math.floor(glass.y + y), 1, 1);
  }
  ctx.restore();
}
