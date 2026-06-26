import client from './client';
import type { FileItem, GenericResponse } from '../types';

export const uploadFile = async (
  file: File, 
  onProgress: (percent: number) => void
): Promise<{ message: string; file: FileItem }> => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await client.post<{ message: string; file: FileItem }>('/files/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress: (progressEvent) => {
      const total = progressEvent.total || 0;
      if (total > 0) {
        const percent = Math.round((progressEvent.loaded * 100) / total);
        onProgress(percent);
      }
    },
  });
  return response.data;
};

export const listFiles = async (): Promise<FileItem[]> => {
  const response = await client.get<FileItem[]>('/files');
  return response.data;
};

export const downloadFile = async (fileId: number, filename: string): Promise<void> => {
  const response = await client.get(`/files/${fileId}/download`, {
    responseType: 'blob',
  });
  
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  
  link.parentNode?.removeChild(link);
  window.URL.revokeObjectURL(url);
};

export const deleteFile = async (fileId: number): Promise<GenericResponse> => {
  const response = await client.delete<GenericResponse>(`/files/${fileId}`);
  return response.data;
};
