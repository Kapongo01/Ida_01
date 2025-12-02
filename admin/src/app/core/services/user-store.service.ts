// src/app/core/services/user-store.service.ts
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { CrudService } from './crud.service';
import { EventService } from './event.service';

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  avatar?: string;
  created_at?: string;
  telefone?: string;
  dataNascimento?: string;
  token?: string;
  [key: string]: string | number | undefined;
}

export interface UserUpdateData {
  name?: string;
  email?: string;
  role?: string;
  password?: string;
  avatar?: File | string; // ✅ Permite File para upload
  telefone?: string;
  dataNascimento?: string;
  _method?: string; // ✅ Adicionar para updates
}

@Injectable({
  providedIn: 'root'
})
export class UserStoreService {
  private crudService = inject(CrudService);
  private eventService = inject(EventService);

  private usersSource = new BehaviorSubject<User[]>([]);
  public users$ = this.usersSource.asObservable();

  private currentUserSource = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSource.asObservable();

  private operationInProgress = new BehaviorSubject<boolean>(false);
  public operationInProgress$ = this.operationInProgress.asObservable();

  constructor() {
    this.loadInitialCurrentUser();
  }

  loadUsers(): void {
    this.crudService.list<User>('users').subscribe({
      next: (users) => {
        console.log('✅ UserStore: Usuários carregados', users.length);
        this.usersSource.next(users);
      },
      error: (error) => {
        console.error('❌ UserStore: Erro ao carregar usuários', error);
      }
    });
  }

  updateUser(id: number, data: UserUpdateData | FormData): void {
    this.operationInProgress.next(true);
    
    // ✅ Converter UserUpdateData para FormData se necessário
    const requestData = this.prepareUserData(data, true);
    
    this.crudService.update<User>('users', id, requestData).subscribe({
      next: (updatedUser) => {
        console.log('✅ UserStore: Usuário atualizado', updatedUser);
        
        this.loadUsers();
        this.eventService.notifyUserUpdated(updatedUser);
        
        const currentUser = this.currentUserSource.value;
        if (currentUser && currentUser.id === id) {
          const updatedCurrentUser = { 
            ...currentUser, 
            ...updatedUser,
            token: currentUser.token
          };
          this.currentUserSource.next(updatedCurrentUser);
          localStorage.setItem('auth_user', JSON.stringify(updatedCurrentUser));
          this.eventService.notifyCurrentUserUpdated(updatedCurrentUser);
        }
        
        this.operationInProgress.next(false);
      },
      error: (error) => {
        console.error('❌ UserStore: Erro ao atualizar usuário', error);
        this.operationInProgress.next(false);
      }
    });
  }

  createUser(data: UserUpdateData | FormData): void {
    this.operationInProgress.next(true);
    
    // ✅ Converter UserUpdateData para FormData se necessário
    const requestData = this.prepareUserData(data, false);
    
    this.crudService.create<User>('users', requestData).subscribe({
      next: (newUser) => {
        console.log('✅ UserStore: Usuário criado');
        this.loadUsers();
        this.eventService.notifyUserCreated(newUser);
        this.operationInProgress.next(false);
      },
      error: (error) => {
        console.error('❌ UserStore: Erro ao criar usuário', error);
        this.operationInProgress.next(false);
      }
    });
  }

  deleteUser(id: number): void {
    this.operationInProgress.next(true);
    
    this.crudService.delete('users', id).subscribe({
      next: () => {
        console.log('✅ UserStore: Usuário excluído');
        this.loadUsers();
        this.eventService.notifyUsersUpdated();
        this.operationInProgress.next(false);
      },
      error: (error) => {
        console.error('❌ UserStore: Erro ao excluir usuário', error);
        this.operationInProgress.next(false);
      }
    });
  }

  loadCurrentUserProfile(): void {
    this.crudService.getById<User>('profile', '').subscribe({
      next: (user) => {
        console.log('✅ UserStore: Perfil carregado', user);
        this.currentUserSource.next(user);
        
        const currentToken = localStorage.getItem('auth_token');
        if (currentToken) {
          const userData = { ...user, token: currentToken };
          localStorage.setItem('auth_user', JSON.stringify(userData));
        }
        
        this.eventService.notifyCurrentUserUpdated(user);
      },
      error: (error) => {
        console.error('❌ UserStore: Erro ao carregar perfil', error);
        this.loadInitialCurrentUser();
      }
    });
  }

  // ✅ NOVO MÉTODO: Preparar dados para envio
  private prepareUserData(data: UserUpdateData | FormData, isUpdate: boolean): FormData | Partial<User> {
    // Se já é FormData, retorna diretamente
    if (data instanceof FormData) {
      if (isUpdate && !data.has('_method')) {
        data.append('_method', 'PUT');
      }
      return data;
    }

    // Se tem arquivo, converte para FormData
    const hasFile = data.avatar instanceof File;
    if (hasFile) {
      const formData = new FormData();
      
      Object.entries(data).forEach(([key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
          if (value instanceof File) {
            formData.append(key, value, value.name);
          } else {
            formData.append(key, String(value));
          }
        }
      });

      if (isUpdate) {
        formData.append('_method', 'PUT');
      }

      return formData;
    }

    // Se não tem arquivo, retorna objeto normal
    const userData: Partial<User> = {
      ...data,
      avatar: data.avatar as string | undefined // ✅ Converter para string
    };

    if (isUpdate) {
      return { ...userData, _method: 'PUT' };
    }

    return userData;
  }

  private loadInitialCurrentUser(): void {
    const tokenData = localStorage.getItem('auth_user');
    if (tokenData) {
      try {
        const user = JSON.parse(tokenData);
        this.currentUserSource.next(user);
      } catch (e) {
        console.error('❌ UserStore: Erro ao parsear user do localStorage', e);
      }
    }
  }

  clear(): void {
    this.usersSource.next([]);
    this.currentUserSource.next(null);
  }
}