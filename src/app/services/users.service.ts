import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse } from '../interfaces/api-response';
import { RoleSummary, User, CreateUserRequest, UpdateUserRequest } from '../interfaces/user';
import { PaginatedDTO } from '../interfaces/paginated.dto';
import { apiUrl } from './api-url';
import { validateApiResponse } from './api-response.operator';

@Injectable({ providedIn: 'root' })
export class UsersService {
  private readonly http = inject(HttpClient);

  list(page = 1, perPage = 25): Observable<ApiResponse<PaginatedDTO<User>>> {
    return this.http.get<ApiResponse<PaginatedDTO<User>>>(apiUrl('users'), { params: { page, perPage } }).pipe(validateApiResponse<PaginatedDTO<User>>());
  }

  get(id: number): Observable<ApiResponse<User>> {
    return this.http.get<ApiResponse<User>>(apiUrl(`users/${id}`)).pipe(validateApiResponse<User>());
  }

  assignableRoles(): Observable<ApiResponse<RoleSummary[]>> {
    return this.http.get<ApiResponse<RoleSummary[]>>(apiUrl('roles/assignable')).pipe(validateApiResponse<RoleSummary[]>());
  }

  create(data: CreateUserRequest): Observable<ApiResponse<User>> {
    return this.http.post<ApiResponse<User>>(apiUrl('users'), data).pipe(validateApiResponse<User>());
  }

  update(id: number, data: UpdateUserRequest): Observable<ApiResponse<User>> {
    return this.http.put<ApiResponse<User>>(apiUrl(`users/${id}`), data).pipe(validateApiResponse<User>());
  }

  setActive(id: number, isActive: boolean): Observable<ApiResponse<User>> {
    return this.http.patch<ApiResponse<User>>(apiUrl(`users/${id}/status`), { isActive }).pipe(validateApiResponse<User>());
  }
}
