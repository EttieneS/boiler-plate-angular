import { Routes } from '@angular/router';
import { redirectAuthenticated } from '../auth/auth.guard';

export const AUTH_ROUTES: Routes =
[
  {
    path: 'login',
    loadComponent: () => import('../pages/auth/login/login').then((module) => module.Login),
    canActivate: [redirectAuthenticated],
  },
];
