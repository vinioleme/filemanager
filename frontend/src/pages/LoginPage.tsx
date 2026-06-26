import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { FolderOpen, Mail, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react';

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Por favor, preencha todos os campos.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await loginUser(email, password);
      navigate('/', { replace: true });
    } catch (err: any) {
      const errMsg = err.response?.data?.error || 'E-mail ou senha incorretos.';
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-6 bg-bg-deep">
      <div className="s-panel animate-fade-in w-full max-w-[400px] px-8 py-10 text-center bg-bg-sidebar/80">
        <div className="inline-flex items-center justify-center gap-2.5 mb-6">
          <div className="bg-primary p-2.5 rounded-xl flex items-center justify-center shadow-lg shadow-primary/10">
            <FolderOpen size={24} color="white" />
          </div>
          <h2 className="text-2xl font-bold font-title tracking-tight text-white">
            FileSpace
          </h2>
        </div>

        <h3 className="text-[1.2rem] font-semibold text-text-main mb-2">
          Bem-vindo de volta
        </h3>
        <p className="text-[0.85rem] text-text-muted mb-8">
          Entre com as suas credenciais para gerenciar seus arquivos.
        </p>

        {error && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-300 text-[0.85rem] text-left mb-6">
            <AlertCircle size={16} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="text-left flex flex-col gap-5">
          <div>
            <label className="block text-[0.85rem] font-medium text-text-muted mb-2">
              E-mail
            </label>
            <div className="relative">
              <Mail size={16} className="text-text-dim absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                className="s-input pl-10"
                placeholder="nome@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-[0.85rem] font-medium text-text-muted mb-2">
              Senha
            </label>
            <div className="relative">
              <Lock size={16} className="text-text-dim absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                className="s-input pl-10 pr-10"
                placeholder="Sua senha"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent border-none cursor-pointer p-1 flex items-center"
              >
                {showPassword ? <EyeOff size={16} className="text-text-dim" /> : <Eye size={16} className="text-text-dim" />}
              </button>
            </div>
          </div>

          <button type="submit" className="s-btn-primary w-full mt-3" disabled={loading}>
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <p className="mt-6 text-[0.85rem] text-text-muted">
          Não tem uma conta? <Link to="/register" className="text-primary hover:underline no-underline font-semibold">Cadastre-se</Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
