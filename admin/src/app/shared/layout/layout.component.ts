import { Component, Input, Output, EventEmitter, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, NavigationEnd } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HeaderComponent, User } from '../header/header.component';
import { FooterComponent } from '../footer/footer.component';
import { LayoutService, SidebarMenuItem } from '../../core/services/layout.service';
import { ThemeService } from '../../core/services/theme.service';
import { TokenService } from '../../core/services/token.service';
import { UserData } from '../../core/services/auth.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, HeaderComponent, FooterComponent],
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.scss']
})
export class LayoutComponent implements OnInit {
  private router = inject(Router);
  private layoutService = inject(LayoutService);
  public themeService = inject(ThemeService);
  private tokenService = inject(TokenService);

  @Input() appName = 'Admin';
  @Input() showSidebar = true;

  @Output() logout = new EventEmitter<void>();
  @Output() themeChange = new EventEmitter<string>();

  currentUser: User | null = null;
  isAuthenticated = false;
  userRole = '';
  sidebarTitle = 'Menu';
  sidebarMenu: SidebarMenuItem[] = [];

  sidebarCollapsed = false;
  selectedTheme = 'default';
  availableThemes: string[] = [];

  ngOnInit() {
    // Verificar autenticação
    this.checkAuthentication();

    // Configurar temas
    this.availableThemes = this.themeService.getAvailableThemes();
    this.selectedTheme = localStorage.getItem('app-theme') || 'default';

    // Configurar sidebar
    this.layoutService.sidebarCollapsed$.subscribe(collapsed => {
      this.sidebarCollapsed = collapsed;
    });

    // Fechar sidebar no mobile ao navegar
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd && window.innerWidth < 768) {
        this.layoutService.setSidebarState(true);
      }
    });
  }

  checkAuthentication() {
    this.isAuthenticated = this.tokenService.isAuthenticated();

    if (this.isAuthenticated) {
      this.userRole = this.tokenService.getRole() || '';
      const authData = this.tokenService.getToken();
      this.currentUser = this.mapAuthToUser(authData);

      this.sidebarMenu = this.layoutService.getMenuByRole(this.userRole);
      this.sidebarTitle = this.layoutService.getSidebarTitle(this.userRole);
    } else {
      this.sidebarMenu = [];
      this.currentUser = null;
    }
  }

  /**
   * <i class="fas fa-sync-alt"></i> Converte UserData (do token) para User (usado no HeaderComponent)
   */
  private mapAuthToUser(authData: UserData | null): User | null {
    if (!authData) return null;
    return {
      id: authData.id ?? 1,
      name: authData.name ?? 'Usuário',
      email: authData.email ?? 'user@example.com',
      avatar: authData.avatar_url ?? authData.avatar ?? '/assets/avatars/default.jpg',
      role: authData.role ?? 'user'
    };
  }

  getUserName(): string {
    const email = this.tokenService.getEmail();
    return email ? email.split('@')[0] : 'Utilizador';
  }

  toggleSidebar() {
    this.layoutService.toggleSidebar();
  }

  onLogout() {
    this.tokenService.clearToken();
    this.logout.emit();
    this.router.navigate(['/']);
  }

  onThemeChange() {
    this.themeService.setTheme(this.selectedTheme);
    this.themeChange.emit(this.selectedTheme);
  }

  isActive(menuItem: SidebarMenuItem): boolean {
    const url = Array.isArray(menuItem.route)
      ? this.router.createUrlTree(menuItem.route).toString()
      : menuItem.route;

    return this.router.isActive(url, {
      paths: 'subset',
      queryParams: 'ignored',
      fragment: 'ignored',
      matrixParams: 'ignored'
    });
  }
}
