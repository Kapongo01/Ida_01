// src/app/app.routes.ts
import { Routes } from '@angular/router';
import { LoginComponent } from './pages/auth/login/login.component';
import { LayoutComponent } from './shared/layout/layout.component';

export const routes: Routes = [
  // 🔹 Login route isolada
  { path: 'login', component: LoginComponent },

  // 🔹 Rotas protegidas e com layout
  {
    path: '',
    component: LayoutComponent,
    children: [
      {
        path: 'admin',
        loadChildren: () =>
          import('./pages/admin/admin.routes').then((m) => m.ADMIN_ROUTES),
      },
      {
        path: 'cliente',
        loadChildren: () =>
          import('./pages/cliente/cliente.routes').then((m) => m.CLIENTE_ROUTES),
      },
      // 👇 Redireciona a raiz para login
      { path: '', redirectTo: '/login', pathMatch: 'full' },
    ],
  },

  // 🔹 Fallback
  { path: '**', redirectTo: '/login' },
];
