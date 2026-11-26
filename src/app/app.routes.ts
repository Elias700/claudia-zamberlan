import { Routes } from '@angular/router';
import { HomePageComponent } from './pages/home-page.component';

export const routes: Routes = [
  { path: '', component: HomePageComponent, pathMatch: 'full' },
  {
    path: 'politica-de-privacidade',
    loadComponent: () => import('./pages/privacy-page.component').then((m) => m.PrivacyPageComponent),
  },
  { path: '**', redirectTo: '' },
];
