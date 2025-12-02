import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { TokenService } from '../core/services/token.service';
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';
import { Router } from '@angular/router';

export const AuthInterceptor: HttpInterceptorFn = (req, next) => {
  const tokenService = inject(TokenService);
  const router = inject(Router);

  // ✅ Use getAuthToken() para pegar apenas a string do token
  const token = tokenService.getAuthToken();

  console.log('🔐 [AuthInterceptor] INICIADO para URL:', req.url);
  console.log('🔐 [AuthInterceptor] Método:', req.method);
  console.log('🔐 [AuthInterceptor] Token disponível:', !!token);

  let authReq = req;

  // ✅ Adiciona token apenas se existir e não for requisição de login/register
  if (token && !req.url.includes('/login') && !req.url.includes('/register')) {
    authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
    console.log('🔐 [AuthInterceptor] Header Authorization ADICIONADO');
  } else if (req.url.includes('/login') || req.url.includes('/register')) {
    console.log('🔐 [AuthInterceptor] Requisição de auth, sem token');
  } else {
    console.log('🔐 [AuthInterceptor] Sem token disponível para requisição protegida');
  }

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      console.error('❌ [AuthInterceptor] ERRO HTTP:', {
        url: req.url,
        status: error.status,
        message: error.message
      });

      if (error.status === 401) {
        console.warn('🔐 [AuthInterceptor] 401 Unauthorized - limpando token');
        tokenService.clearToken();
        router.navigate(['/login']);
      }

      return throwError(() => error);
    })
  );
};
