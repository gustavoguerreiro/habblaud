// Tema Vilarejo na interface: corações para o limite de 5 horas e a fanfarra quando um commit é feito.
import type { SoundBoard } from '../audio/board';
import type { UiComponent, UiContext } from './context';
import { h, setHidden } from './dom';
import { HEARTS, heartsLeft } from './village-model';
import { tr } from '../../../shared/i18n';

export class VillageHud implements UiComponent {
  readonly el: HTMLElement;
  private hearts: HTMLElement[];
  private seen: Set<string> | null = null;

  constructor(
    private ctx: UiContext,
    private board: SoundBoard,
  ) {
    this.hearts = Array.from({ length: HEARTS }, () => h('span', { class: 'ui-hearts__one', text: '♥', attrs: { 'aria-hidden': 'true' } }));
    this.el = h('div', { class: 'ui-hearts', attrs: { role: 'img' } }, ...this.hearts);
    setHidden(this.el, true);
  }

  render(): void {
    const snapshot = this.ctx.store.snapshot;
    const village = this.ctx.prefs.theme === 'village';
    const left = village && snapshot ? heartsLeft(snapshot.accounts, Date.now()) : null;
    setHidden(this.el, left === null);
    if (left !== null) {
      this.hearts.forEach((el, i) => el.classList.toggle('ui-hearts__one--empty', i >= left));
      this.el.setAttribute('aria-label', tr('{0} de {1} corações do limite de 5 horas', [String(left), String(HEARTS)]));
    }
    if (snapshot) this.listenCommits(snapshot.agents, village);
  }

  /** Toca uma vez por commit novo; o que já existia quando a página abriu não conta. */
  private listenCommits(agents: ReadonlyArray<{ recent: ReadonlyArray<{ id: string; tool?: string; error?: boolean }> }>, village: boolean): void {
    const first = this.seen === null;
    this.seen ??= new Set();
    let fresh = false;
    for (const agent of agents) {
      for (const a of agent.recent) {
        if (a.tool !== 'WorkCommit' || a.error || this.seen.has(a.id)) continue;
        this.seen.add(a.id);
        fresh = true;
      }
    }
    if (fresh && !first && village) this.board.play('fanfare');
  }
}
