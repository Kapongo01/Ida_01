import { Injectable, inject } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router } from '@angular/router';
import { TokenService } from '../services/token.service';
import { ToastrService } from 'ngx-toastr';

@Injectable({ providedIn: 'root' })
export class RoleGuard implements CanActivate {
  private tokenService = inject(TokenService);
  private router = inject(Router);
  private toastr = inject(ToastrService);


  canActivate(route: ActivatedRouteSnapshot): boolean {
    const allowedRoles = route.data['roles'] as string[]; // 👈 agora aceita array
    const userRole = this.tokenService.getRole();

    if (!userRole || !allowedRoles.includes(userRole)) {
      this.toastr.error('Acesso negado: permissão insuficiente.');
      this.router.navigate(['/']);
      return false;
    }
    return true;
  }
}
