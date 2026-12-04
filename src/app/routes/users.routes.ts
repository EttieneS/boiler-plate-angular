import { Routes } from '@angular/router';
import { requirePermissions } from '../auth/auth.guard';
import { Permission } from '../interfaces/permission';

export const USERS_ROUTES: Routes =
[
  {
    path: '',
    canActivate: [requirePermissions],
    data: { permissions: [Permission.UsersRead] },
    loadComponent: () => import('../pages/users/index/index').then((module) => module.Index),
  },
  {
    path: 'create',
    canActivate: [requirePermissions],
    data: { permissions: [Permission.UsersCreate, Permission.RolesRead, Permission.RolesAssign] },
    loadComponent: () => import('../pages/users/create/create').then((module) => module.Create),
  },
  {
    path: ':id/edit',
    canActivate: [requirePermissions],
    data: { permissions: [Permission.UsersUpdate, Permission.RolesRead, Permission.RolesAssign] },
    loadComponent: () => import('../pages/users/edit/edit').then((module) => module.Edit),
  },
];
