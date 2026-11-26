import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { SITE } from '../core/data/site-content';
import { TESTIMONIALS } from '../core/data/testimonials';
import { homeJsonLd } from '../core/seo/json-ld';
import { SeoService } from '../core/seo/seo.service';
import { AboutComponent } from '../sections/about/about.component';
import { ContactComponent } from '../sections/contact/contact.component';
import { FaqComponent } from '../sections/faq/faq.component';
import { HeroComponent } from '../sections/hero/hero.component';
import { ManifestoComponent } from '../sections/manifesto/manifesto.component';
import { MethodComponent } from '../sections/method/method.component';
import { PillarsComponent } from '../sections/pillars/pillars.component';
import { ProblemComponent } from '../sections/problem/problem.component';
import { ServicesComponent } from '../sections/services/services.component';
import { SpeakingComponent } from '../sections/speaking/speaking.component';
import { TestimonialsComponent } from '../sections/testimonials/testimonials.component';

/**
 * Ordem das seções. Ajuste em relação ao briefing: "Sobre" vem depois dos pilares (como pedido)
 * e o "Método" fica logo após os serviços, para a âncora "Como trabalho" cobrir os dois.
 * Sem @defer: as seções com pin precisam medir o layout completo desde o início.
 */
@Component({
  selector: 'app-home-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    HeroComponent,
    ManifestoComponent,
    ProblemComponent,
    PillarsComponent,
    AboutComponent,
    ServicesComponent,
    MethodComponent,
    SpeakingComponent,
    TestimonialsComponent,
    FaqComponent,
    ContactComponent,
  ],
  template: `
    <app-hero />
    <app-manifesto />
    <app-problem />
    <app-pillars />
    <app-about />
    <app-services />
    <app-method />
    <app-speaking />
    @if (showTestimonials) {
      <app-testimonials />
    }
    <app-faq />
    <app-contact />
  `,
})
export class HomePageComponent {
  protected readonly showTestimonials = TESTIMONIALS.enabled && TESTIMONIALS.items.length > 0;

  constructor() {
    inject(SeoService).setPage({
      title: SITE.title,
      description: SITE.description,
      path: '/',
      jsonLd: homeJsonLd(),
    });
  }
}
