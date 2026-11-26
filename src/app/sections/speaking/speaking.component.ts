import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { BgShiftDirective } from '../../core/animations/bg-shift.directive';
import { MarqueeDirective } from '../../core/animations/marquee.directive';
import { RevealDirective } from '../../core/animations/reveal.directive';
import { SplitTextDirective } from '../../core/animations/split-text.directive';
import { VideoMaskDirective } from '../../core/animations/video-mask.directive';
import { IMAGES, srcsetOf } from '../../core/data/media';
import { SECTIONS, SPEAKING } from '../../core/data/site-content';
import { WhatsappButtonComponent } from '../../shared/whatsapp-button/whatsapp-button.component';

/**
 * Palestras (clone: janela que se abre com clip-path A18 via appVideoMask + marquee A22).
 * Ainda não há vídeo de palco nem fotos de palestras em public/ (TODO) — a mídia é o retrato,
 * e o appVideoMask aceita <video> quando houver material.
 * Temas (SPEAKING.topics) e logos de eventos só aparecem quando informados/autorizados.
 */
@Component({
  selector: 'app-speaking',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgOptimizedImage,
    BgShiftDirective,
    MarqueeDirective,
    RevealDirective,
    SplitTextDirective,
    VideoMaskDirective,
    WhatsappButtonComponent,
  ],
  templateUrl: './speaking.component.html',
  styleUrl: './speaking.component.scss',
})
export class SpeakingComponent {
  protected readonly s = SECTIONS.speaking;
  protected readonly speaking = SPEAKING;
  protected readonly img = IMAGES.portraitWhiteSuit;
  protected readonly srcset = srcsetOf(IMAGES.portraitWhiteSuit);
  /** Duas cópias para o loop contínuo do marquee (a 2ª é aria-hidden). */
  protected readonly marqueeCopies = [0, 1];
}
