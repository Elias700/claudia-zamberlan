import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Intro (clone: preloader A1, adaptado): dois elos se encaixam e formam o "+", e a cortina sobe
 * com o easing "diveIn" do clone. Total ≈ 1,15s (AGENTS.md §4: ≤ 1,2s).
 *
 * - 100% CSS e renderizado no SSR: cobre o primeiro paint sem depender do JS, e some sozinho
 *   mesmo sem JS (nunca prende a página). Não bloqueia cliques (pointer-events: none).
 * - Uma vez por sessão: o script inline do index.html adiciona `.no-intro` no <html>
 *   a partir da 2ª página vista na sessão.
 * - prefers-reduced-motion: não aparece.
 * - Não atrasa o LCP: a imagem do hero carrega por baixo com prioridade.
 */
@Component({
  selector: 'app-intro-loader',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
  template: `
    <div class="intro">
      <svg class="intro__links" viewBox="0 0 120 80" focusable="false">
        <circle class="intro__ring intro__ring--l" cx="48" cy="40" r="26" pathLength="100" />
        <circle class="intro__ring intro__ring--r" cx="72" cy="40" r="26" pathLength="100" />
        <g class="intro__plus">
          <line x1="60" y1="33" x2="60" y2="47" />
          <line x1="53" y1="40" x2="67" y2="40" />
        </g>
      </svg>
    </div>
  `,
  styleUrl: './intro-loader.component.scss',
})
export class IntroLoaderComponent {}
