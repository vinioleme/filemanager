import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { FolderOpen, Mail, Lock, Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react';

const RegisterPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const { registerUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !confirmPassword) {
      setError('Por favor, preencha todos os campos.');
      return;
    }
    if (password !== confirmPassword) {
      setError('As senhas não coincidem.');
      return;
    }
    if (password.length < 6) {
      setError('A senha deve conter no mínimo 6 caracteres.');
      return;
    }
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await registerUser(email, password);
      setSuccess('Cadastro realizado com sucesso! Redirecionando...');
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err: any) {
      const errMsg = err.response?.data?.error || 'Erro ao realizar o cadastro. Tente novamente.';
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
          Crie sua conta
        </h3>
        <p className="text-[0.85rem] text-text-muted mb-8">
          Registre-se gratuitamente para começar a organizar seus arquivos.
        </p>

        {error && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-300 text-[0.85rem] text-left mb-6">
            <AlertCircle size={16} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-[0.85rem] text-left mb-6">
            <CheckCircle size={16} className="shrink-0" />
            <span>{success}</span>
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
                placeholder="Mínimo 6 caracteres"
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

          <div>
            <label className="block text-[0.85rem] font-medium text-text-muted mb-2">
              Confirmar Senha
            </label>
            <div className="relative">
              <Lock size={16} className="text-text-dim absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                className="s-input pl-10 pr-10"
                placeholder="Confirme sua senha"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button type="submit" className="s-btn-primary w-full mt-3" disabled={loading}>
            {loading ? 'Cadastrando...' : 'Cadastrar'}
          </button>
        </form>

        <p className="mt-6 text-[0.85rem] text-text-muted">
          Já tem uma conta? <Link to="/login" className="text-primary hover:underline no-underline font-semibold">Entrar</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
