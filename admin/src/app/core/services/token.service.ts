import { Injectable } from '@angular/core';
import { UserData } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class TokenService {
  private TOKEN_KEY = 'auth_token';
  private USER_KEY = 'auth_user';

  saveToken(data: UserData): void {
    if (data.token) {
      localStorage.setItem(this.TOKEN_KEY, data.token);
    }
    localStorage.setItem(this.USER_KEY, JSON.stringify(data));
    console.log('💾 Token salvo:', {
      token: data.token ? 'SIM' : 'NÃO',
      user: data.name,
      role: data.role
    });
  }

  getToken(): UserData | null {
    const raw = localStorage.getItem(this.USER_KEY);
    const userData = raw ? (JSON.parse(raw) as UserData) : null;
    console.log('🔍 getToken - UserData:', userData ? `SIM (${userData.role})` : 'NÃO');
    return userData;
  }

  getAuthToken(): string | null {
    const token = localStorage.getItem(this.TOKEN_KEY);
    console.log('🔍 getAuthToken - Token:', token ? `SIM (${token.length} chars)` : 'NÃO');
    return token;
  }

  clearToken(): void {
    console.log('🗑️ Limpando tokens...');
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
  }

  isAuthenticated(): boolean {
    const hasToken = !!this.getAuthToken();
    console.log('🔐 isAuthenticated:', hasToken);
    return hasToken;
  }

  getRole(): string | null {
    const user = this.getToken();
    const role = user?.role || null;
    console.log('👤 getRole:', role);
    return role;
  }

  getUserName(): string | null {
    const user = this.getToken();
    return user?.name || null;
  }

  getEmail(): string | null {
    const user = this.getToken();
    return user?.email || null;
  }
}
