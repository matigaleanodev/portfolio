import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FragmentLinkDirective } from './ui/fragment-link.directive';
import { HeaderComponent } from './layout/header/header.component';
import { FooterComponent } from './layout/footer/footer.component';
import { ToastComponent } from './ui/toast/toast.component';
import { ChatComponent } from './sections/chat/chat.component';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    FragmentLinkDirective,
    HeaderComponent,
    FooterComponent,
    ChatComponent,
    ToastComponent,
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly chatModal = signal(false);
}
