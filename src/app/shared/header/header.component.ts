import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { ScrollAnimationService } from '../../core/animations/scroll-animation.service';
import { BRAND, NAV_LINKS } from '../../core/data/site-content';
import { WhatsappButtonComponent } from '../whatsapp-button/whatsapp-button.component';

/**
 * Header fixo (clone: troca de tema por seção A19, hover de nav A25, menu modal A33).
 * - As cores seguem `data-header-theme` no <html> (gravado por appBgShift).
 * - Âncoras rolam até a seção compensando o header e movem o foco (ScrollAnimationService.scrollTo).
 * - Menu mobile: aria-expanded/aria-controls, trap de foco, Esc fecha, scroll travado.
 */
@Component({
  selector: 'app-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [WhatsappButtonComponent],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
  host: {
    '[class.is-scrolled]': 'scrolled()',
    '[class.is-menu-open]': 'menuOpen()',
    '(document:keydown.escape)': 'closeMenu(true)',
  },
})
export class HeaderComponent {
  private readonly anim = inject(ScrollAnimationService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly menuButton = viewChild.required<ElementRef<HTMLButtonElement>>('menuButton');
  private readonly menuPanel = viewChild.required<ElementRef<HTMLElement>>('menuPanel');

  protected readonly brand = BRAND;
  protected readonly links = NAV_LINKS;
  protected readonly scrolled = signal(false);
  protected readonly menuOpen = signal(false);

  constructor() {
    afterNextRender(() => {
      const onScroll = () => {
        const s = window.scrollY > 24;
        if (s !== this.scrolled()) this.scrolled.set(s);
      };
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
      // Fecha o menu se a tela crescer até o layout desktop.
      const mq = window.matchMedia('(min-width: 75em)');
      const onMq = (e: MediaQueryListEvent) => e.matches && this.closeMenu(false);
      mq.addEventListener('change', onMq);
      this.destroyRef.onDestroy(() => {
        window.removeEventListener('scroll', onScroll);
        mq.removeEventListener('change', onMq);
        this.anim.lockScroll(false);
      });
    });
  }

  protected toggleMenu(): void {
    if (this.menuOpen()) {
      this.closeMenu(true);
      return;
    }
    this.menuOpen.set(true);
    this.anim.lockScroll(true);
    // Foco no primeiro link depois que o painel ficar visível.
    setTimeout(() => this.menuPanel().nativeElement.querySelector<HTMLElement>('a, button')?.focus(), 50);
  }

  closeMenu(returnFocus: boolean): void {
    if (!this.menuOpen()) return;
    this.menuOpen.set(false);
    this.anim.lockScroll(false);
    if (returnFocus) this.menuButton().nativeElement.focus();
  }

  /** Trap de foco dentro do menu aberto (o botão de fechar faz parte do ciclo). */
  protected onMenuKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Tab' || !this.menuOpen()) return;
    const focusables = [
      this.menuButton().nativeElement,
      ...Array.from(this.menuPanel().nativeElement.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')),
    ];
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /** Na home, rola suavemente até a seção; em outras páginas, deixa o link navegar para /#id. */
  protected onNav(event: MouseEvent, id: string): void {
    if (location.pathname !== '/' || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    const wasOpen = this.menuOpen();
    this.closeMenu(false);
    // Espera o scroll destravar antes de rolar.
    setTimeout(() => this.anim.scrollTo(id), wasOpen ? 60 : 0);
  }
}
