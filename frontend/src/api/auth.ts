import client from './client';
import type { AuthResponse, GenericResponse } from '../types';

export const login = async (email: string, password: string): Promise<AuthResponse> => {
  const response = await client.post<AuthResponse>('/auth/login', { email, password });
  return response.data;
};

export const register = async (email: string, password: string): Promise<GenericResponse> => {
  const response = await client.post<GenericResponse>('/auth/register', { email, password });
  return response.data;
};
