import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, finalize, map, of, shareReplay, switchMap, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { ApiResponse } from '../interfaces/api-response';
import { LoginData, LoginRequest } from '../interfaces/auth';
import { User } from '../interfaces/user';
import { apiUrl } from './api-url';
import { validateApiResponse } from './api-response.operator';

@Injectable({ providedIn: 'root' })
export class AuthService
{
  private readonly http = inject(HttpClient);
  private readonly currentUser = signal<User | null>(null);
  private loadingUser: Observable<User | null> | null = null;
  private authRevision = 0;
  readonly user = this.currentUser.asReadonly();
  readonly permissions = computed(() => new Set(this.currentUser()?.permissions ?? []));

  login(credentials: LoginRequest): Observable<ApiResponse<LoginData>>
  {
    const csrfCookieUrl = `${environment.apiBaseUrl.replace(/\/$/, '')}/sanctum/csrf-cookie`;

    return this.http.get<void>(csrfCookieUrl, { withCredentials: true }).pipe(
      switchMap(() => this.http.post<ApiResponse<LoginData>>(apiUrl('auth/login'), credentials, { withCredentials: true })),
      validateApiResponse<LoginData>(),
      tap((response) =>
      {
        if (!response.data?.user)
        {
          throw new Error('The login response did not include the authenticated user.');
        }
        this.authRevision++;
        this.loadingUser = null;
        this.currentUser.set(response.data.user);
      }),
    );
  }

  ensureUser(): Observable<User | null>
  {
    if (this.currentUser())
    {
      return of(this.currentUser());
    }
    if (this.loadingUser)
    {
      return this.loadingUser;
    }

    const revision = this.authRevision;
    this.loadingUser = this.http.get<ApiResponse<User>>(apiUrl('auth/user'), { withCredentials: true }).pipe(
      validateApiResponse<User>(),
      map((response) => response.data),
      tap((user) =>
      {
        if (this.authRevision === revision)
        {
          this.currentUser.set(user);
        }
      }),
      catchError(() =>
      {
        if (this.authRevision === revision)
        {
          this.currentUser.set(null);
        }
        return of(null);
      }),
      finalize(() =>
      {
        if (this.authRevision === revision)
        {
          this.loadingUser = null;
        }
      }),
      shareReplay({ bufferSize: 1, refCount: true }),
    );

    return this.loadingUser;
  }

  hasPermission(permission: number): boolean
  {
    return this.permissions().has(permission);
  }

  hasPermissions(permissions: readonly number[]): boolean
  {
    return permissions.length > 0 && permissions.every((permission) => this.hasPermission(permission));
  }

  hasAnyPermission(permissions: readonly number[]): boolean
  {
    return permissions.some((permission) => this.hasPermission(permission));
  }

  logout(): Observable<ApiResponse<null>>
  {
    return this.http.post<ApiResponse<null>>(apiUrl('auth/logout'), {}, { withCredentials: true }).pipe(
      validateApiResponse<null>(),
      tap(() => this.invalidateUser()),
    );
  }

  invalidateUser(): void
  {
    this.authRevision++;
    this.currentUser.set(null);
    this.loadingUser = null;
  }

  isAuthenticated(): boolean
  {
    return this.currentUser() !== null;
  }
}
