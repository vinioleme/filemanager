export interface User {
  id: number;
  email: string;
}

export interface FileItem {
  id: number;
  user_id: number;
  nome: string;
  chave: string;
  mime: string;
  tamanho: number;
  criado_em: string;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

export interface GenericResponse {
  message?: string;
  error?: string;
}
