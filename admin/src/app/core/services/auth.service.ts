import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, throwError } from 'rxjs';
import { tap, catchError, map } from 'rxjs/operators';
import { TokenService } from './token.service';
import { ToastService } from './toast.service';
import { UserStoreService } from './user-store.service';

export interface UserData {
  id?: number;
  email: string;
  name: string;
  role: 'admin' | 'cliente';
  token: string;
  avatar?: string;
  avatar_url?: string;
  telefone?: string;
  dataNascimento?: string;
  two_factor_enabled?: boolean;
  [key: string]: unknown;

}

export interface LoginApiResponse {
  requires_2fa?: boolean;
  message?: string;
  token?: string;
  user?: UserData;
  success?: boolean;
}

export interface LoginTransformedResponse {
  requires_2fa?: boolean;
  message?: string;
  success?: boolean;
  user?: UserData;
  token?: string;
}

export interface TwoFactorPayload {
  user_id?: number;
  email?: string;
  enabled?: boolean;
}

export interface TwoFactorApiResponse {
  success?: boolean;
  message?: string;
  two_factor_enabled?: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private tokenService = inject(TokenService);
  private http = inject(HttpClient);
  private router = inject(Router);
  private toastService = inject(ToastService);
  private userStore = inject(UserStoreService);

  private baseUrl = 'http://127.0.0.1:8000/api/v1';
  loading = signal(false);

  private currentUser = signal<UserData | null>(null);
  private inactivityTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly INACTIVITY_TIMEOUT = 10 * 60 * 1000;

  public isAuthenticated = computed(() => this.tokenService.isAuthenticated());
  public userRole = computed(() => this.currentUser()?.role || this.tokenService.getRole());
  public userName = computed(() => this.currentUser()?.name || this.tokenService.getUserName());

  constructor() {
    this.initializeAuth();
  }

  private initializeAuth(): void {
    if (this.tokenService.isAuthenticated()) {
      const tokenData = this.tokenService.getToken();
      this.currentUser.set(tokenData);
      this.startInactivityMonitoring();
    }
  }

  // ======================================================
  // 🔐 LOGIN REAL VIA API (SEM MOCK)
  // ======================================================
  login(email: string, password: string): Observable<LoginTransformedResponse> {
    this.loading.set(true);
    console.log('🌐 Tentando login via API...', email);

    return this.http.post<LoginApiResponse>(`${this.baseUrl}/login`, { email, password }).pipe(
      map((response: LoginApiResponse) => {
        console.log('📥 Resposta da API:', response);

        if (response.requires_2fa) {
          this.toastService.info('Código de verificação necessário.');
          localStorage.setItem('pending_2fa_email', email);
          return { requires_2fa: true, message: response.message };
        }

        if (response.token && response.user) {
          const userData: UserData = {
            ...response.user,
            token: response.token,
          };

          console.log('✅ Token recebido:', response.token);
          this.tokenService.saveToken(userData); // ✅ compatível agora
          this.currentUser.set(userData);
          // ✅ ATUALIZA O STORE COM O USUÁRIO LOGADO
          this.userStore.loadCurrentUserProfile();
          this.startInactivityMonitoring();

          return {
            success: true,
            message: 'Login efetuado com sucesso',
            user: userData,
            token: response.token,
          };
        }

        throw new Error('Resposta da API inválida.');
      }),
      tap((result: LoginTransformedResponse) => {
        this.loading.set(false);
        if (result.success) {
          this.toastService.success('Login efetuado com sucesso!');
          setTimeout(() => this.router.navigate(['/dashboard']), 200);
        }
      }),
      catchError((error: unknown) => {
        this.loading.set(false);
        console.error('❌ Erro no login API:', error);

        let message = 'Erro ao autenticar. Verifique suas credenciais.';
        if (typeof error === 'object' && error !== null && 'status' in error) {
          const httpError = error as { status: number };
          if (httpError.status === 401) {
            message = 'Credenciais inválidas.';
          } else if (httpError.status === 0) {
            message = 'Servidor indisponível. Verifique se o backend está rodando.';
          }
        }

        this.toastService.error(message);
        return throwError(() => error);
      })
    );
  }

  logout(): void {
    this.tokenService.clearToken();
    this.currentUser.set(null);
     this.userStore.clear(); // ✅ LIMPA O STORE
    this.stopInactivityMonitoring();
    this.router.navigate(['/login']);
    this.toastService.info('Sessão terminada com sucesso');
  }

  private autoLogout(): void {
    this.tokenService.clearToken();
    this.currentUser.set(null);
    this.stopInactivityMonitoring();
    this.router.navigate(['/login']);
    this.toastService.warning('Sessão encerrada por inatividade');
  }

  private startInactivityMonitoring(): void {
    this.resetInactivityTimer();
    this.setupActivityListeners();
  }

  private stopInactivityMonitoring(): void {
    if (this.inactivityTimer) {
      clearTimeout(this.inactivityTimer);
      this.inactivityTimer = null;
    }
  }

  private setupActivityListeners(): void {
    const events = ['mousemove', 'keypress', 'click', 'scroll', 'touchstart'];

    events.forEach((event) => {
      document.addEventListener(event, () => this.resetInactivityTimer(), { passive: true });
    });

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) this.resetInactivityTimer();
    });
  }

  private resetInactivityTimer(): void {
    this.stopInactivityMonitoring();
    this.inactivityTimer = setTimeout(() => this.autoLogout(), this.INACTIVITY_TIMEOUT);
  }

  renewSession(): void {
    this.resetInactivityTimer();
    this.toastService.success('Sessão renovada');
  }

  getCurrentUser(): UserData | null {
    return this.currentUser() || this.tokenService.getToken();
  }

  hasRole(role: string): boolean {
    const userRole = this.userRole();
    return userRole === role;
  }

  getInactivityTimeout(): number {
    return this.INACTIVITY_TIMEOUT;
  }

  checkAuthentication(): boolean {
    if (this.tokenService.isAuthenticated() && !this.currentUser()) {
      const tokenData = this.tokenService.getToken();
      this.currentUser.set(tokenData);
      this.startInactivityMonitoring();
    }
    return this.tokenService.isAuthenticated();
  }

  toggleTwoFactor(identifier: string | number, isEnabled?: boolean): Observable<TwoFactorApiResponse> {
    const payload: TwoFactorPayload =
      typeof identifier === 'number'
        ? { user_id: identifier }
        : { email: identifier, enabled: isEnabled };

    return this.http.post<TwoFactorApiResponse>(`${this.baseUrl}/two-factor/toggle`, payload);
  }
}
