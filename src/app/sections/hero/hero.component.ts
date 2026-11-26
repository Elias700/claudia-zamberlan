import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { IMAGES, srcsetOf } from '../../core/data/media';
import { POSITIONING } from '../../core/data/site-content';
import { BgShiftDirective } from '../../core/animations/bg-shift.directive';
import { ImageZoomDirective } from '../../core/animations/image-zoom.directive';
import { ParallaxDirective } from '../../core/animations/parallax.directive';
import { ScrollAnimationService } from '../../core/animations/scroll-animation.service';
import { IconComponent } from '../../shared/icon/icon.component';
import { WhatsappButtonComponent } from '../../shared/whatsapp-button/whatsapp-button.component';

/**
 * Hero. Entrada 100% CSS (renderizada no SSR, não depende do chunk do GSAP → não atrasa o LCP):
 * o título visual é dividido em palavras no template e cada palavra sobe sob máscara (clone A3/A4).
 * No scroll: o conteúdo sobe mais rápido e a foto faz zoom (clone "transition flow" A9).
 */
@Component({
  selector: 'app-hero',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgOptimizedImage, BgShiftDirective, ImageZoomDirective, ParallaxDirective, IconComponent, WhatsappButtonComponent],
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.scss',
})
export class HeroComponent {
  private readonly anim = inject(ScrollAnimationService);

  protected readonly p = POSITIONING;
  protected readonly img = IMAGES.portraitBlackSuit;
  protected readonly srcset = srcsetOf(IMAGES.portraitBlackSuit);
  /** "Uma clínica com resultados de forma estruturada." em palavras; `resultados` em destaque. */
  protected readonly titleWords = POSITIONING.valuePromise.split(' ').map((w) => ({
    text: w,
    accent: w === 'resultados',
  }));

  protected goTo(event: MouseEvent, id: string): void {
    if (event.metaKey || event.ctrlKey) return;
    event.preventDefault();
    this.anim.scrollTo(id);
  }
}
