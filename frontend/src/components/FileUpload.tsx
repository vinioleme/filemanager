import React, { useState, useEffect, useRef, useCallback } from 'react';
import { uploadFile } from '../api/files';
import { UploadCloud, AlertCircle, CheckCircle, Loader, X } from 'lucide-react';

interface FileUploadProps {
  onUploadSuccess: () => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onUploadSuccess }) => {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentFile, setCurrentFile] = useState<string | null>(null);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' | null }>({ text: '', type: null });
  const [showNotification, setShowNotification] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(async (file: File) => {
    const max_size = 10 * 1024 * 1024; // 10MB
    if (file.size > max_size) {
      setMessage({ text: 'O arquivo excede o limite máximo de 10 MB.', type: 'error' });
      setShowNotification(true);
      return;
    }

    setUploading(true);
    setProgress(0);
    setCurrentFile(file.name);
    setMessage({ text: '', type: null });
    setShowNotification(true);

    try {
      await uploadFile(file, (percent) => {
        setProgress(percent);
      });
      setMessage({ text: 'Arquivo enviado com sucesso!', type: 'success' });
      // Notify other components (like Sidebar stats) that files have changed
      window.dispatchEvent(new CustomEvent('files-changed'));
      onUploadSuccess();
    } catch {
      setMessage({ text: 'Erro ao enviar o arquivo. Tente novamente.', type: 'error' });
    } finally {
      setUploading(false);
    }
  }, [onUploadSuccess]);

  useEffect(() => {
    // Listen to sidebar trigger event
    const handleTriggerSelect = () => {
      fileInputRef.current?.click();
    };

    window.addEventListener('trigger-file-select', handleTriggerSelect);

    // Listen to global drag and drop events
    let dragCounter = 0;

    const handleDragEnter = (e: DragEvent) => {
      e.preventDefault();
      dragCounter++;
      if (e.dataTransfer) {
        window.dispatchEvent(new CustomEvent('global-drag-active', { detail: true }));
      }
    };

    const handleDragLeave = (e: DragEvent) => {
      e.preventDefault();
      dragCounter--;
      if (dragCounter === 0) {
        window.dispatchEvent(new CustomEvent('global-drag-active', { detail: false }));
      }
    };

    const handleDragOver = (e: DragEvent) => {
      e.preventDefault();
    };

    const handleDrop = (e: DragEvent) => {
      e.preventDefault();
      dragCounter = 0;
      window.dispatchEvent(new CustomEvent('global-drag-active', { detail: false }));
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        handleFile(e.dataTransfer.files[0]);
      }
    };

    window.addEventListener('dragenter', handleDragEnter);
    window.addEventListener('dragleave', handleDragLeave);
    window.addEventListener('dragover', handleDragOver);
    window.addEventListener('drop', handleDrop);

    return () => {
      window.removeEventListener('trigger-file-select', handleTriggerSelect);
      window.removeEventListener('dragenter', handleDragEnter);
      window.removeEventListener('dragleave', handleDragLeave);
      window.removeEventListener('dragover', handleDragOver);
      window.removeEventListener('drop', handleDrop);
    };
  }, [handleFile]);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFile(e.target.files[0]);
    }
  };

  const closeNotification = () => {
    setShowNotification(false);
    setMessage({ text: '', type: null });
    setCurrentFile(null);
  };

  return (
    <>
      <input
        type="file"
        ref={fileInputRef}
        onChange={onFileChange}
        className="hidden"
      />

      {/* Floating Upload Notification Card (Google Drive Style) */}
      {showNotification && (
        <div className="fixed bottom-6 right-6 z-50 w-[320px] bg-bg-card border border-border-medium rounded-xl shadow-2xl p-4 animate-fade-in flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-text-muted uppercase tracking-wider">
              {uploading ? 'Enviando arquivo...' : 'Upload finalizado'}
            </span>
            <button 
              onClick={closeNotification}
              className="text-text-dim hover:text-text-main hover:bg-white/5 p-1 rounded-md transition-all cursor-pointer"
            >
              <X size={14} />
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-primary/10 p-2.5 rounded-lg border border-primary/20 flex items-center justify-center text-primary shrink-0">
              {uploading ? <Loader size={18} className="animate-spin" /> : <UploadCloud size={18} />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[0.8rem] font-medium text-text-main truncate" title={currentFile || 'Arquivo'}>
                {currentFile || 'Preparando...'}
              </p>
              {uploading && (
                <p className="text-[0.7rem] text-text-dim mt-0.5">{progress}% concluído</p>
              )}
            </div>
          </div>

          {uploading && (
            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden w-full">
              <div 
                className="h-full bg-primary rounded-full transition-all duration-200"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          )}

          {message.type && (
            <div className={`flex items-center gap-2 p-2.5 rounded-lg text-[0.75rem] ${
              message.type === 'success'
                ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                : 'bg-red-500/10 border border-red-500/20 text-red-400'
            }`}>
              {message.type === 'success' ? <CheckCircle size={14} className="shrink-0" /> : <AlertCircle size={14} className="shrink-0" />}
              <span className="truncate">{message.text}</span>
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default FileUpload;
