import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { App } from './app';
import { HomePageComponent } from './pages/home-page.component';
import { IMAGE_PROVIDERS } from './core/media/image-loader';
import { SITE, WHATSAPP } from './core/data/site-content';
import { WhatsappService } from './core/contact/whatsapp.service';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App, HomePageComponent],
      providers: [provideRouter([]), ...IMAGE_PROVIDERS],
    }).compileComponents();
  });

  it('should create the app shell', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('home renders a single h1 with the main SEO terms', async () => {
    const fixture = TestBed.createComponent(HomePageComponent);
    await fixture.whenStable();
    const h1s = (fixture.nativeElement as HTMLElement).querySelectorAll('h1');
    expect(h1s.length).toBe(1);
    expect(h1s[0].textContent).toContain('Mentoria e consultoria de gestão para médicos e clínicas');
  });

  it('home sets title, description (140–160 chars) and JSON-LD', () => {
    TestBed.createComponent(HomePageComponent);
    expect(TestBed.inject(Title).getTitle()).toBe(SITE.title);
    const desc = TestBed.inject(Meta).getTag('name="description"')?.content ?? '';
    expect(desc.length).toBeGreaterThanOrEqual(140);
    expect(desc.length).toBeLessThanOrEqual(160);
    const ld = document.head.querySelector('#seo-jsonld')?.textContent ?? '';
    const types = (JSON.parse(ld)['@graph'] as { '@type': string }[]).map((n) => n['@type']);
    expect(types).toEqual(expect.arrayContaining(['WebSite', 'ProfessionalService', 'Person', 'FAQPage', 'VideoObject']));
  });
});

describe('WhatsappService', () => {
  it('builds wa.me links without number (current config) with the right message per context', () => {
    const wa = TestBed.inject(WhatsappService);
    expect(WHATSAPP.number).toBe(''); // TODO: quando o número for preenchido, ajustar este teste
    expect(wa.link('speaking')).toBe(`https://wa.me/?text=${encodeURIComponent(WHATSAPP.messages.speaking)}`);
    expect(wa.link()).toBe(`https://wa.me/?text=${encodeURIComponent(WHATSAPP.messages.default)}`);
  });
});
