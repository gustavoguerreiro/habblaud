import { describe, expect, it } from 'vitest';
import type { AccountInfo } from '../../../shared/types';
import { limitAlert } from './limit-model';

const account = (id: string, utilization: number, resetsAt = 2_000): AccountInfo => ({
  id,
  short: id,
  name: id,
  color: '#fff',
  configDir: id,
  sessions: 1,
  usageStatus: 'ok',
  usage: { source: 'statusline', fetchedAt: 0, fiveHour: { utilization, resetsAt } },
});

describe('alerta de limite de 5 horas', () => {
  it('só a partir de 80%, com a conta mais cheia', () => {
    expect(limitAlert([account('a', 79)], 1_000)).toBeNull();
    expect(limitAlert([account('a', 81), account('b', 96)], 1_000)).toMatchObject({ account: 'b', percent: 96, critical: true });
  });

  it('janela já reiniciada não alerta', () => {
    expect(limitAlert([account('a', 99, 500)], 1_000)).toBeNull();
  });
});
