import { describe, expect, it } from 'vitest';
import { linkOf, speciesOf } from './village';

describe('espécies do vilarejo', () => {
  it('seguem a função do agente', () => {
    expect(speciesOf({ kind: 'main', role: 'Agente principal' })).toBe('hylian');
    expect(speciesOf({ kind: 'sub', role: 'Explore' })).toBe('zora');
    expect(speciesOf({ kind: 'sub', role: 'Plan' })).toBe('sheikah');
    expect(speciesOf({ kind: 'sub', role: 'security-review' })).toBe('gerudo');
    expect(speciesOf({ kind: 'sub', role: 'general-purpose' })).toBe('kokiri');
  });

  it('só o principal mais antigo é o Link', () => {
    expect(linkOf([{ id: 'b', kind: 'main', startedAt: 20 }, { id: 's', kind: 'sub', startedAt: 1 }, { id: 'a', kind: 'main', startedAt: 10 }])).toBe('a');
    expect(linkOf([])).toBeUndefined();
  });
});
