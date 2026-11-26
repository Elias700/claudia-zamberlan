import { Routes } from '@angular/router';
import { HomePageComponent } from './pages/home-page.component';

const notFound = () => import('./pages/not-found-page.component').then((m) => m.NotFoundPageComponent);

export const routes: Routes = [
  { path: '', component: HomePageComponent, pathMatch: 'full' },
  {
    path: 'politica-de-privacidade',
    loadComponent: () => import('./pages/privacy-page.component').then((m) => m.PrivacyPageComponent),
  },
  // /404 é pré-renderizada e vira /404.html no build (servida pelo Vercel com status 404).
  { path: '404', loadComponent: notFound },
  { path: '**', loadComponent: notFound },
];
