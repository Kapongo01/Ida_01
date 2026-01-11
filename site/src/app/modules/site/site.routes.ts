import { Routes } from '@angular/router';

export const SITE_ROUTES: Routes = [
  {
    path: '',
    children: [

      {
        path: '',
        loadComponent: () =>
          import('./pages/home/home.component').then(m => m.HomeComponent),
      },

      

      // fallback interno do site
      { path: '**', redirectTo: '' },
    ],
  },
];
