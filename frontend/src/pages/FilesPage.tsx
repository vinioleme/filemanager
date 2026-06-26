import React, { useEffect, useState } from 'react';
import { listFiles } from '../api/files';
import type { FileItem } from '../types';
import FileUpload from '../components/FileUpload';
import FileList from '../components/FileList';
import { RefreshCw, UploadCloud, Folder, ChevronRight } from 'lucide-react';

const FilesPage: React.FC = () => {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [isGlobalDragging, setIsGlobalDragging] = useState(false);

  const fetchFiles = async () => {
    setLoading(true);
    try {
      const data = await listFiles();
      setFiles(data);
    } catch {
      setError('Erro ao carregar arquivos da nuvem.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();

    const handleFilesChanged = () => fetchFiles();

    const handleGlobalDrag = (e: Event) => {
      const active = (e as CustomEvent).detail;
      setIsGlobalDragging(active);
    };

    window.addEventListener('files-changed', handleFilesChanged);
    window.addEventListener('global-drag-active', handleGlobalDrag);

    return () => {
      window.removeEventListener('files-changed', handleFilesChanged);
      window.removeEventListener('global-drag-active', handleGlobalDrag);
    };
  }, []);

  const totalFiles = files.length;
  const totalBytes = files.reduce((acc, f) => acc + f.tamanho, 0);

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div className="px-6 md:px-8 py-6 max-w-[1400px] mx-auto flex flex-col gap-6 relative min-h-full">
      {/* Headless FileUpload (drag-and-drop + sidebar trigger) */}
      <FileUpload onUploadSuccess={fetchFiles} />

      {/* Global Drag and Drop Overlay */}
      <div className={`drag-overlay ${isGlobalDragging ? 'active' : ''}`}>
        <UploadCloud size={64} className="text-primary animate-bounce mb-4" />
        <h2 className="text-xl font-bold font-title text-white mb-2">Solte para fazer upload</h2>
        <p className="text-xs text-text-dim">Seu arquivo será enviado instantaneamente</p>
      </div>

      {/* Page Header */}
      <div className="flex items-center justify-between border-b border-border-subtle pb-4">
        <div className="flex items-center gap-2 text-xs text-text-dim font-medium select-none">
          <span className="flex items-center gap-1">
            <Folder size={13} />
            FileSpace
          </span>
          <ChevronRight size={12} />
          <span className="text-text-muted font-semibold">Meus Arquivos</span>
        </div>

        <div className="text-[0.7rem] text-text-dim font-semibold flex gap-4 select-none">
          <span>{totalFiles} {totalFiles === 1 ? 'arquivo' : 'arquivos'}</span>
          {totalFiles > 0 && (
            <>
              <span>•</span>
              <span>{formatBytes(totalBytes)} utilizado</span>
            </>
          )}
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1">
        {loading ? (
          <div className="flex flex-col justify-center items-center py-[100px] gap-3">
            <RefreshCw size={28} className="animate-spin text-primary" />
            <span className="text-text-dim text-xs font-medium">Carregando seus arquivos...</span>
          </div>
        ) : error ? (
          <div className="s-panel p-6 text-center border-red-500/20 bg-red-500/5">
            <p className="text-xs text-error font-medium">{error}</p>
            <button className="s-btn-secondary mt-3 text-xs py-1.5 px-3" onClick={fetchFiles}>
              Recarregar
            </button>
          </div>
        ) : (
          <FileList
            files={files}
            onRefresh={fetchFiles}
            viewMode={viewMode}
            setViewMode={setViewMode}
          />
        )}
      </div>
    </div>
  );
};

export default FilesPage;
