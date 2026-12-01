import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  effect,
  inject,
  viewChild,
} from '@angular/core';
import { ScrollAnimationService } from '../../core/animations/scroll-animation.service';
import { NAV_LINKS } from '../../core/data/site-content';
import { MENU_BUTTON_ID, MENU_PANEL_ID, MenuService } from '../../core/menu/menu.service';
import { WhatsappButtonComponent } from '../whatsapp-button/whatsapp-button.component';

/**
 * Painel do menu mobile. Fica no nível raiz do app (irmão do <app-header>), nunca dentro de um
 * elemento com transform/filter/backdrop-filter: o position: fixed é sempre relativo à tela.
 * - Estado: MenuService (único).
 * - Visível por CSS quando aberto (.is-open); a transição só embeleza a entrada.
 * - Fecha: link (e rola até a seção), Esc, clique fora do conteúdo, tela ≥ 1200px.
 * - A11y: role="dialog" + aria-modal, foco no 1º link ao abrir, trap de foco (botão + links),
 *   foco volta ao botão ao fechar com Esc/"Fechar".
 */
@Component({
  selector: 'app-mobile-menu',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [WhatsappButtonComponent],
  host: {
    '(document:keydown)': 'onKeydown($event)',
  },
  template: `
    <div
      #panel
      [id]="panelId"
      class="menu"
      [class.is-open]="menu.isOpen()"
      [attr.inert]="menu.isOpen() ? null : ''"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      (click)="onBackdropClick($event)"
    >
      <nav class="menu__nav" aria-label="Menu">
        <ul role="list">
          @for (link of links; track link.id; let i = $index) {
            <li [style.--i]="i">
              <a class="menu__link" [href]="'/#' + link.id" (click)="onNav($event, link.id)">
                <span class="menu__num" aria-hidden="true">{{ (i + 1).toString().padStart(2, '0') }}</span>
                {{ link.label }}
              </a>
            </li>
          }
        </ul>
      </nav>
      <div class="menu__footer" [style.--i]="links.length">
        <app-whatsapp-button location="menu" variant="light" size="lg" />
      </div>
    </div>
  `,
  styleUrl: './mobile-menu.component.scss',
})
export class MobileMenuComponent {
  protected readonly menu = inject(MenuService);
  private readonly anim = inject(ScrollAnimationService);
  private readonly panel = viewChild.required<ElementRef<HTMLElement>>('panel');

  protected readonly panelId = MENU_PANEL_ID;
  protected readonly links = NAV_LINKS;

  constructor() {
    const destroyRef = inject(DestroyRef);

    // Ao abrir, o foco vai para o primeiro link (depois que o painel ficou visível).
    effect((onCleanup) => {
      if (!this.menu.isOpen()) return;
      const t = setTimeout(() => this.panel().nativeElement.querySelector<HTMLElement>('a[href]')?.focus(), 50);
      onCleanup(() => clearTimeout(t));
    });

    afterNextRender(() => {
      // O menu só existe abaixo de 1200px: se a tela crescer, fecha.
      const mq = window.matchMedia('(min-width: 75em)');
      const onMq = (e: MediaQueryListEvent) => e.matches && this.menu.close(false);
      mq.addEventListener('change', onMq);
      destroyRef.onDestroy(() => {
        mq.removeEventListener('change', onMq);
        this.menu.close(false); // garante o scroll destravado
      });
    });
  }

  protected onNav(event: MouseEvent, id: string): void {
    // Fora da home (ex.: política de privacidade) o link navega normalmente para /#id.
    if (location.pathname !== '/' || event.metaKey || event.ctrlKey || event.shiftKey) {
      this.menu.close(false);
      return;
    }
    event.preventDefault();
    this.menu.close(false);
    // Espera o scroll destravar (Lenis.start) antes de rolar.
    setTimeout(() => this.anim.scrollTo(id), 60);
  }

  /** Clique fora do conteúdo (no fundo do painel) fecha. */
  protected onBackdropClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('a, button, li')) this.menu.close(true);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (!this.menu.isOpen()) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      this.menu.close(true);
      return;
    }
    if (event.key !== 'Tab') return;
    // Trap de foco: botão do menu (no header) + links e botões do painel.
    const button = document.getElementById(MENU_BUTTON_ID);
    const focusables = [
      ...(button ? [button] : []),
      ...Array.from(this.panel().nativeElement.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')),
    ];
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement as HTMLElement | null;
    const inside = !!active && focusables.includes(active);
    if (event.shiftKey && (active === first || !inside)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || !inside)) {
      event.preventDefault();
      first.focus();
    }
  }
}
