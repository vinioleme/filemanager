import React, { useState } from 'react';
import type { FileItem } from '../types';
import { downloadFile } from '../api/files';
import { 
  X, HardDrive, Calendar, Shield, Download, Trash2, Copy, Check, FileText, Image, Music, Video, Archive, File
} from 'lucide-react';

interface FileDetailsDrawerProps {
  file: FileItem | null;
  onClose: () => void;
  onDelete: (id: number) => void;
}

const FileDetailsDrawer: React.FC<FileDetailsDrawerProps> = ({ file, onClose, onDelete }) => {
  const [copied, setCopied] = useState(false);
  const [deleting, setDeleting] = useState(false);

  if (!file) return null;

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateStr: string): string => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateStr;
    }
  };

  const getFileIcon = (mime: string) => {
    const m = mime.toLowerCase();
    const size = 48;
    if (m.includes('image')) return <Image size={size} className="text-sky-400" />;
    if (m.includes('audio')) return <Music size={size} className="text-pink-400" />;
    if (m.includes('video')) return <Video size={size} className="text-indigo-400" />;
    if (m.includes('zip') || m.includes('tar') || m.includes('compressed')) return <Archive size={size} className="text-amber-400" />;
    if (m.includes('pdf') || m.includes('text') || m.includes('word') || m.includes('excel') || m.includes('powerpoint') || m.includes('officedocument')) {
      return <FileText size={size} className="text-blue-400" />;
    }
    return <File size={size} className="text-text-dim" />;
  };

  const handleCopyLink = () => {
    const link = `${window.location.origin}/files/${file.id}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = async () => {
    try {
      await downloadFile(file.id, file.nome);
    } catch {
      alert('Erro ao baixar o arquivo.');
    }
  };

  const handleDelete = async () => {
    if (window.confirm(`Tem certeza que deseja excluir o arquivo "${file.nome}"?`)) {
      setDeleting(true);
      try {
        await onDelete(file.id);
        onClose();
      } catch {
        alert('Erro ao excluir o arquivo.');
      } finally {
        setDeleting(false);
      }
    }
  };

  return (
    <>
      {/* Backdrop overlay */}
      <div 
        className="fixed inset-0 bg-black/40 backdrop-blur-xs z-40 transition-opacity" 
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="fixed top-0 right-0 h-full w-full max-w-[380px] bg-bg-sidebar border-l border-border-subtle shadow-2xl z-50 p-6 flex flex-col justify-between animate-slide-in-right">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border-subtle pb-4">
          <h3 className="font-title text-base font-bold text-white">
            Detalhes do Arquivo
          </h3>
          <button 
            onClick={onClose}
            className="text-text-dim hover:text-text-main hover:bg-white/5 p-1.5 rounded-lg transition-all cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content Details */}
        <div className="flex-1 overflow-y-auto py-6 flex flex-col items-center">
          {/* File Icon & Preview Block */}
          <div className="w-full aspect-video rounded-xl bg-white/[0.02] border border-border-subtle flex items-center justify-center mb-6">
            {getFileIcon(file.mime)}
          </div>

          {/* Filename */}
          <div className="w-full text-center mb-6">
            <h4 className="text-base font-semibold text-white break-all leading-snug px-2" title={file.nome}>
              {file.nome}
            </h4>
            <span className="text-[0.7rem] text-text-dim uppercase tracking-wider block mt-1">
              {file.mime}
            </span>
          </div>

          {/* Details list */}
          <div className="w-full flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-border-subtle/50 pb-2.5">
              <span className="text-xs text-text-dim flex items-center gap-2">
                <HardDrive size={14} />
                Tamanho
              </span>
              <span className="text-xs font-semibold text-text-muted">
                {formatBytes(file.tamanho)}
              </span>
            </div>

            <div className="flex items-center justify-between border-b border-border-subtle/50 pb-2.5">
              <span className="text-xs text-text-dim flex items-center gap-2">
                <Calendar size={14} />
                Criado em
              </span>
              <span className="text-xs font-semibold text-text-muted">
                {formatDate(file.criado_em)}
              </span>
            </div>

            <div className="flex items-center justify-between border-b border-border-subtle/50 pb-2.5">
              <span className="text-xs text-text-dim flex items-center gap-2">
                <Shield size={14} />
                Acesso
              </span>
              <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                Privado (JWT)
              </span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="border-t border-border-subtle pt-4 flex flex-col gap-2.5">
          <button 
            onClick={handleCopyLink}
            className="w-full s-btn-secondary py-2.5 flex items-center justify-center gap-2 text-xs"
          >
            {copied ? (
              <>
                <Check size={14} className="text-success" />
                <span>Link Copiado!</span>
              </>
            ) : (
              <>
                <Copy size={14} />
                <span>Copiar Link do Arquivo</span>
              </>
            )}
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button 
              onClick={handleDownload}
              className="s-btn-primary py-2.5 flex items-center justify-center gap-2 text-xs"
            >
              <Download size={14} />
              <span>Baixar</span>
            </button>

            <button 
              onClick={handleDelete}
              disabled={deleting}
              className="s-btn-danger py-2.5 flex items-center justify-center gap-2 text-xs"
            >
              <Trash2 size={14} />
              <span>{deleting ? 'Excluindo...' : 'Excluir'}</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default FileDetailsDrawer;
