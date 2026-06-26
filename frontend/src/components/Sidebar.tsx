import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { listFiles } from '../api/files';
import { 
  FolderOpen, LogOut, HardDrive, Clock, Star, Share2, Trash2, User as UserIcon
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onUploadClick: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, onUploadClick }) => {
  const { user, logout } = useAuth();
  const [totalSize, setTotalSize] = useState(0);
  const [fileCount, setFileCount] = useState(0);
  const limitBytes = 100 * 1024 * 1024; // Limit: 100MB

  const fetchStats = async () => {
    try {
      const files = await listFiles();
      setFileCount(files.length);
      const total = files.reduce((acc, f) => acc + f.tamanho, 0);
      setTotalSize(total);
    } catch (err) {
      console.error('Erro ao buscar estatísticas para sidebar', err);
    }
  };

  useEffect(() => {
    fetchStats();

    // Listen to files-changed events to update sidebar stats in real time
    const handleFilesChanged = () => {
      fetchStats();
    };

    window.addEventListener('files-changed', handleFilesChanged);
    return () => {
      window.removeEventListener('files-changed', handleFilesChanged);
    };
  }, []);

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const percentUsed = Math.min((totalSize / limitBytes) * 100, 100);

  const menuItems = [
    { id: 'all', label: 'Meus Arquivos', icon: <FolderOpen size={18} /> },
    { id: 'recent', label: 'Recentes', icon: <Clock size={18} />, disabled: true },
    { id: 'favorites', label: 'Favoritos', icon: <Star size={18} />, disabled: true },
    { id: 'shared', label: 'Compartilhados', icon: <Share2 size={18} />, disabled: true },
    { id: 'trash', label: 'Lixeira', icon: <Trash2 size={18} />, disabled: true },
  ];

  return (
    <aside className="w-[260px] bg-bg-sidebar border-r border-border-subtle flex flex-col justify-between h-screen sticky top-0 text-[0.9rem] z-40 select-none">
      {/* Top Brand / Logo */}
      <div className="p-6 border-b border-border-subtle">
        <div className="flex items-center gap-3">
          <div className="bg-primary text-white p-2 rounded-lg flex items-center justify-center shadow-md shadow-primary/20">
            <FolderOpen size={20} />
          </div>
          <span className="text-lg font-bold font-title tracking-tight text-white">
            FileSpace
          </span>
        </div>
      </div>

      {/* Action and Navigation Section */}
      <div className="flex-1 px-4 py-6 overflow-y-auto flex flex-col gap-6">
        {/* Upload Button */}
        <div>
          <button 
            onClick={onUploadClick}
            className="w-full s-btn-primary py-3 rounded-lg flex items-center justify-center gap-2 text-[0.875rem] font-semibold"
          >
            Novo Upload
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="flex flex-col gap-1">
          {menuItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => !item.disabled && setActiveTab(item.id)}
                disabled={item.disabled}
                className={`flex items-center justify-between px-3 py-2.5 rounded-lg transition-all duration-150 group font-medium ${
                  item.disabled 
                    ? 'opacity-40 cursor-not-allowed text-text-dim' 
                    : isActive
                      ? 'bg-primary-light text-primary'
                      : 'text-text-muted hover:bg-white/[0.03] hover:text-text-main'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={isActive ? 'text-primary' : 'text-text-dim group-hover:text-text-muted transition-colors'}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </div>
                {item.id === 'all' && fileCount > 0 && (
                  <span className={`text-[0.75rem] px-2 py-0.5 rounded-full font-semibold ${
                    isActive ? 'bg-primary/20 text-primary' : 'bg-white/5 text-text-dim'
                  }`}>
                    {fileCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Storage and Profile Section */}
      <div className="p-4 border-t border-border-subtle flex flex-col gap-4 bg-bg-sidebar">
        {/* Storage Widget */}
        <div className="bg-white/[0.02] border border-border-subtle p-3.5 rounded-xl">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[0.75rem] text-text-dim flex items-center gap-1.5 font-medium">
              <HardDrive size={13} />
              Armazenamento
            </span>
            <span className="text-[0.75rem] text-text-muted font-semibold">
              {percentUsed.toFixed(1)}%
            </span>
          </div>
          <div className="h-1.5 bg-white/5 rounded-full overflow-hidden mb-2">
            <div 
              className={`h-full rounded-full transition-all duration-300 ${
                percentUsed > 85 ? 'bg-error' : percentUsed > 60 ? 'bg-warning' : 'bg-primary'
              }`}
              style={{ width: `${percentUsed}%` }}
            ></div>
          </div>
          <div className="text-[0.7rem] text-text-dim">
            Usado <span className="text-text-muted font-semibold">{formatBytes(totalSize)}</span> de <span className="text-text-muted font-semibold">{formatBytes(limitBytes)}</span>
          </div>
        </div>

        {/* User Card */}
        <div className="flex items-center justify-between gap-2 p-1.5 rounded-lg bg-white/[0.01] border border-border-subtle">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
              <UserIcon size={14} className="text-primary" />
            </div>
            <div className="min-w-0">
              <p className="text-[0.75rem] font-semibold text-text-main truncate" title={user?.email}>
                {user?.email?.split('@')[0]}
              </p>
              <p className="text-[0.65rem] text-text-dim truncate" title={user?.email}>
                {user?.email}
              </p>
            </div>
          </div>

          <button 
            onClick={logout} 
            className="p-2 text-text-dim hover:text-error hover:bg-error/10 rounded-lg transition-all"
            title="Sair da Conta"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
