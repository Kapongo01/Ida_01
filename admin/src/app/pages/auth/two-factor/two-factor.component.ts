import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { ToastService } from '../../../core/services/toast.service';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

interface TwoFactorResponse {
  token?: string;
  user?: { id: number; name: string; email: string; role: string };
}


@Component({
  selector: 'app-two-factor',
  standalone: true,
   imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './two-factor.component.html',
  styleUrls: ['./two-factor.component.scss']
})
export class TwoFactorComponent {
  private http = inject(HttpClient);
  private router = inject(Router);
  private toast = inject(ToastService);

  code = '';
  loading = false;
  baseUrl = 'http://127.0.0.1:8000/api/v1';


  verifyCode() {
    const email = localStorage.getItem('pending_2fa_email');
    if (!email) {
      this.toast.error('Sessão expirada. Faça login novamente.');
      this.router.navigate(['/login']);
      return;
    }

    this.loading = true;
    this.http.post<TwoFactorResponse>(`${this.baseUrl}/verify-2fa`, { email, code: this.code }).subscribe({
  next: (res) => {
    this.loading = false;
    if (res.token && res.user) {
      localStorage.removeItem('pending_2fa_email');
      this.toast.success('Verificação bem-sucedida!');
      this.router.navigate(['/']);
    } else {
      this.toast.error('Código inválido.');
    }
  },
  error: () => { // removemos _err
    this.loading = false;
    this.toast.error('Erro ao verificar código.');
  }
});


  }
}

