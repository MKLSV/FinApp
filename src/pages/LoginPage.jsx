import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import useStore from '../store/useStore';

export default function LoginPage() {
  const navigate = useNavigate();
  const login = useStore((s) => s.login);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Введите email');
      return;
    }

    if (!password) {
      setError('Введите пароль');
      return;
    }

    setLoading(true);
    const result = login(email.trim(), password);
    setLoading(false);

    if (result.success) {
      navigate('/');
    } else {
      setError(result.error || 'Ошибка входа');
    }
  };

  const handleForgotPassword = () => {
    alert('Функция восстановления пароля будет доступна в следующем обновлении.');
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 slide-up">
      <div className="w-full" style={{ maxWidth: 400 }}>
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl mb-4" style={{ background: 'var(--accent-gradient)', boxShadow: '0 8px 32px var(--accent-glow)' }}>
            <span className="text-2xl font-bold text-white">M</span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight mb-2">
            MoneyLens
          </h1>
          <p className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
            Управление финансами нового поколения
          </p>
        </div>

        {/* Card */}
        <div className="neo-card">
          <h2 className="text-2xl font-bold mb-8 text-center">
            Вход в аккаунт
          </h2>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            {/* Error */}
            {error && (
              <div className="rounded-xl px-4 py-3 text-sm font-medium scale-in" style={{ backgroundColor: 'var(--accent-red-bg)', color: 'var(--accent-red)' }}>
                {error}
              </div>
            )}

            {/* Email */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold tracking-wide uppercase" style={{ color: 'var(--text-muted)', fontSize: '11px' }}>
                Email
              </label>
              <input
                type="email"
                className="input-field"
                placeholder="example@mail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>

            {/* Password */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold tracking-wide uppercase" style={{ color: 'var(--text-muted)', fontSize: '11px' }}>
                Пароль
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="input-field"
                  placeholder="Введите пароль"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                  style={{ color: 'var(--text-muted)' }}
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex={-1}
                  aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Remember me + Forgot */}
            <div className="flex items-center justify-between mt-2 mb-2">
              <label className="flex items-center gap-3 cursor-pointer select-none group">
                <div className="relative flex items-center justify-center w-5 h-5 rounded border transition-colors group-hover:border-[var(--accent-primary)]" style={{ borderColor: rememberMe ? 'var(--accent-primary)' : 'var(--border-primary)', background: rememberMe ? 'var(--accent-primary)' : 'transparent' }}>
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="absolute opacity-0 w-full h-full cursor-pointer"
                  />
                  {rememberMe && <svg width="10" height="8" viewBox="0 0 10 8" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 4L4 7L9 1" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                </div>
                <span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
                  Запомнить меня
                </span>
              </label>
              <button
                type="button"
                onClick={handleForgotPassword}
                className="text-sm font-semibold hover:underline"
                style={{ color: 'var(--accent-primary)' }}
              >
                Забыли пароль?
              </button>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary mt-2"
            >
              {loading ? 'Вход...' : 'Войти'}
            </button>
          </form>

          {/* Register link */}
          <p className="text-center text-sm font-medium mt-8" style={{ color: 'var(--text-muted)' }}>
            Нет аккаунта?{' '}
            <Link to="/register" className="font-bold ml-1 hover:underline transition-all" style={{ color: 'var(--accent-primary)' }}>
              Зарегистрироваться
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
