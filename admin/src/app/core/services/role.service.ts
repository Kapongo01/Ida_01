// role.service.ts - CRIE ESTE ARQUIVO
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';

export interface Role {
  id: number;
  name: string;
  description?: string;
  guard_name?: string;
}

@Injectable({
  providedIn: 'root'
})
export class RoleService {
  private http = inject(HttpClient);

  private apiUrl = 'http://localhost:8000/api';
  private rolesCache: Role[] | null = null;



  /**
   * Busca todos os roles da API
   */
  getRoles(): Observable<Role[]> {
    // Se já temos cache, retorna do cache
    if (this.rolesCache) {
      return of(this.rolesCache);
    }

    console.log('<i class="fas fa-users"></i> [RoleService] Buscando roles da API...');

    // Tenta buscar da API - ajuste a URL conforme sua API Laravel
    return this.http.get<{data: Role[]}>(`${this.apiUrl}/v1/roles`).pipe(
      map(response => response.data || response), // Adapta para diferentes formatos
      tap(roles => {
        console.log('✅ [RoleService] Roles carregados:', roles);
        this.rolesCache = roles; // Cache os roles
      }),
      catchError(error => {
        console.error('❌ [RoleService] Erro ao carregar roles, usando fallback:', error);
        // Fallback com roles básicos se a API falhar
        const fallbackRoles: Role[] = [
          { id: 1, name: 'admin', description: 'Administrador' },
          { id: 2, name: 'user', description: 'Usuário' }
        ];
        this.rolesCache = fallbackRoles;
        return of(fallbackRoles);
      })
    );
  }

  /**
   * Limpa o cache (útil após criar/editar roles)
   */
  clearCache(): void {
    this.rolesCache = null;
    console.log('🗑️ [RoleService] Cache limpo');
  }
}
