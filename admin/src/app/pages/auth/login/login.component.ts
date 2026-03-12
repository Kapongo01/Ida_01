import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ToastrService } from 'ngx-toastr';

import { AuthService, LoginTransformedResponse } from '../../../core/services/auth.service';
import { TokenService } from '../../../core/services/token.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent implements OnInit {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private toastr = inject(ToastrService);
  private tokenService = inject(TokenService);

  form!: FormGroup;
  loading = false;

  ngOnInit() {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });

    if (this.tokenService.isAuthenticated()) {
      console.log('🔐 Usuário já autenticado, redirecionando...');
      const role = this.tokenService.getRole();
      if (role) {
        this.redirectByRole(role);
      } else {
        console.warn('Role ausente ou inválido no token');
      }
    }
  }

submit() {
  if (this.form.invalid || this.loading) return;

  this.loading = true;
  const { email, password } = this.form.value;

  console.log('🔐 Iniciando login para:', email);

  this.auth.login(email, password).subscribe({
    next: (res: LoginTransformedResponse) => {
      console.log('✅ Resposta do login:', res);
      this.loading = false;

      if (res.requires_2fa) {
        this.toastr.info('Código de verificação necessário.');
        this.router.navigate(['/verify-2fa']);
        return;
      }

      if (res.success && res.user) {
        this.toastr.success(res.message || 'Login efetuado com sucesso');

        // ✅ VERIFICAÇÃO IMEDIATA - O token já foi salvo pelo AuthService
        console.log('🔍 Verificando token após login...');
        const token = this.tokenService.getAuthToken();
        const userData = this.tokenService.getToken();

        console.log('✅ Token disponível:', !!token);
        console.log('✅ UserData disponível:', !!userData);
        console.log('✅ Role do usuário:', userData?.role);

        if (userData?.role) {
          this.redirectByRole(userData.role);
        } else {
          console.error('❌ Role não encontrado após login');
          this.router.navigate(['/dashboard']);
        }
      } else {
        this.toastr.error(res.message || 'Credenciais inválidas');
      }
    },
    error: (error: unknown) => {
      console.error('❌ Erro no login:', error);
      this.loading = false;
      const errorMessage = this.extractErrorMessage(error);
      this.toastr.error(errorMessage);
    },
  });
}

private redirectByRole(role: string): void {
  const normalizedRole = role.toLowerCase();
  console.log('<i class="fas fa-sync-alt"></i> Redirecionando por role:', normalizedRole);

  // ✅ VERIFICAÇÃO FINAL ANTES DE REDIRECIONAR
  const token = this.tokenService.getAuthToken();
  const userData = this.tokenService.getToken();

  console.log('🔐 Token final:', !!token);
  console.log('👤 UserData final:', userData);

  switch (normalizedRole) {
    case 'admin':
      console.log('<i class="fas fa-bullseye"></i> Redirecionando para /admin');
      this.router.navigate(['/admin']);
      break;
    case 'user':
    case 'cliente':
      console.log('<i class="fas fa-bullseye"></i> Redirecionando para /cliente');
      this.router.navigate(['/cliente']);
      break;
    default:
      console.warn(`❓ Role "${normalizedRole}" desconhecido, redirecionando para dashboard`);
      this.router.navigate(['/dashboard']);
      break;
  }
}

// ✅ ADICIONE ESTE MÉTODO AQUI
  private extractErrorMessage(error: unknown): string {
    if (typeof error === 'string') return error;
    if (error instanceof Error) return error.message;

    if (error && typeof error === 'object') {
      const obj = error as Record<string, unknown>;
      const nestedError = obj['error'] as Record<string, unknown> | undefined;

      if (nestedError && typeof nestedError['message'] === 'string') {
        return nestedError['message'];
      }

      if (typeof obj['message'] === 'string') {
        return obj['message'];
      }
    }

    return 'Erro desconhecido no login';
  }
}
