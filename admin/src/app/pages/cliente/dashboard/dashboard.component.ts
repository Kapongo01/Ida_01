// src/app/pages/cliente/dashboard/dashboard.component.ts
import { Component, signal, inject, OnDestroy } from '@angular/core'; // ✅ removed computed
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';

import { AuthService } from '../../../core/services/auth.service';
import { UserStoreService, User } from '../../../core/services/user-store.service';
import { EventService } from '../../../core/services/event.service';

@Component({
  selector: 'app-user-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnDestroy {
  private authService = inject(AuthService);
  private userStore = inject(UserStoreService);
  private eventService = inject(EventService);
  private router = inject(Router);

  private userSubscription!: Subscription;
  private eventSubscription!: Subscription;

  today = new Date();
  currentUser = signal<User | null>(null); // ✅ tipo específico

  userStats = signal([
    {
      title: 'Meus Pedidos',
      value: 12,
      icon: 'fas fa-shopping-bag',
      color: 'primary',
      route: '/user/pedidos'
    },
    {
      title: 'Favoritos',
      value: 8,
      icon: 'fas fa-heart',
      color: 'danger',
      route: '/user/favoritos'
    },
    {
      title: 'Cupons Ativos',
      value: 3,
      icon: 'fas fa-tag',
      color: 'success'
    },
    {
      title: 'Avaliações',
      value: 7,
      icon: 'fas fa-star',
      color: 'warning'
    }
  ]);

  userActivities = signal([
    {
      id: 1,
      action: 'Pedido #1234 realizado',
      description: 'Status: Em processamento',
      time: '2 horas atrás',
      icon: 'fas fa-shopping-cart',
      color: 'primary'
    },
    {
      id: 2,
      action: 'Produto adicionado aos favoritos',
      description: 'Smartphone Samsung Galaxy',
      time: '1 dia atrás',
      icon: 'fas fa-heart',
      color: 'danger'
    },
    {
      id: 3,
      action: 'Avaliação enviada',
      description: '⭐️⭐️⭐️⭐️⭐️ para Loja Tech',
      time: '2 dias atrás',
      icon: 'fas fa-star',
      color: 'warning'
    }
  ]);

  quickActions = signal([
    {
      title: 'Meus Pedidos',
      description: 'Acompanhe seus pedidos',
      icon: 'fas fa-clipboard-list',
      route: '/user/pedidos',
      color: 'primary'
    },
    {
      title: 'Meu Perfil',
      description: 'Atualize suas informações',
      icon: 'fas fa-user-edit',
      route: '/user/perfil',
      color: 'success'
    },
    {
      title: 'Favoritos',
      description: 'Produtos salvos',
      icon: 'fas fa-heart',
      route: '/user/favoritos',
      color: 'danger'
    },
    {
      title: 'Suporte',
      description: 'Precisa de ajuda?',
      icon: 'fas fa-headset',
      route: '/user/suporte',
      color: 'info'
    }
  ]);

  constructor() {
    this.userSubscription = this.userStore.currentUser$.subscribe(user => {
      console.log('<i class="fas fa-sync-alt"></i> Dashboard: Usuário atualizado via Store', user?.name);
      this.currentUser.set(user);
    });

    this.eventSubscription = this.eventService.events$.subscribe(event => {
      console.log('<i class="fas fa-bullseye"></i> Dashboard: Recebeu evento', event.type);

      if (event.type === EventService.CURRENT_USER_UPDATED) {
        console.log('<i class="fas fa-sync-alt"></i> Dashboard: Atualizando usuário via evento', (event.payload as User)?.name);
        this.currentUser.set(event.payload as User);
      }

      if (event.type === EventService.USER_UPDATED) {
        const updatedUser = event.payload as User;
        const currentUser = this.currentUser();

        if (currentUser && currentUser.id === updatedUser.id) {
          console.log('<i class="fas fa-sync-alt"></i> Dashboard: Atualizando usuário logado via USER_UPDATED');
          const updatedCurrentUser = {
            ...currentUser,
            ...updatedUser,
            token: currentUser.token
          };
          this.currentUser.set(updatedCurrentUser);
        }
      }
    });

    if (this.authService.isAuthenticated()) {
      this.userStore.loadCurrentUserProfile();
    }
  }

  ngOnDestroy() {
    if (this.userSubscription) {
      this.userSubscription.unsubscribe();
    }
    if (this.eventSubscription) {
      this.eventSubscription.unsubscribe();
    }
  }

  navigateTo(route: string): void {
    this.router.navigate([route]);
  }

  getGreeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bom dia';
    if (hour < 18) return 'Boa tarde';
    return 'Boa noite';
  }
}
