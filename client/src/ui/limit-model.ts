// Alerta de limite: a conta com a janela de 5 horas mais cheia, a partir de LIMIT_WARN.
import type { AccountInfo } from '../../../shared/types';

export const LIMIT_WARN = 80;
export const LIMIT_CRITICAL = 95;

export interface LimitAlert {
  /** Conta + janela: dispensar o aviso vale até a janela reiniciar. */
  key: string;
  account: string;
  percent: number;
  critical: boolean;
}

export function limitAlert(accounts: readonly AccountInfo[], now: number): LimitAlert | null {
  let worst: LimitAlert | null = null;
  for (const a of accounts) {
    const w = a.usage?.fiveHour;
    // Janela já reiniciada: o número guardado não vale mais.
    if (!w || w.utilization < LIMIT_WARN || (w.resetsAt !== undefined && w.resetsAt <= now)) continue;
    const percent = Math.round(w.utilization);
    if (worst && worst.percent >= percent) continue;
    worst = { key: `${a.id}:${w.resetsAt ?? ''}`, account: a.name, percent, critical: percent >= LIMIT_CRITICAL };
  }
  return worst;
}
