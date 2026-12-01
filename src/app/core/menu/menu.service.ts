import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { ScrollAnimationService } from '../animations/scroll-animation.service';

/** ids compartilhados entre o botão (no header) e o painel (no nível raiz do app). */
export const MENU_BUTTON_ID = 'menu-button';
export const MENU_PANEL_ID = 'menu-panel';

/**
 * Estado único do menu mobile. O header (botão) e o painel (MobileMenuComponent) leem daqui;
 * nenhum dos dois guarda estado próprio.
 * Trava de rolagem: Lenis parado + overflow hidden no <html> (sem position: fixed no body).
 */
@Injectable({ providedIn: 'root' })
export class MenuService {
  private readonly anim = inject(ScrollAnimationService);
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  private readonly openState = signal(false);
  readonly isOpen = this.openState.asReadonly();

  open(): void {
    if (this.openState()) return;
    this.openState.set(true);
    this.anim.lockScroll(true);
  }

  /** @param returnFocus devolve o foco ao botão do menu (Esc, botão "Fechar"). */
  close(returnFocus = false): void {
    if (!this.openState()) return;
    this.openState.set(false);
    this.anim.lockScroll(false);
    if (returnFocus && this.isBrowser) {
      this.document.getElementById(MENU_BUTTON_ID)?.focus();
    }
  }

  toggle(): void {
    if (this.openState()) this.close(true);
    else this.open();
  }
}
