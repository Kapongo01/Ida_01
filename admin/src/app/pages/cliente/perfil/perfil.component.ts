// src/app/pages/cliente/perfil/perfil.component.ts
import { Component, signal, computed, OnInit, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';

import { ToastService } from '../../../core/services/toast.service';
import { CrudService } from '../../../core/services/crud.service';
import { AuthService } from '../../../core/services/auth.service';
import { UserStoreService, User } from '../../../core/services/user-store.service';
import { EventService } from '../../../core/services/event.service';

interface Profile {
  id?: number;
  nome: string;
  email: string;
  avatar: string;
  telefone?: string;
  dataNascimento?: string;
  senha?: string;
  confirmarSenha?: string;
  idioma?: string;
  [key: string]: string | number | undefined;
}

interface FormOption {
  label: string;
  value: string;
}

interface FormField {
  key: keyof Profile;
  label: string;
  type: 'text' | 'email' | 'password' | 'date' | 'textarea' | 'select';
  required: boolean;
  placeholder?: string;
  options?: FormOption[];
}

@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './perfil.component.html',
  styleUrls: ['./perfil.component.scss']
})
export class PerfilComponent implements OnInit, OnDestroy {
  private authService = inject(AuthService);
  private toastService = inject(ToastService);
  private crudService = inject(CrudService);
  private userStore = inject(UserStoreService);
  private eventService = inject(EventService);
  private router = inject(Router);

  private userSubscription!: Subscription;
  private eventSubscription!: Subscription;

  currentUser = computed(() => this.authService.getCurrentUser());

  profileData = signal<Profile>({
    nome: '',
    email: '',
    avatar: '/assets/avatars/default.jpg',
    telefone: '',
    dataNascimento: ''
  });

  loading = signal(false);
  activeTab = signal<'profile' | 'password' | 'security' | 'preferences'>('profile');

  passwordData = signal<{
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }>({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  ngOnInit() {
    this.userSubscription = this.userStore.currentUser$.subscribe(user => {
      console.log('<i class="fas fa-sync-alt"></i> Perfil: Usuário atualizado via Store', user?.name);
      this.updateProfileFromUser(user);
    });

    this.eventSubscription = this.eventService.events$.subscribe(event => {
      console.log('<i class="fas fa-bullseye"></i> Perfil: Recebeu evento', event.type);

      if (event.type === EventService.CURRENT_USER_UPDATED) {
        console.log('<i class="fas fa-sync-alt"></i> Perfil: Atualizando via evento', (event.payload as User)?.name);
        this.updateProfileFromUser(event.payload as User);
      }
    });

    this.loadUserProfile();
  }

  ngOnDestroy() {
    if (this.userSubscription) {
      this.userSubscription.unsubscribe();
    }
    if (this.eventSubscription) {
      this.eventSubscription.unsubscribe();
    }
  }

  setActiveTab(tab: 'profile' | 'password' | 'security' | 'preferences'): void {
    this.activeTab.set(tab);
  }

  private updateProfileFromUser(user: User | null): void {
    if (!user) return;

    this.profileData.set({
      id: user.id,
      nome: user.name || '',
      email: user.email || '',
      avatar: user.avatar || '/assets/avatars/default.jpg',
      telefone: user.telefone || '',
      dataNascimento: user.dataNascimento || ''
    });
  }

  private loadUserProfile(): void {
    const user = this.currentUser();
    if (!user?.email) return;
    this.userStore.loadCurrentUserProfile();
  }

  updateProfile(): void {
    this.loading.set(true);
    const data = { ...this.profileData() };
    const profileId = data.id;

    delete data['senha'];
    delete data['confirmarSenha'];

    if (profileId) {
      this.userStore.updateUser(Number(profileId), data);
    } else {
      this.crudService.create<Profile>('users', data).subscribe({
        next: (res: Profile) => {
          this.profileData.set(res);
          this.loading.set(false);
          this.toastService.success('Perfil criado!');
          this.userStore.loadCurrentUserProfile();
        },
        error: (err: unknown) => {
          console.error(err);
          this.loading.set(false);
          this.toastService.error('Erro ao criar perfil');
        }
      });
    }

    this.loading.set(false);
  }

  changePassword(): void {
    const pass = this.passwordData();
    if (pass.newPassword !== pass.confirmPassword) {
      this.toastService.error('As senhas não coincidem!');
      return;
    }
    if (pass.newPassword.length < 6) {
      this.toastService.error('Senha deve ter pelo menos 6 caracteres!');
      return;
    }

    const profileId = this.profileData().id;
    if (!profileId) {
      this.toastService.error('Perfil não encontrado');
      return;
    }

    this.loading.set(true);
    this.crudService.update<Profile>('users', profileId, { senha: pass.newPassword }).subscribe({
      next: () => {
        this.loading.set(false);
        this.passwordData.set({ currentPassword: '', newPassword: '', confirmPassword: '' });
        this.toastService.success('Senha alterada com sucesso!');
      },
      error: (err: unknown) => {
        console.error(err);
        this.loading.set(false);
        this.toastService.error('Erro ao alterar senha');
      }
    });
  }

  onAvatarUpload(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    this.loading.set(true);
    this.crudService.uploadFile(file, 'perfis', 'avatar').subscribe({
      next: (res: { url: string }) => {
        const updatedData = { ...this.profileData(), avatar: res.url };
        const profileId = this.profileData().id;
        if (!profileId) {
          this.loading.set(false);
          this.toastService.error('Perfil não encontrado');
          return;
        }
        this.crudService.update<Profile>('users', profileId, updatedData).subscribe({
          next: (profile: Profile) => {
            this.profileData.set(profile);
            this.loading.set(false);
            this.toastService.success('Foto de perfil atualizada!');
          },
          error: (err: unknown) => {
            console.error(err);
            this.loading.set(false);
            this.toastService.error('Erro ao atualizar foto de perfil');
          }
        });
      },
      error: (err: unknown) => {
        console.error(err);
        this.loading.set(false);
        this.toastService.error('Erro ao enviar imagem');
      }
    });
  }

  deleteAccount(): void {
    if (!confirm('Tem certeza que deseja excluir sua conta?')) return;
    const profileId = this.profileData().id;
    if (!profileId) {
      this.toastService.error('Perfil não encontrado');
      return;
    }

    this.loading.set(true);
    this.crudService.delete('users', profileId).subscribe({
      next: () => {
        this.loading.set(false);
        this.authService.logout();
        this.toastService.info('Conta excluída com sucesso!');
        this.router.navigate(['/login']);
      },
      error: (err: unknown) => {
        console.error(err);
        this.loading.set(false);
        this.toastService.error('Erro ao excluir conta');
      }
    });
  }

  getFieldsForTab(tab: 'profile' | 'password' | 'security' | 'preferences'): FormField[] {
    if (tab === 'profile') {
      return [
        { key: 'nome', label: 'Nome', type: 'text', required: true },
        { key: 'email', label: 'Email', type: 'email', required: true },
        { key: 'telefone', label: 'Telefone', type: 'text', required: false },
        { key: 'dataNascimento', label: 'Data de Nascimento', type: 'date', required: false }
      ];
    }

    if (tab === 'preferences') {
      return [{
        key: 'idioma',
        label: 'Idioma',
        type: 'select',
        required: true,
        options: [
          { label: 'Português', value: 'pt' },
          { label: 'Inglês', value: 'en' },
          { label: 'Espanhol', value: 'es' }
        ]
      }];
    }

    return [];
  }

  getPasswordStrength(): 'weak' | 'medium' | 'strong' {
    const password = this.passwordData().newPassword;
    if (!password || password.length < 6) return 'weak';
    if (password.length < 8) return 'medium';
    return 'strong';
  }

  getPasswordStrengthText(): string {
    switch (this.getPasswordStrength()) {
      case 'weak': return 'Senha fraca';
      case 'medium': return 'Senha média';
      case 'strong': return 'Senha forte';
      default: return 'Senha fraca';
    }
  }

  savePreferences(): void {
    this.loading.set(true);
    setTimeout(() => {
      this.loading.set(false);
      this.toastService.success('Preferências salvas!');
    }, 1000);
  }

  getProfileValue(key: keyof Profile): string {
    return this.profileData()[key]?.toString() ?? '';
  }

  setProfileValue(key: keyof Profile, value: string): void {
    const updated = { ...this.profileData(), [key]: value };
    this.profileData.set(updated);
  }

  handleInputEvent(event: Event, key: keyof Profile): void {
    const target = event.target as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
    this.setProfileValue(key, target.value);
  }

  onToggle2FA(event: Event): void {
    const checkbox = event.target as HTMLInputElement;
    const isEnabled = checkbox.checked;

    const user = this.currentUser();

    if (user?.email) {
      this.loading.set(true);

      this.authService.toggleTwoFactor(user.email, isEnabled).subscribe({
        next: () => {
          this.loading.set(false);
          this.toastService.success(`Autenticação em dois fatores ${isEnabled ? 'ativada' : 'desativada'}!`);
        },
        error: (err: unknown) => {
          console.error(err);
          this.loading.set(false);
          checkbox.checked = !isEnabled;
          this.toastService.error('Erro ao alterar configuração de segurança');
        }
      });
    } else {
      this.toastService.error('Usuário não encontrado');
      checkbox.checked = !isEnabled;
    }
  }
}
