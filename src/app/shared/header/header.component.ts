import { ChangeDetectionStrategy, Component, DestroyRef, afterNextRender, inject, signal } from '@angular/core';
import { ScrollAnimationService } from '../../core/animations/scroll-animation.service';
import { BRAND, NAV_LINKS } from '../../core/data/site-content';
import { MENU_BUTTON_ID, MENU_PANEL_ID, MenuService } from '../../core/menu/menu.service';
import { WhatsappButtonComponent } from '../whatsapp-button/whatsapp-button.component';

/**
 * Header fixo (clone: troca de tema por seção A19, hover de nav A25).
 * - As cores seguem `data-header-theme` no <html> (gravado por appBgShift).
 * - Âncoras rolam até a seção compensando o header e movem o foco (ScrollAnimationService.scrollTo).
 * - Menu mobile: só o botão fica aqui. O painel é o <app-mobile-menu> no nível raiz do app e o
 *   estado é do MenuService. O header nunca se esconde; com o menu aberto ele sobe de camada
 *   (--z-header-open) para o botão "Fechar" ficar acima do painel.
 */
@Component({
  selector: 'app-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [WhatsappButtonComponent],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
  host: {
    '[class.is-scrolled]': 'scrolled()',
    '[class.is-menu-open]': 'menu.isOpen()',
  },
})
export class HeaderComponent {
  private readonly anim = inject(ScrollAnimationService);
  protected readonly menu = inject(MenuService);

  protected readonly brand = BRAND;
  protected readonly links = NAV_LINKS;
  protected readonly menuButtonId = MENU_BUTTON_ID;
  protected readonly menuPanelId = MENU_PANEL_ID;
  protected readonly scrolled = signal(false);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const onScroll = () => {
        const s = window.scrollY > 24;
        if (s !== this.scrolled()) this.scrolled.set(s);
      };
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
      destroyRef.onDestroy(() => window.removeEventListener('scroll', onScroll));
    });
  }

  /** Na home, rola suavemente até a seção; em outras páginas, deixa o link navegar para /#id. */
  protected onNav(event: MouseEvent, id: string): void {
    if (location.pathname !== '/' || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    const wasOpen = this.menu.isOpen();
    this.menu.close(false);
    // Espera o scroll destravar antes de rolar.
    setTimeout(() => this.anim.scrollTo(id), wasOpen ? 60 : 0);
  }
}
