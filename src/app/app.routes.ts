import { Routes } from '@angular/router';
import { AUTH_ROUTES } from './routes/auth.routes';
import { requireAuth } from './auth/auth.guard';
import { MainLayout } from './components/layout/main-layout/main-layout';
import { USERS_ROUTES } from './routes/users.routes';

export const routes: Routes =
[
  {
    path: 'auth',
    children: AUTH_ROUTES,
  },
  {
    path: 'login',
    pathMatch: 'full',
    redirectTo: 'auth/login',
  },
  {
    path: '',
    component: MainLayout,
    canActivate: [requireAuth],
    canActivateChild: [requireAuth],
    children:
    [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'dashboard',
      },
      {
        path: 'dashboard',
        loadComponent: () => import('./pages/dashboard/dashboard').then((module) => module.Dashboard),
      },
      {
        path: 'users',
        children: USERS_ROUTES,
      },
    ],
  },
  {
    path: '**',
    redirectTo: 'auth/login',
  },
];
