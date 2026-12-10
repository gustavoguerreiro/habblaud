// Decorações procedurais em pixel art. Mesma escala dos móveis do escritório.
import { PixelBuf } from './core/pixbuf';
import type { BufSprite } from './core/sprite';

export type SeasonalProp = 'tree' | 'gift' | 'pumpkin' | 'ghost' | 'wreath' | 'bat' | 'drum' | 'balloons' | 'mask'
  | 'bonfire' | 'corn' | 'lantern' | 'trophy' | 'ball' | 'flag' | 'neon' | 'drone' | 'banner' | 'dog' | 'star';

export function renderSeasonalProp(kind: SeasonalProp): BufSprite {
  const b = new PixelBuf(40, 64);
  const rect = (x: number, y: number, w: number, h: number, c: string) => b.rect(x, y, w, h, c);
  if (kind === 'tree') {
    b.shadow(20, 59, 17, 3, '#252c39', 0.22);
    rect(17, 49, 6, 9, '#80573d');
    for (let row = 0; row < 4; row++) {
      const y = 13 + row * 8;
      const half = 6 + row * 3;
      rect(20 - half, y, half * 2 + 1, 9, '#245644');
      rect(22 - half, y, half * 2 - 4, 6, '#387956');
      rect(22 - half, y + 1, half - 1, 3, '#4d9361');
    }
    b.vline(20, 5, 13, '#ffe0a0');
    b.hline(16, 24, 9, '#ffe0a0');
    rect(18, 7, 5, 5, '#ffc45d');
    for (const [x, y] of [[16, 20], [24, 24], [13, 31], [25, 36], [9, 42], [20, 43], [31, 44]]) {
      rect(x, y, 3, 3, '#e05250');
      b.set(x, y, '#ffb27b');
    }
    for (const [x, y] of [[21, 17], [15, 26], [23, 30], [15, 38], [26, 42], [11, 47]]) {
      rect(x, y, 2, 2, '#ffe8b2');
    }
    rect(3, 52, 10, 8, '#a82d42');
    rect(6, 51, 2, 9, '#e5c17b');
    rect(3, 54, 10, 1, '#e5c17b');
    rect(26, 51, 10, 9, '#e6b357');
    rect(30, 50, 2, 10, '#b33549');
    rect(26, 54, 10, 1, '#b33549');
  } else if (kind === 'gift') {
    b.shadow(20, 59, 9, 2, '#252c39', 0.2);
    rect(11, 49, 17, 11, '#bf3849');
    rect(11, 49, 17, 3, '#e35a58');
    rect(18, 49, 3, 11, '#efd1a0');
    rect(11, 54, 17, 2, '#efd1a0');
    rect(14, 46, 5, 3, '#e8b860');
    rect(21, 46, 5, 3, '#e8b860');
  } else if (kind === 'pumpkin') {
    b.shadow(20, 59, 11, 2, '#252c39', 0.2);
    rect(18, 41, 3, 6, '#557342');
    rect(11, 46, 18, 14, '#c56832');
    rect(8, 49, 24, 8, '#e18b39');
    rect(13, 46, 4, 13, '#f0a647');
    rect(23, 47, 3, 12, '#f0a647');
    rect(12, 50, 4, 3, '#523347');
    rect(24, 50, 4, 3, '#523347');
    rect(17, 56, 7, 2, '#523347');
    b.set(13, 51, '#ffd680');
    b.set(25, 51, '#ffd680');
    b.hline(18, 22, 56, '#ffd680');
  } else if (kind === 'ghost') {
    rect(15, 39, 10, 3, '#e0dae9');
    rect(12, 42, 16, 15, '#e0dae9');
    rect(14, 41, 11, 15, '#fff4ed');
    rect(10, 47, 4, 4, '#e0dae9');
    rect(26, 47, 4, 4, '#e0dae9');
    for (const x of [12, 18, 24]) rect(x, 56, 4, 3, '#e0dae9');
    rect(16, 46, 2, 3, '#574563');
    rect(23, 46, 2, 3, '#574563');
    rect(19, 51, 3, 2, '#574563');
  } else if (kind === 'wreath') {
    rect(12, 39, 16, 4, '#347653');
    rect(10, 43, 5, 10, '#245644');
    rect(25, 43, 5, 10, '#347653');
    rect(13, 53, 15, 4, '#245644');
    for (const [x, y] of [[14, 41], [26, 47], [12, 50], [23, 54]]) rect(x, y, 2, 2, '#e45c58');
    rect(15, 55, 4, 4, '#c93945');
    rect(21, 55, 4, 4, '#c93945');
    rect(19, 54, 2, 4, '#f07368');
  } else if (kind === 'drum') {
    // Surdo com as baquetas.
    b.shadow(20, 59, 13, 2, '#252c39', 0.2);
    rect(10, 42, 20, 17, '#2fa86a');
    rect(10, 42, 20, 3, '#e8e4da');
    rect(10, 56, 20, 3, '#e8e4da');
    for (let x = 11; x < 29; x += 6) {
      rect(x, 47, 3, 3, '#ffd23f');
      rect(x + 3, 50, 3, 3, '#ffd23f');
    }
    rect(7, 36, 3, 3, '#e8479a');
    rect(10, 39, 3, 3, '#80573d');
    rect(30, 36, 3, 3, '#3b8ee0');
    rect(27, 39, 3, 3, '#80573d');
  } else if (kind === 'balloons') {
    b.shadow(20, 59, 7, 2, '#252c39', 0.2);
    b.vline(20, 36, 59, '#8a8f9c');
    for (const [x, y, c] of [[9, 20, '#e8479a'], [22, 17, '#ffd23f'], [16, 30, '#3b8ee0'], [25, 29, '#2fa86a']] as const) {
      rect(x + 1, y, 7, 11, c);
      rect(x, y + 2, 9, 7, c);
      rect(x + 2, y + 2, 2, 3, '#fff4ed');
    }
    rect(17, 55, 7, 5, '#9b59d0');
  } else if (kind === 'mask') {
    rect(11, 47, 18, 7, '#9b3fc4');
    rect(13, 54, 5, 2, '#9b3fc4');
    rect(22, 54, 5, 2, '#9b3fc4');
    rect(11, 47, 18, 2, '#ffd23f');
    rect(14, 50, 4, 3, '#2b1b33');
    rect(22, 50, 4, 3, '#2b1b33');
    rect(17, 40, 3, 7, '#2fa86a');
    rect(20, 38, 3, 9, '#e8479a');
    rect(23, 41, 3, 6, '#3b8ee0');
  } else if (kind === 'bonfire') {
    b.shadow(20, 59, 13, 2, '#252c39', 0.2);
    rect(9, 55, 22, 4, '#6b4428');
    rect(12, 52, 16, 3, '#80573d');
    rect(13, 42, 14, 10, '#e5532f');
    rect(16, 36, 8, 8, '#e5532f');
    rect(19, 31, 3, 6, '#f2893b');
    rect(16, 44, 8, 8, '#ffb52e');
    rect(18, 47, 4, 5, '#ffe58a');
  } else if (kind === 'corn') {
    b.shadow(20, 59, 8, 2, '#252c39', 0.2);
    rect(17, 42, 7, 16, '#f2c230');
    for (let y = 44; y < 56; y += 3) for (let x = 18; x < 23; x += 2) b.set(x, y, '#c98a12');
    rect(14, 50, 4, 9, '#4d9361');
    rect(23, 48, 4, 11, '#387956');
  } else if (kind === 'lantern') {
    b.vline(20, 36, 41, '#8a8f9c');
    rect(15, 41, 11, 3, '#2d5bd0');
    rect(13, 44, 15, 9, '#e8479a');
    rect(17, 44, 3, 9, '#ffd23f');
    rect(23, 44, 3, 9, '#ffd23f');
    rect(15, 53, 11, 3, '#2d5bd0');
  } else if (kind === 'trophy') {
    b.shadow(20, 59, 10, 2, '#252c39', 0.2);
    rect(13, 38, 14, 10, '#ffcf3a');
    rect(9, 40, 4, 5, '#e6ae22');
    rect(27, 40, 4, 5, '#e6ae22');
    rect(15, 40, 2, 6, '#fff3b0');
    rect(17, 48, 6, 6, '#e6ae22');
    rect(13, 54, 14, 5, '#1f7a45');
  } else if (kind === 'ball') {
    b.shadow(20, 59, 8, 2, '#252c39', 0.2);
    rect(15, 47, 10, 13, '#f4f2ea');
    rect(13, 49, 14, 9, '#f4f2ea');
    rect(18, 51, 4, 4, '#2b2f3a');
    for (const [x, y] of [[14, 49], [24, 49], [15, 57], [23, 57]]) rect(x, y, 2, 2, '#2b2f3a');
  } else if (kind === 'flag') {
    rect(9, 43, 22, 14, '#1f9d55');
    rect(17, 45, 6, 2, '#ffd23f');
    rect(13, 47, 14, 6, '#ffd23f');
    rect(17, 53, 6, 2, '#ffd23f');
    rect(17, 47, 6, 6, '#2d5bd0');
  } else if (kind === 'neon') {
    b.shadow(20, 59, 9, 2, '#252c39', 0.25);
    rect(18, 50, 4, 9, '#2a2450');
    rect(9, 34, 22, 17, '#1a1535');
    rect(12, 37, 16, 2, '#35f0e0');
    rect(12, 37, 2, 11, '#35f0e0');
    rect(17, 42, 11, 2, '#ff3fb4');
    rect(26, 42, 2, 6, '#ff3fb4');
    rect(17, 46, 11, 2, '#ff3fb4');
  } else if (kind === 'drone') {
    rect(15, 47, 11, 7, '#4a4e75');
    rect(18, 49, 5, 3, '#35f0e0');
    rect(7, 44, 10, 2, '#9aa0c8');
    rect(24, 44, 10, 2, '#9aa0c8');
    rect(11, 46, 2, 3, '#4a4e75');
    rect(28, 46, 2, 3, '#4a4e75');
    b.set(20, 55, '#ff3fb4');
  } else if (kind === 'banner') {
    // Bandeira listrada com o quadro preto e a estrela solitária.
    b.shadow(20, 59, 8, 2, '#252c39', 0.2);
    b.vline(8, 24, 59, '#8a8f9c');
    for (let i = 0; i < 7; i++) rect(9, 26 + i * 3, 25, 3, i % 2 ? '#f4f4f4' : '#17181c');
    rect(9, 26, 13, 12, '#17181c');
    rect(15, 28, 1, 2, '#ffffff');
    rect(12, 30, 7, 2, '#ffffff');
    rect(13, 32, 5, 2, '#ffffff');
    rect(13, 34, 2, 2, '#ffffff');
    rect(16, 34, 2, 2, '#ffffff');
  } else if (kind === 'dog') {
    // Biriba, o cachorrinho preto e branco.
    b.shadow(20, 59, 11, 2, '#252c39', 0.2);
    rect(14, 49, 15, 7, '#f4f4f4');
    rect(20, 49, 6, 4, '#17181c');
    for (const x of [14, 18, 22, 26]) rect(x, 56, 3, 4, '#f4f4f4');
    rect(9, 43, 9, 9, '#f4f4f4');
    rect(9, 43, 4, 5, '#17181c');
    rect(8, 42, 3, 7, '#17181c');
    rect(17, 42, 2, 5, '#17181c');
    rect(15, 46, 1, 2, '#17181c');
    rect(8, 49, 3, 2, '#17181c');
    rect(29, 45, 2, 6, '#17181c');
  } else if (kind === 'star') {
    rect(11, 37, 19, 21, '#17181c');
    rect(20, 39, 2, 4, '#ffffff');
    rect(19, 43, 4, 3, '#ffffff');
    rect(13, 46, 16, 3, '#ffffff');
    rect(16, 49, 10, 3, '#ffffff');
    rect(17, 52, 3, 3, '#ffffff');
    rect(22, 52, 3, 3, '#ffffff');
  } else {
    rect(18, 51, 5, 6, '#47344f');
    rect(10, 50, 9, 4, '#47344f');
    rect(22, 50, 9, 4, '#47344f');
    rect(7, 48, 4, 4, '#47344f');
    rect(30, 48, 4, 4, '#47344f');
    rect(13, 53, 3, 3, '#47344f');
    rect(25, 53, 3, 3, '#47344f');
    b.set(19, 52, '#f5b95f');
    b.set(21, 52, '#f5b95f');
  }
  b.outline();
  return { buf: b, ax: 20, ay: 60 };
}
