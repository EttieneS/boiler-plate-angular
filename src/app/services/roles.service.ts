import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse } from '../interfaces/api-response';
import { Permission, Role, SaveRoleRequest } from '../interfaces/role';
import { PaginatedDTO } from '../interfaces/paginated.dto';
import { apiUrl } from './api-url';
import { validateApiResponse } from './api-response.operator';

@Injectable({ providedIn: 'root' })
export class RolesService {
  private readonly http = inject(HttpClient);

  list(page = 1, perPage = 25): Observable<ApiResponse<PaginatedDTO<Role>>> {
    return this.http.get<ApiResponse<PaginatedDTO<Role>>>(apiUrl('roles'), { params: { page, perPage } }).pipe(validateApiResponse<PaginatedDTO<Role>>());
  }

  get(id: number): Observable<ApiResponse<Role>> {
    return this.http.get<ApiResponse<Role>>(apiUrl(`roles/${id}`)).pipe(validateApiResponse<Role>());
  }

  permissions(): Observable<ApiResponse<Permission[]>> {
    return this.http.get<ApiResponse<Permission[]>>(apiUrl('permissions')).pipe(validateApiResponse<Permission[]>());
  }

  create(data: SaveRoleRequest): Observable<ApiResponse<Role>> {
    return this.http.post<ApiResponse<Role>>(apiUrl('roles'), data).pipe(validateApiResponse<Role>());
  }

  update(id: number, data: SaveRoleRequest): Observable<ApiResponse<Role>> {
    return this.http.put<ApiResponse<Role>>(apiUrl(`roles/${id}`), data).pipe(validateApiResponse<Role>());
  }

  delete(id: number): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(apiUrl(`roles/${id}`)).pipe(validateApiResponse<null>());
  }
}
