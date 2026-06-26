import React, { useState } from 'react';
import type { FileItem } from '../types';
import { downloadFile, deleteFile } from '../api/files';
import {
  FileText, Image, Music, Video, Archive, File,
  Download, Trash2, Search, Calendar, HardDrive, AlertCircle, Copy, Check,
  ChevronUp, ChevronDown, List, Grid,
} from 'lucide-react';

interface FileListProps {
  files: FileItem[];
  onRefresh: () => void;
  viewMode: 'list' | 'grid';
  setViewMode: React.Dispatch<React.SetStateAction<'list' | 'grid'>>;
}

type SortField = 'nome' | 'tamanho' | 'criado_em';
type SortOrder = 'asc' | 'desc';

const FileList: React.FC<FileListProps> = ({ files, onRefresh, viewMode, setViewMode }) => {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | 'docs' | 'images' | 'media' | 'archives'>('all');
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [sortField, setSortField] = useState<SortField>('criado_em');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const formatDate = (dateStr: string): string => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateStr;
    }
  };

  const getFileIcon = (mime: string) => {
    const m = mime.toLowerCase();
    if (m.includes('image')) return <Image size={16} className="text-sky-400" />;
    if (m.includes('audio')) return <Music size={16} className="text-pink-400" />;
    if (m.includes('video')) return <Video size={16} className="text-indigo-400" />;
    if (m.includes('zip') || m.includes('tar') || m.includes('compressed'))
      return <Archive size={16} className="text-amber-400" />;
    if (
      m.includes('pdf') || m.includes('text') || m.includes('word') ||
      m.includes('excel') || m.includes('powerpoint') || m.includes('officedocument')
    ) {
      return <FileText size={16} className="text-blue-400" />;
    }
    return <File size={16} className="text-text-dim" />;
  };

  const getCategory = (mime: string): 'docs' | 'images' | 'media' | 'archives' | 'other' => {
    const m = mime.toLowerCase();
    if (m.includes('image')) return 'images';
    if (m.includes('audio') || m.includes('video')) return 'media';
    if (m.includes('zip') || m.includes('tar') || m.includes('compressed')) return 'archives';
    if (
      m.includes('pdf') || m.includes('text') || m.includes('word') ||
      m.includes('excel') || m.includes('powerpoint') || m.includes('officedocument')
    ) {
      return 'docs';
    }
    return 'other';
  };

  const handleDownload = async (e: React.MouseEvent, file: FileItem) => {
    e.stopPropagation();
    try {
      await downloadFile(file.id, file.nome);
    } catch {
      alert('Erro ao baixar arquivo');
    }
  };

  const handleDelete = async (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    if (window.confirm('Deseja excluir este arquivo?')) {
      setDeletingId(id);
      try {
        await deleteFile(id);
        window.dispatchEvent(new CustomEvent('files-changed'));
        onRefresh();
      } catch {
        alert('Erro ao excluir arquivo');
      } finally {
        setDeletingId(null);
      }
    }
  };

  const handleCopyLink = (e: React.MouseEvent, file: FileItem) => {
    e.stopPropagation();
    const link = `${window.location.origin}/files/${file.id}`;
    navigator.clipboard.writeText(link);
    setCopiedId(file.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const renderSortIndicator = (field: SortField) => {
    if (sortField !== field) return null;
    return sortOrder === 'asc'
      ? <ChevronUp size={14} className="inline ml-1" />
      : <ChevronDown size={14} className="inline ml-1" />;
  };

  const filteredAndSortedFiles = files
    .filter(f => {
      const matchesSearch = f.nome.toLowerCase().includes(search.toLowerCase());
      const cat = getCategory(f.mime);
      const matchesCategory =
        activeCategory === 'all' ||
        (activeCategory === 'docs' && cat === 'docs') ||
        (activeCategory === 'images' && cat === 'images') ||
        (activeCategory === 'media' && cat === 'media') ||
        (activeCategory === 'archives' && cat === 'archives');
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      let comparison = 0;
      if (sortField === 'nome') {
        comparison = a.nome.localeCompare(b.nome);
      } else if (sortField === 'tamanho') {
        comparison = a.tamanho - b.tamanho;
      } else if (sortField === 'criado_em') {
        comparison = new Date(a.criado_em).getTime() - new Date(b.criado_em).getTime();
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      {/* Filters + Search Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Category Tabs */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 max-w-full">
          {[
            { id: 'all', label: 'Todos' },
            { id: 'docs', label: 'Documentos' },
            { id: 'images', label: 'Imagens' },
            { id: 'media', label: 'Mídia' },
            { id: 'archives', label: 'Compactados' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveCategory(tab.id as any)}
              className={`py-1.5 px-3.5 text-xs rounded-lg font-medium whitespace-nowrap transition-all duration-150 cursor-pointer ${
                activeCategory === tab.id
                  ? 'bg-primary/10 text-primary border border-primary/20'
                  : 'bg-white/[0.02] text-text-dim border border-border-subtle hover:bg-white/[0.04] hover:text-text-muted'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        {/* Search + View Toggle */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-[240px] sm:flex-initial">
            <Search size={14} className="text-text-dim absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              className="s-input pl-9 pr-3 py-1.5 text-xs"
              placeholder="Buscar arquivos..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex border border-border-subtle rounded-lg p-0.5 bg-white/[0.02] shrink-0">
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-primary/10 text-primary'
                  : 'text-text-dim hover:text-text-muted hover:bg-white/[0.03]'
              }`}
              title="Visualização em Lista"
            >
              <List size={14} />
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-primary/10 text-primary'
                  : 'text-text-dim hover:text-text-muted hover:bg-white/[0.03]'
              }`}
              title="Visualização em Grade"
            >
              <Grid size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Files Content */}
      {filteredAndSortedFiles.length === 0 ? (
        <div className="s-panel p-12 text-center text-text-dim border-dashed border-2">
          <AlertCircle size={36} className="mb-3 text-text-dim opacity-40 mx-auto" />
          <h4 className="text-sm font-semibold text-text-muted mb-1">Nenhum arquivo encontrado</h4>
          <p className="text-xs">Faça upload de novos arquivos ou altere seus filtros.</p>
        </div>
      ) : viewMode === 'grid' ? (
        /* GRID VIEW */
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 animate-fade-in">
          {filteredAndSortedFiles.map(file => (
            <div
              key={file.id}
              className="s-panel p-4 flex flex-col gap-4 relative group hover:border-primary/30 transition-all duration-200 text-xs text-text-muted"
            >
              {/* Card Top: Icon & Actions */}
              <div className="flex items-start justify-between">
                <div className="bg-white/[0.03] border border-border-subtle p-2.5 rounded-xl shrink-0 flex items-center justify-center">
                  {getFileIcon(file.mime)}
                </div>
                <div className="flex items-center gap-1.5 opacity-60 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={(e) => handleCopyLink(e, file)}
                    className="s-btn-secondary !p-1.5 !rounded-md !h-7 !w-7"
                    title="Copiar Link"
                  >
                    {copiedId === file.id
                      ? <Check size={12} className="text-success" />
                      : <Copy size={12} />}
                  </button>
                  <button
                    onClick={(e) => handleDownload(e, file)}
                    className="s-btn-secondary !p-1.5 !rounded-md !h-7 !w-7"
                    title="Baixar"
                  >
                    <Download size={12} />
                  </button>
                  <button
                    onClick={(e) => handleDelete(e, file.id)}
                    disabled={deletingId === file.id}
                    className="s-btn-danger !p-1.5 !rounded-md !h-7 !w-7"
                    title="Excluir"
                  >
                    {deletingId === file.id ? (
                      <div className="w-3 h-3 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                    ) : (
                      <Trash2 size={12} />
                    )}
                  </button>
                </div>
              </div>

              {/* Card Middle: File Name */}
              <div className="flex flex-col gap-1 min-w-0">
                <h4
                  className="font-semibold text-text-main text-sm truncate"
                  title={file.nome}
                >
                  {file.nome}
                </h4>
                <span className="text-[10px] text-text-dim uppercase tracking-wider font-semibold">
                  {file.mime.split('/')[1] || 'Arquivo'}
                </span>
              </div>

              {/* Card Bottom: Size and Date */}
              <div className="flex items-center justify-between border-t border-border-subtle/50 pt-3 text-text-dim text-[11px]">
                <span className="flex items-center gap-1">
                  <HardDrive size={12} />
                  {formatBytes(file.tamanho)}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar size={12} />
                  {formatDate(file.criado_em)}
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* LIST VIEW */
        <div className="s-panel overflow-hidden">
          <div className="table-container">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-border-subtle text-text-dim text-[0.7rem] uppercase tracking-wider font-semibold select-none">
                  <th
                    className="p-3 px-4 cursor-pointer hover:text-text-muted transition-colors w-[50%]"
                    onClick={() => handleSort('nome')}
                  >
                    Nome {renderSortIndicator('nome')}
                  </th>
                  <th
                    className="p-3 px-4 cursor-pointer hover:text-text-muted transition-colors w-[20%]"
                    onClick={() => handleSort('tamanho')}
                  >
                    Tamanho {renderSortIndicator('tamanho')}
                  </th>
                  <th
                    className="p-3 px-4 cursor-pointer hover:text-text-muted transition-colors w-[20%]"
                    onClick={() => handleSort('criado_em')}
                  >
                    Upload em {renderSortIndicator('criado_em')}
                  </th>
                  <th className="p-3 px-4 text-right w-[10%]">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredAndSortedFiles.map(file => (
                  <tr
                    key={file.id}
                    className="border-b border-border-subtle/50 last:border-b-0 hover:bg-white/[0.015] transition-colors duration-150 group text-xs text-text-muted"
                  >
                    <td className="p-3.5 px-4 font-medium text-text-main flex items-center gap-3">
                      <div className="bg-white/[0.03] border border-border-subtle p-2 rounded-lg shrink-0 flex items-center justify-center">
                        {getFileIcon(file.mime)}
                      </div>
                      <span className="truncate max-w-[250px] md:max-w-[400px]" title={file.nome}>
                        {file.nome}
                      </span>
                    </td>

                    <td className="p-3.5 px-4">
                      <span className="flex items-center gap-1.5 text-text-dim font-medium">
                        <HardDrive size={13} />
                        {formatBytes(file.tamanho)}
                      </span>
                    </td>

                    <td className="p-3.5 px-4">
                      <span className="flex items-center gap-1.5 text-text-dim font-medium">
                        <Calendar size={13} />
                        {formatDate(file.criado_em)}
                      </span>
                    </td>

                    <td className="p-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5 opacity-60 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={(e) => handleCopyLink(e, file)}
                          className="s-btn-secondary !p-1.5 !rounded-md !h-7 !w-7"
                          title="Copiar Link"
                        >
                          {copiedId === file.id
                            ? <Check size={12} className="text-success" />
                            : <Copy size={12} />}
                        </button>
                        <button
                          onClick={(e) => handleDownload(e, file)}
                          className="s-btn-secondary !p-1.5 !rounded-md !h-7 !w-7"
                          title="Baixar"
                        >
                          <Download size={12} />
                        </button>
                        <button
                          onClick={(e) => handleDelete(e, file.id)}
                          disabled={deletingId === file.id}
                          className="s-btn-danger !p-1.5 !rounded-md !h-7 !w-7"
                          title="Excluir"
                        >
                          {deletingId === file.id ? (
                            <div className="w-3 h-3 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                          ) : (
                            <Trash2 size={12} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default FileList;
