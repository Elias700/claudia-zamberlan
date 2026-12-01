import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FooterComponent } from './shared/footer/footer.component';
import { HeaderComponent } from './shared/header/header.component';
import { IntroLoaderComponent } from './shared/intro-loader/intro-loader.component';
import { MobileMenuComponent } from './shared/mobile-menu/mobile-menu.component';
import { WhatsappFabComponent } from './shared/whatsapp-fab/whatsapp-fab.component';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterOutlet,
    HeaderComponent,
    MobileMenuComponent,
    FooterComponent,
    IntroLoaderComponent,
    WhatsappFabComponent,
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}
