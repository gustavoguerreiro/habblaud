// Escritório em alerta quando o uso de 5 horas de uma conta chega perto do fim: bordas escurecidas, um aviso no alto
// e um toque (se os sons estiverem ligados). O × dispensa até a janela reiniciar.
import type { SoundBoard } from '../audio/board';
import type { UiComponent, UiContext } from './context';
import { h, setHidden, setText } from './dom';
import { limitAlert } from './limit-model';
import { tr } from '../../../shared/i18n';

export class LimitAlertView implements UiComponent {
  readonly el: HTMLElement;
  private text: HTMLElement;
  private dismissed = '';
  private rang = '';
  private current = '';

  constructor(
    private ctx: UiContext,
    private board: SoundBoard,
  ) {
    this.text = h('span', { class: 'ui-limit__text', attrs: { role: 'status' } });
    const close = h('button', {
      class: 'ui-limit__close',
      text: '×',
      attrs: { type: 'button', 'aria-label': tr('Dispensar o alerta de limite') },
      on: {
        click: () => {
          this.dismissed = this.current;
          setHidden(this.el, true);
        },
      },
    });
    this.el = h('div', { class: 'ui-limit' }, h('div', { class: 'ui-limit__pill' }, this.text, close));
    setHidden(this.el, true);
  }

  render(): void {
    const alert = limitAlert(this.ctx.store.snapshot?.accounts ?? [], Date.now());
    this.current = alert?.key ?? '';
    setHidden(this.el, !alert || alert.key === this.dismissed);
    if (!alert || alert.key === this.dismissed) return;
    this.el.classList.toggle('ui-limit--critical', alert.critical);
    setText(this.text, tr('⚠️ {0}: {1}% do limite de 5 horas usado', [alert.account, String(alert.percent)]));
    if (this.rang === alert.key) return;
    this.rang = alert.key;
    this.board.play('chime');
  }
}
