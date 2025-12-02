import { Component, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';


interface StatsCard {
  title: string;
  value: number;
  icon: string;
  color: string;
  change?: number;
  description: string;
  route?: string;
}

interface RecentActivity {
  id: number;
  user: string;
  action: string;
  time: string;
  icon: string;
  color: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  // Data atual
  today = new Date();

  // Dados do usuário
  currentUser = computed(() => this.authService.getCurrentUser());

  // Estatísticas
  statsCards = signal<StatsCard[]>([
    {
      title: 'Total de Usuários',
      value: 1247,
      icon: 'fas fa-users',
      color: 'primary',
      change: 12.5,
      description: 'Crescimento mensal',
      route: '/admin/usuarios'
    },
    {
      title: 'Novos Cadastros',
      value: 89,
      icon: 'fas fa-user-plus',
      color: 'success',
      change: 8.2,
      description: 'Últimos 30 dias'
    },
    {
      title: 'Taxa de Atividade',
      value: 76.8,
      icon: 'fas fa-chart-line',
      color: 'info',
      change: 3.1,
      description: 'Usuários ativos'
    },
    {
      title: 'Pedidos Pendentes',
      value: 23,
      icon: 'fas fa-shopping-cart',
      color: 'warning',
      change: -2.4,
      description: 'Aguardando aprovação'
    }
  ]);

  // Atividades Recentes
  recentActivities = signal<RecentActivity[]>([
    {
      id: 1,
      user: 'Maria Silva',
      action: 'Cadastrou novo produto',
      time: '5 min atrás',
      icon: 'fas fa-box',
      color: 'success'
    },
    {
      id: 2,
      user: 'João Santos',
      action: 'Atualizou perfil',
      time: '12 min atrás',
      icon: 'fas fa-user-edit',
      color: 'info'
    },
    {
      id: 3,
      user: 'Ana Costa',
      action: 'Realizou pedido #1234',
      time: '25 min atrás',
      icon: 'fas fa-shopping-cart',
      color: 'primary'
    },
    {
      id: 4,
      user: 'Pedro Almeida',
      action: 'Solicitou redefinição de senha',
      time: '1 hora atrás',
      icon: 'fas fa-key',
      color: 'warning'
    },
    {
      id: 5,
      user: 'Carla Rodrigues',
      action: 'Completou verificação de conta',
      time: '2 horas atrás',
      icon: 'fas fa-check-circle',
      color: 'success'
    }
  ]);

  // Gráfico simulado (dados)
  chartData = signal({
    labels: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'],
    datasets: [
      {
        label: 'Novos Usuários',
        data: [65, 59, 80, 81, 56, 72],
        color: 'var(--primary)'
      },
      {
        label: 'Atividades',
        data: [28, 48, 40, 19, 86, 27],
        color: 'var(--success)'
      }
    ]
  });

  // Quick Actions
  quickActions = signal([
    {
      title: 'Gerenciar Usuários',
      description: 'Ver e editar usuários do sistema',
      icon: 'fas fa-users-cog',
      route: '/admin/usuarios',
      color: 'primary'
    },
    {
      title: 'Relatórios',
      description: 'Gerar relatórios de atividades',
      icon: 'fas fa-chart-bar',
      route: '/admin/relatorios',
      color: 'success'
    },
    {
      title: 'Configurações',
      description: 'Configurar sistema',
      icon: 'fas fa-cogs',
      route: '/admin/configuracoes',
      color: 'info'
    },
    {
      title: 'Suporte',
      description: 'Central de ajuda e suporte',
      icon: 'fas fa-headset',
      route: '/admin/suporte',
      color: 'warning'
    }
  ]);



  // Navegação
  navigateTo(route: string): void {
    this.router.navigate([route]);
  }

  // Formatação de números
  formatNumber(value: number): string {
    if (value >= 1000) {
      return (value / 1000).toFixed(1) + 'k';
    }
    return value.toString();
  }

  // Cor do change (positivo/negativo)
  getChangeClass(change: number | undefined): string {
    if (!change) return 'neutral';
    return change >= 0 ? 'positive' : 'negative';
  }

  getChangeIcon(change: number | undefined): string {
    if (!change) return 'fas fa-minus';
    return change >= 0 ? 'fas fa-arrow-up' : 'fas fa-arrow-down';
  }

  // Horário de saudação
  getGreeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bom dia';
    if (hour < 18) return 'Boa tarde';
    return 'Boa noite';
  }
}
