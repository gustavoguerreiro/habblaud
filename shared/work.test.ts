import { describe, expect, it } from 'vitest';
import { workKindOf } from './activity';

describe('teste, build ou commit no comando', () => {
  it('reconhece os comandos, inclusive encadeados', () => {
    expect(workKindOf('npm test')).toBe('test');
    expect(workKindOf('cd app && npx vitest run')).toBe('test');
    expect(workKindOf('npm run build')).toBe('build');
    expect(workKindOf("git add . && git commit -m 'x'")).toBe('commit');
  });

  it('citar o comando não conta', () => {
    expect(workKindOf('grep -r "git commit" .')).toBeUndefined();
    expect(workKindOf('echo npm test')).toBeUndefined();
    expect(workKindOf('ls')).toBeUndefined();
  });
});
