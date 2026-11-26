import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { VideoAsset } from '../../core/data/media';
import { IconComponent } from '../icon/icon.component';

const LIGHT_VIDEO_BYTES = 3 * 1024 * 1024;

/**
 * Vídeo com as regras do AGENTS.md §5.
 *
 * Decorativo (kind: 'decorative'):
 *   autoplay muted loop playsinline, sem controles, aria-hidden, preload="none" + pôster;
 *   o src só é definido quando chega perto da viewport; pausa fora dela;
 *   no celular e com prefers-reduced-motion mostra só o pôster (exceto arquivos ≤ 3 MB no celular).
 *
 * Conteúdo (kind: 'content'):
 *   nunca toca sozinho; pôster + botão de play grande; controles nativos; legendas (<track>)
 *   quando houver .vtt; transcrição opcional; pausa ao sair da tela.
 */
@Component({
  selector: 'app-smart-video',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent],
  host: {
    class: 'smart-video',
    '[class.smart-video--content]': 'isContent()',
    '[class.smart-video--decorative]': '!isContent()',
    '[style.--video-ratio]': 'ratio()',
  },
  templateUrl: './smart-video.component.html',
  styleUrl: './smart-video.component.scss',
})
export class SmartVideoComponent {
  readonly video = input.required<VideoAsset>();
  /** Texto do botão de play (conteúdo). */
  readonly playLabel = input<string>('Assistir ao vídeo');

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly destroyRef = inject(DestroyRef);
  private readonly videoEl = viewChild.required<ElementRef<HTMLVideoElement>>('videoEl');

  protected readonly isContent = computed(() => this.video().kind === 'content');
  protected readonly ratio = computed(() => `${this.video().width} / ${this.video().height}`);

  /** Conteúdo: true depois do primeiro play (esconde o botão grande). */
  protected readonly started = signal(false);

  constructor() {
    afterNextRender(() => {
      const el = this.videoEl().nativeElement;
      const v = this.video();
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const mobile = window.matchMedia('(max-width: 767.98px)').matches;

      if (v.kind === 'decorative') {
        const allowed = !reduced && (!mobile || v.bytes <= LIGHT_VIDEO_BYTES);
        if (!allowed) return; // fica só o pôster
        const io = new IntersectionObserver(
          ([entry]) => {
            if (entry.isIntersecting) {
              if (!el.getAttribute('src')) el.src = v.src; // carrega só perto da viewport
              el.play().catch(() => undefined);
            } else {
              el.pause();
            }
          },
          { rootMargin: '200px 0px' },
        );
        io.observe(this.host);
        this.destroyRef.onDestroy(() => {
          io.disconnect();
          el.pause();
        });
        return;
      }

      // Conteúdo: pausa quando sai da tela (o usuário iniciou o áudio; não deixar tocando escondido).
      const io = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting && !el.paused) el.pause();
      });
      io.observe(this.host);
      this.destroyRef.onDestroy(() => {
        io.disconnect();
        el.pause();
      });
    });
  }

  protected play(): void {
    const el = this.videoEl().nativeElement;
    this.started.set(true);
    el.play()
      .then(() => el.focus({ preventScroll: true }))
      .catch(() => undefined);
  }

  protected onPlay(): void {
    this.started.set(true);
  }
}
