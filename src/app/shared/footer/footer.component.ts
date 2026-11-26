import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MarqueeDirective } from '../../core/animations/marquee.directive';
import { ScrollAnimationService } from '../../core/animations/scroll-animation.service';
import { BRAND, CONTACT, NAV_LINKS, POSITIONING, PRIVACY_ROUTE } from '../../core/data/site-content';
import { IconComponent } from '../icon/icon.component';
import { WhatsappButtonComponent } from '../whatsapp-button/whatsapp-button.component';

/**
 * Rodapé: marca, posicionamento, links rápidos, redes (quando informadas), WhatsApp,
 * política de privacidade e ano dinâmico. Marquee lento com a assinatura (parado com reduced-motion).
 */
@Component({
  selector: 'app-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MarqueeDirective, IconComponent, WhatsappButtonComponent],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.scss',
})
export class FooterComponent {
  private readonly anim = inject(ScrollAnimationService);

  protected readonly brand = BRAND;
  protected readonly contact = CONTACT;
  protected readonly links = NAV_LINKS;
  protected readonly signature = POSITIONING.signature;
  protected readonly privacyRoute = PRIVACY_ROUTE;
  protected readonly year = new Date().getFullYear();
  protected readonly copies = [0, 1];

  protected onNav(event: MouseEvent, id: string): void {
    if (location.pathname !== '/' || event.metaKey || event.ctrlKey) return;
    event.preventDefault();
    this.anim.scrollTo(id);
  }
}
