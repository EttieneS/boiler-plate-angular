export interface Permission {
  id: number;
  key: string;
  name: string;
  description: string | null;
}

export interface Role {
  id: number;
  key: string;
  name: string;
  description: string | null;
  permissions: Permission[];
  createdAt: string;
  updatedAt: string;
}

export interface SaveRoleRequest {
  key: string;
  name: string;
  description: string | null;
  permissionIds: number[];
}
