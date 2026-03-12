// src/app/pages/admin/usuarios/usuarios.component.ts
import { Component, OnInit, signal, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Validators, ValidatorFn } from '@angular/forms';
import { Subscription } from 'rxjs';
import { CrudService } from '../../../core/services/crud.service';
import { ModalService } from '../../../core/services/modal.service';
import { ModalComponent } from '../../../shared/modal/modal.component';
import { UserStoreService } from '../../../core/services/user-store.service';

// Interfaces locais
export interface FieldConfig {
  key: string;
  label: string;
  type: 'text' | 'email' | 'number' | 'password' | 'select' | 'textarea' | 'file' | 'date';
  placeholder?: string;
  required?: boolean;
  options?: { value: string | number; label: string }[];
  validators?: ValidatorFn[];
  accept?: string;
}

export type FormDataValue = Record<string, string | number | File>;

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  avatar?: string;
  created_at?: string;
  [key: string]: string | number | undefined;
}

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent],
  templateUrl: './usuarios.component.html',
  styleUrls: ['./usuarios.component.scss'],
})
export class UsuariosComponent implements OnInit, OnDestroy {
  private crudService = inject(CrudService);
  private modalService = inject(ModalService);
  private userStore = inject(UserStoreService);

  // Configuração dos campos do formulário
  userFields: FieldConfig[] = [
    {
      key: 'name',
      label: 'Nome completo',
      type: 'text',
      required: true,
      placeholder: 'Digite o nome completo',
      validators: [Validators.minLength(2)]
    },
    {
      key: 'email',
      label: 'Email',
      type: 'email',
      required: true,
      placeholder: 'exemplo@email.com',
      validators: [Validators.email]
    },
    {
      key: 'role',
      label: 'Perfil',
      type: 'select',
      required: true,
      options: [
        { value: 'admin', label: 'Administrador' },
        { value: 'user', label: 'Usuário' },
        { value: 'editor', label: 'Editor' }
      ]
    },
    {
      key: 'password',
      label: 'Senha',
      type: 'password',
      required: false,
      placeholder: 'Deixe em branco para manter atual'
    },
    {
      key: 'avatar',
      label: 'Foto de perfil',
      type: 'file',
      required: false,
      accept: 'image/*'
    }
  ];

  // Signals
  searchTerm = signal('');
  currentPage = signal(1);
  pageSize = signal(10);
  items = signal<User[]>([]);
  totalItems = signal(0);
  loading = signal(false);
  showModal = signal(false);
  modalLoading = signal(false);
  selectedUser = signal<User | null>(null);

  private usersSubscription!: Subscription;
  private operationSubscription!: Subscription;

  // Computed
  totalPages = signal(0);
  filteredUsers = signal<User[]>([]);

  ngOnInit() {
    // ✅ OUVE AS ATUALIZAÇÕES DO STORE
    this.usersSubscription = this.userStore.users$.subscribe(users => {
      console.log('<i class="fas fa-sync-alt"></i> UsuariosComponent: Recebendo usuários atualizados', users.length);
      this.items.set(users);
      this.totalItems.set(users.length);
      this.totalPages.set(Math.ceil(users.length / this.pageSize()));

      // ✅ ATUALIZAR FILTERED USERS
      const term = this.searchTerm().toLowerCase();
      if (!term) {
        this.filteredUsers.set(users);
      } else {
        this.filteredUsers.set(users.filter(user =>
          user.name.toLowerCase().includes(term) ||
          user.email.toLowerCase().includes(term) ||
          user.role.toLowerCase().includes(term)
        ));
      }

      this.loading.set(false);
    });

    // ✅ OUVE ESTADO DAS OPERAÇÕES
    this.operationSubscription = this.userStore.operationInProgress$.subscribe(loading => {
      console.log('<i class="fas fa-sync-alt"></i> UsuariosComponent: Operation loading:', loading);
      this.modalLoading.set(loading);

      if (!loading) {
        console.log('✅ UsuariosComponent: Fechando modal...');
        this.showModal.set(false);
        this.modalLoading.set(false);
      }
    });

    this.loadUsers();
  }

  ngOnDestroy() {
    if (this.usersSubscription) {
      this.usersSubscription.unsubscribe();
    }
    if (this.operationSubscription) {
      this.operationSubscription.unsubscribe();
    }
  }

  onCreate(): void {
    this.selectedUser.set(null);
    this.showModal.set(true);
  }

  onEdit(user: User): void {
    this.selectedUser.set(user);
    this.showModal.set(true);
  }

  onDelete(user: User): void {
    if (confirm(`Tem certeza que deseja excluir ${user.name}?`)) {
      this.userStore.deleteUser(user.id);
    }
  }

  onSaveUser(formData: FormDataValue | FormData): void {
    this.modalLoading.set(true);

    const user = this.selectedUser();

    if (user) {
      this.updateUser(user.id, formData);
    } else {
      this.createUser(formData);
    }
  }

  private updateUser(userId: number, formData: FormDataValue | FormData): void {
    if (formData instanceof FormData) {
      const password = formData.get('password');
      if (password === '' || password === null) {
        formData.delete('password');
      }

      if (formData.has('_method')) {
        formData.delete('_method');
      }
      formData.append('_method', 'PUT');

      console.log('<i class="fas fa-paper-plane"></i> FormData para UPDATE via Store:');
      formData.forEach((value, key) => {
        console.log(`${key}:`, value);
      });
    } else {
      const formDataObj = { ...formData };
      if (formDataObj['password'] === '' || formDataObj['password'] === null) {
        delete formDataObj['password'];
      }

      formData = { ...formDataObj, _method: 'PUT' } as FormDataValue;
    }

    // ✅ CORRIGIDO: Envia diretamente sem casting
    this.userStore.updateUser(userId, formData);
  }

  private createUser(formData: FormDataValue | FormData): void {
    console.log('<i class="fas fa-paper-plane"></i> Dados para CREATE via Store:', formData);
    // ✅ CORRIGIDO: Envia diretamente sem casting
    this.userStore.createUser(formData);
  }

  onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchTerm.set(value);
    this.currentPage.set(1);

    // ✅ ATUALIZAR FILTERED USERS
    const term = value.toLowerCase();
    const items = this.items();
    if (!term) {
      this.filteredUsers.set(items);
    } else {
      this.filteredUsers.set(items.filter(user =>
        user.name.toLowerCase().includes(term) ||
        user.email.toLowerCase().includes(term) ||
        user.role.toLowerCase().includes(term)
      ));
    }
  }

  onPageChange(page: number): void {
    this.currentPage.set(page);
  }

  getModalTitle(): string {
    return this.selectedUser() ? 'Editar Usuário' : 'Novo Usuário';
  }

  loadUsers(): void {
    this.loading.set(true);
    this.userStore.loadUsers();
  }

  getBadgeClass(role: string): string {
    const roleClassMap: Record<string, string> = {
      'admin': 'badge-admin',
      'user': 'badge-user',
      'editor': 'badge-editor'
    };
    return roleClassMap[role] || 'badge-user';
  }

  getInitialData(): Record<string, string | number> {
    if (!this.selectedUser()) {
      return {};
    }

    const user = this.selectedUser()!;
    return {
      name: user.name || '',
      email: user.email || '',
      role: user.role || 'user'
    };
  }

  getAvatarUrl(avatar: string | undefined): string {
    if (!avatar) {
      return 'http://localhost:8000/avatars/default.png';
    }
    return `http://localhost:8000/avatars/${avatar}`;
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.src = 'http://localhost:8000/avatars/default.png';
    img.onerror = null;
  }
}
