import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { BgShiftDirective } from '../../core/animations/bg-shift.directive';
import { CounterDirective } from '../../core/animations/counter.directive';
import { ImageMaskDirective } from '../../core/animations/image-mask.directive';
import { ParallaxDirective } from '../../core/animations/parallax.directive';
import { RevealDirective } from '../../core/animations/reveal.directive';
import { SplitTextDirective } from '../../core/animations/split-text.directive';
import { IMAGES, VIDEOS, srcsetOf } from '../../core/data/media';
import { ABOUT, POSITIONING, SECTIONS } from '../../core/data/site-content';
import { SmartVideoComponent } from '../../shared/smart-video/smart-video.component';

/**
 * Sobre a Claudia (clone: máscara diagonal A7 + parallax A8 + split de linhas A4).
 * Trajetória, formação e contadores só aparecem com dados reais (ABOUT.* ≠ null/vazio).
 * Vídeo de apresentação: smart-video de conteúdo (pôster + play, sem autoplay).
 */
@Component({
  selector: 'app-about',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgOptimizedImage,
    BgShiftDirective,
    CounterDirective,
    ImageMaskDirective,
    ParallaxDirective,
    RevealDirective,
    SplitTextDirective,
    SmartVideoComponent,
  ],
  templateUrl: './about.component.html',
  styleUrl: './about.component.scss',
})
export class AboutComponent {
  protected readonly s = SECTIONS.about;
  protected readonly about = ABOUT;
  protected readonly phrases = POSITIONING.keyPhrases;
  protected readonly roles = POSITIONING.roles;
  protected readonly img = IMAGES.portraitGreenBlazer;
  protected readonly srcset = srcsetOf(IMAGES.portraitGreenBlazer);
  protected readonly video = VIDEOS.presentation;
}
