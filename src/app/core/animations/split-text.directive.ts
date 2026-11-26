import { Directive, input } from '@angular/core';
import { animateHost } from './animate-host';
import { MOTION, ease } from './motion';

/**
 * Split text (clone: animateTextA / animateTextH / animateTextP — A2, A3, A4).
 * - chars:  caracteres sobem (yPercent 50) girando em rotateY 90° → 0  (títulos)
 * - flip:   caracteres giram em rotateX 90° vindo da direita            (palavras de impacto)
 * - lines:  linhas com máscara sobem yPercent 110 → 0                  (parágrafos)
 * - words:  palavras com máscara sobem yPercent 110 → 0
 *
 * Acessibilidade: o SplitText aplica aria-label no host e aria-hidden nos pedaços.
 * Com prefers-reduced-motion o texto não é dividido.
 */
export type SplitMode = 'chars' | 'flip' | 'lines' | 'words';

@Directive({
  selector: '[appSplitText]',
  host: { 'data-anim': 'reveal' },
})
export class SplitTextDirective {
  readonly appSplitText = input<SplitMode | ''>('lines');
  /** 'scroll' = ao entrar na viewport; 'load' = assim que o app inicia (hero). */
  readonly splitTrigger = input<'scroll' | 'load'>('scroll');
  readonly splitDelay = input<number>(0);
  readonly splitStart = input<string>('top 88%');
  /** Soma o tempo restante do intro (hero). */
  readonly afterIntro = input<boolean>(false);

  constructor() {
    animateHost(({ kit, host, service }) => {
      if (kit.reduced) return;
      const { gsap, SplitText } = kit;
      const mode = this.appSplitText() || 'lines';
      const delay = this.splitDelay() + (this.afterIntro() ? service.introDelay() : 0);

      const play = (anim: gsap.core.Tween): gsap.core.Tween => {
        if (this.splitTrigger() === 'load') {
          anim.delay(delay).play();
        } else {
          kit.ScrollTrigger.create({
            trigger: host,
            start: this.splitStart(),
            once: true,
            onEnter: () => anim.delay(delay).play(),
          });
        }
        return anim;
      };

      if (mode === 'lines' || mode === 'words') {
        const byLines = mode === 'lines';
        SplitText.create(host, {
          type: byLines ? 'lines' : 'words',
          mask: byLines ? 'lines' : 'words',
          linesClass: 'split-line',
          wordsClass: 'split-word',
          autoSplit: byLines, // re-divide ao mudar fonte/largura
          onSplit: (self) =>
            play(
              gsap.fromTo(
                byLines ? self.lines : self.words,
                { yPercent: 110 },
                {
                  yPercent: 0,
                  duration: MOTION.durL,
                  stagger: byLines ? MOTION.stagger : MOTION.stagger / 2,
                  ease: ease('out'),
                  paused: true,
                },
              ),
            ),
        });
        return;
      }

      const split = SplitText.create(host, {
        type: 'words,chars',
        wordsClass: 'split-word',
        charsClass: 'split-char',
        smartWrap: true,
      });
      const from: gsap.TweenVars =
        mode === 'flip'
          ? { opacity: 0, rotateX: 90, x: '0.6em', transformOrigin: 'center bottom' }
          : { opacity: 0, yPercent: 50, rotateY: 90 };
      play(
        gsap.fromTo(split.chars, from, {
          opacity: 1,
          rotateX: 0,
          rotateY: 0,
          x: 0,
          yPercent: 0,
          duration: MOTION.durL,
          stagger: mode === 'flip' ? MOTION.stagger / 2 : MOTION.stagger / 4,
          ease: ease('out'),
          paused: true,
        }),
      );
    });
  }
}
