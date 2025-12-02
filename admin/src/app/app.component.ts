import { Component, OnInit, inject } from '@angular/core';
import { Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService } from './core/services/auth.service';
import { CommonModule } from '@angular/common';


@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);

  title = 'admin';

  /** Inserted by Angular inject() migration for backwards compatibility */


  ngOnInit() {
    // Verificar autenticação ao iniciar
    this.authService.checkAuthentication();

    // Configurar listener de navegação
    this.setupRouterEvents();
  }

  private setupRouterEvents(): void {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        // Garantir que o monitoramento está ativo para usuários autenticados
        if (this.authService.isAuthenticated()) {
          console.log('Navegação detectada - sessão ativa');
        }
      });
  }
}