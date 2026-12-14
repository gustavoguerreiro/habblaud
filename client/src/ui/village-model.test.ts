import { describe, expect, it } from 'vitest';
import type { AccountInfo } from '../../../shared/types';
import { heartsLeft } from './village-model';

const account = (utilization: number): AccountInfo => ({
  id: 'a',
  short: 'a',
  name: 'a',
  color: '#fff',
  configDir: 'a',
  sessions: 1,
  usageStatus: 'ok',
  usage: { source: 'statusline', fetchedAt: 0, fiveHour: { utilization, resetsAt: 2_000 } },
});

describe('corações do vilarejo', () => {
  it('somem conforme o limite é gasto', () => {
    expect(heartsLeft([account(0)], 1_000)).toBe(5);
    expect(heartsLeft([account(81)], 1_000)).toBe(1);
    expect(heartsLeft([account(100)], 1_000)).toBe(0);
    expect(heartsLeft([account(50)], 3_000)).toBeNull();
  });
});
