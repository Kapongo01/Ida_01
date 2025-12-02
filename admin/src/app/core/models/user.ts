export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  status?: UserStatus;
  [key: string]: unknown; // <- adiciona isso
}

export type UserRole = 'admin' | 'user' | 'cliente';
export type UserStatus = 'ativo' | 'inativo';
