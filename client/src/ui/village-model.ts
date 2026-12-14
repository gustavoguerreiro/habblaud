// Corações do tema Vilarejo: o que resta da janela de 5 horas na conta mais gasta.
import type { AccountInfo } from '../../../shared/types';

export const HEARTS = 5;

/** Corações cheios (0–5), ou null quando nenhuma conta tem número de uso. */
export function heartsLeft(accounts: readonly AccountInfo[], now: number): number | null {
  const used = accounts.flatMap((a) => {
    const w = a.usage?.fiveHour;
    return w && !(w.resetsAt !== undefined && w.resetsAt <= now) ? [w.utilization] : [];
  });
  return used.length ? Math.max(0, Math.min(HEARTS, Math.ceil(((100 - Math.max(...used)) / 100) * HEARTS))) : null;
}
