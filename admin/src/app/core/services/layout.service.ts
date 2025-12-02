import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface SidebarMenuItem {
  id: string;
  label: string;
  icon: string;
  route: string | string[];
  sectionTitle?: string;
  badge?: string | number;
  roles?: string[];
}


@Injectable({ providedIn: 'root' })
export class LayoutService {
  private sidebarCollapsed = new BehaviorSubject<boolean>(false);
  public sidebarCollapsed$ = this.sidebarCollapsed.asObservable();

private adminMenu: SidebarMenuItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: 'fas fa-chart-line',
    route: '/admin/dashboard',
    roles: ['admin']
  },
  {
    id: 'usuarios',
    label: 'Usuários',
    icon: 'fas fa-users',
    route: '/admin/usuarios',
    roles: ['admin']
  },
  {
    id: 'profile',
    label: 'Meu Perfil',
    icon: 'fas fa-user-cog',
    route: '/admin/profile',
    roles: ['admin']
  }
];

private userMenu: SidebarMenuItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: 'fas fa-chart-pie',
    route: '/cliente/dashboard',
    roles: ['user']
  },
  {
    id: 'perfil',
    label: 'Meu Perfil',
    icon: 'fas fa-user', //
    route: '/cliente/perfil',
    roles: ['user']
  }
];

  constructor() {
    // Carregar estado do sidebar
    const savedState = localStorage.getItem('sidebar-collapsed');
    if (savedState) {
      this.sidebarCollapsed.next(JSON.parse(savedState));
    }
  }

  toggleSidebar() {
    const newState = !this.sidebarCollapsed.value;
    this.sidebarCollapsed.next(newState);
    localStorage.setItem('sidebar-collapsed', JSON.stringify(newState));
  }

  setSidebarState(collapsed: boolean) {
    this.sidebarCollapsed.next(collapsed);
    localStorage.setItem('sidebar-collapsed', JSON.stringify(collapsed));
  }

  getMenuByRole(role: string): SidebarMenuItem[] {
    switch (role) {
      case 'admin':
        return this.adminMenu;
      case 'user':
        return this.userMenu;
      default:
        return [];
    }
  }

  getSidebarTitle(role: string): string {
    switch (role) {
      case 'admin':
        return 'Administração';
      case 'user':
        return 'Minha Conta';
      default:
        return 'Menu';
    }
  }
}
