import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { FolderOpen, LogOut, UploadCloud, User as UserIcon } from 'lucide-react';

interface HeaderProps {
  onUploadClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ onUploadClick }) => {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 w-full bg-bg-sidebar/80 backdrop-blur-md border-b border-border-subtle select-none">
      <div className="max-w-[1400px] mx-auto px-6 h-14 flex items-center justify-between gap-4">
        {/* Logo */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="bg-primary text-white p-1.5 rounded-lg flex items-center justify-center shadow-md shadow-primary/20">
            <FolderOpen size={18} />
          </div>
          <span className="text-base font-bold font-title tracking-tight text-white">
            FileSpace
          </span>
        </div>

        {/* Right side actions */}
        <div className="flex items-center gap-3">
          {/* Upload Button */}
          <button
            onClick={onUploadClick}
            className="s-btn-primary py-2 px-4 text-xs flex items-center gap-2"
          >
            <UploadCloud size={14} />
            Novo Upload
          </button>

          {/* User Info + Logout */}
          <div className="flex items-center gap-2 pl-3 border-l border-border-subtle">
            <div className="w-7 h-7 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
              <UserIcon size={13} className="text-primary" />
            </div>
            <div className="hidden sm:block min-w-0">
              <p className="text-[0.75rem] font-semibold text-text-main leading-none truncate max-w-[160px]" title={user?.email}>
                {user?.email?.split('@')[0]}
              </p>
              <p className="text-[0.65rem] text-text-dim leading-none mt-0.5 truncate max-w-[160px]" title={user?.email}>
                {user?.email}
              </p>
            </div>
            <button
              onClick={logout}
              className="ml-1 p-1.5 text-text-dim hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all cursor-pointer"
              title="Sair da Conta"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
