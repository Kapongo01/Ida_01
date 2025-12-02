// header.component.ts
import { Component, Input, Output, EventEmitter, OnInit, inject, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TokenService } from '../../core/services/token.service';
import { AuthService } from '../../core/services/auth.service';

export interface User {
  id: number;
  name: string;
  email: string;
  avatar?: string;
  avatar_url?: string;
  role: string;
}

export interface Notification {
  id: number;
  message: string;
  icon: string;
  time: string;
  read: boolean;
}

export interface Message {
  id: number;
  sender: {
    name: string;
    avatar: string;
  };
  preview: string;
  time: string;
  read: boolean;
}

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements OnInit {
  private router = inject(Router);
  private toastr = inject(ToastrService);
  private tokenService = inject(TokenService);
  private authService = inject(AuthService);

  @Input() appName = 'Mercado30';
  @Input() currentUser: User | null = null;
  @Input() isAuthenticated = false;
  @Input() userRole = '';

  @Output() logoutEvent = new EventEmitter<void>();
  @Output() notificationClick = new EventEmitter<Notification>();
  @Output() messageClick = new EventEmitter<Message>();

  showNotifications = false;
  showMessages = false;
  showUserMenu = false;



  notifications: Notification[] = [
    {
      id: 1,
      message: 'Novo pagamento recebido de Maria Silva',
      icon: 'fas fa-money-bill-wave',
      time: '5 min atrás',
      read: false
    },
    {
      id: 2,
      message: 'Reunião agendada para amanhã às 10:00',
      icon: 'fas fa-calendar-alt',
      time: '1 hora atrás',
      read: true
    }
  ];

  messages: Message[] = [
    {
      id: 1,
      sender: {
        name: 'João Santos',
        avatar: 'avatar_1762368258_690b9b02cbfea.png'
      },
      preview: 'Preciso de ajuda com o pagamento...',
      time: '2 horas atrás',
      read: false
    }
  ];

  ngOnInit(): void {
    document.addEventListener('click', this.handleClickOutside.bind(this));
    this.loadCurrentUser();
  }

  private loadCurrentUser(): void {
    if (this.isAuthenticated && !this.currentUser) {
      const userFromAuth = this.authService.getCurrentUser();
      if (userFromAuth) {
        this.currentUser = {
          id: userFromAuth.id || 0,
          name: userFromAuth.name || 'Usuário',
          email: userFromAuth.email || '',
          avatar: userFromAuth.avatar,
          avatar_url: userFromAuth.avatar_url,
          role: userFromAuth.role || 'user'
        };
      }
    }
  }

  get unreadNotifications(): number {
    return this.notifications.filter(n => !n.read).length;
  }

  get unreadMessages(): number {
    return this.messages.filter(m => !m.read).length;
  }

  toggleNotifications(event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    this.showNotifications = !this.showNotifications;
    this.showMessages = false;
    this.showUserMenu = false;
  }

  toggleMessages(event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    this.showMessages = !this.showMessages;
    this.showNotifications = false;
    this.showUserMenu = false;
  }

  toggleUserMenu(event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    this.showUserMenu = !this.showUserMenu;
    this.showNotifications = false;
    this.showMessages = false;
  }

  onNotificationKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.toggleNotifications();
    }
  }

  onMessagesKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.toggleMessages();
    }
  }

  onUserMenuKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.toggleUserMenu();
    }
  }

  onDropdownItemKeydown(event: KeyboardEvent, action: string): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      switch (action) {
        case 'logout':
          this.logout();
          break;
        case 'notification':
          break;
        case 'message':
          break;
        default:
          break;
      }
    }
  }

  handleClickOutside(event: Event): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.action-item')) {
      this.showNotifications = false;
      this.showMessages = false;
      this.showUserMenu = false;
    }
  }

  logout(): void {
    this.authService.logout();
    this.logoutEvent.emit();
    this.showUserMenu = false;
    this.toastr.success('Logout realizado com sucesso');
    this.router.navigate(['/auth/login']);
  }

  onNotificationClick(notification: Notification): void {
    this.notificationClick.emit(notification);
    this.showNotifications = false;
  }

  onMessageClick(message: Message): void {
    this.messageClick.emit(message);
    this.showMessages = false;
  }

getAvatarUrl(avatar: string | null | undefined): string {
    if (avatar) {
      return avatar.startsWith('http') ? avatar : `assets/images/avatars/${avatar}`;
    }
    return 'assets/img/avatars/default.JPG';
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.src = 'assets/img/avatars/default.JPG';
  }

  @HostListener('document:keydown.escape')
  onEscapePress(): void {
    this.showNotifications = false;
    this.showMessages = false;
    this.showUserMenu = false;
  }
}
