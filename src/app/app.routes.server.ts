import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  { path: 'politica-de-privacidade', renderMode: RenderMode.Prerender },
  { path: '404', renderMode: RenderMode.Prerender },
  // Qualquer outra URL: renderizada no servidor Node com status 404 (quando usado o server.mjs);
  // no Vercel (estático) quem responde é o /404.html.
  { path: '**', renderMode: RenderMode.Server, status: 404 },
];
