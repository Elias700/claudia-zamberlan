import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { WhatsappService } from '../../core/contact/whatsapp.service';
import { MenuService } from '../../core/menu/menu.service';
import { IconComponent } from '../icon/icon.component';

/**
 * Botão flutuante de WhatsApp (AGENTS.md §7).
 * - Aparece depois que o hero sai da tela (IntersectionObserver no #<heroId>).
 * - Some quando um elemento com [data-hide-fab] (contato, rodapé) está visível, para não cobrir outros CTAs.
 * - Entrada suave (transform/opacity), sem pulsação; respeita safe-area-inset-bottom.
 */
@Component({
  selector: 'app-whatsapp-fab',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent],
  template: `
    <a
      class="fab"
      [class.is-visible]="visible()"
      [href]="href()"
      target="_blank"
      rel="noopener"
      aria-label="WhatsApp: conversar com a Claudia pelo WhatsApp, abre em nova aba"
      data-cta="whatsapp-fab"
      [attr.tabindex]="visible() ? null : -1"
      [attr.aria-hidden]="visible() ? null : 'true'"
    >
      <app-icon name="whatsapp" class="fab__icon" />
      <span class="fab__label">WhatsApp</span>
    </a>
  `,
  styleUrl: './whatsapp-fab.component.scss',
})
export class WhatsappFabComponent {
  private readonly whatsapp = inject(WhatsappService);
  private readonly destroyRef = inject(DestroyRef);

  /** id do elemento do hero; o FAB só aparece depois que ele sai da viewport. */
  readonly heroId = input<string>('inicio');

  private readonly pastHero = signal(false);
  private readonly blockers = signal(0);

  private readonly menu = inject(MenuService);

  /** Some também com o menu mobile aberto, para não cobrir os links do painel. */
  protected readonly visible = computed(() => this.pastHero() && this.blockers() === 0 && !this.menu.isOpen());
  protected readonly href = computed(() => this.whatsapp.link('default'));

  constructor() {
    afterNextRender(() => {
      // "Depois do hero": o fim do hero já passou do topo da tela (≈ 80%).
      // Consulta o hero a cada checagem (robusto a hidratação e troca de rota);
      // sem hero (ex.: política de privacidade), usa 60% da altura da tela.
      // Os elementos são consultados a cada checagem (não guardados): sobrevive à hidratação,
      // a trocas de rota e a seções renderizadas depois. São poucos elementos (hero + 2 bloqueadores).
      let frame = 0;
      const check = () => {
        frame = 0;
        const hero = document.getElementById(this.heroId());
        const limit = hero ? hero.offsetTop + hero.offsetHeight * 0.8 : window.innerHeight * 0.6;
        const past = window.scrollY > limit;
        if (past !== this.pastHero()) this.pastHero.set(past);

        const vh = window.innerHeight;
        let count = 0;
        document.querySelectorAll('[data-hide-fab]').forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.top < vh && r.bottom > 0) count++;
        });
        if (count !== this.blockers()) this.blockers.set(count);
      };
      const onScroll = () => {
        if (!frame) frame = requestAnimationFrame(check);
      };
      check();
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll, { passive: true });

      this.destroyRef.onDestroy(() => {
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onScroll);
        if (frame) cancelAnimationFrame(frame);
      });
    });
  }
}
