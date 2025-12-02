import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CanActivate} from '@angular/router';
import { TokenService } from '../services/token.service';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
  private tokenService = inject(TokenService);
  private router = inject(Router);



  canActivate(): boolean {
    if (!this.tokenService.isAuthenticated()) {
      this.router.navigate(['/login']);
      return false;
    }
    return true;
  }
}






