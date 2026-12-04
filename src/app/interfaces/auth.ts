import { User } from './user';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginData {
  user: User;
}
