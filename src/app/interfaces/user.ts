export interface User {
  id: number;
  name: string;
  email: string;
  isActive: boolean;
  roles: RoleSummary[];
  permissions: number[];
  createdAt: string;
  updatedAt: string;
}

export interface RoleSummary {
  id: number;
  name: string;
  key: string;
}

export interface CreateUserRequest {
  name: string;
  email: string;
  password: string;
  passwordConfirmation: string;
  roleIds: number[];
}

export interface UpdateUserRequest {
  name: string;
  email: string;
  roleIds: number[];
  password?: string;
  passwordConfirmation?: string;
}
