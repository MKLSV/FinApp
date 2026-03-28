import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import useStore from '../store/useStore';

export default function RegisterPage() {
  const navigate = useNavigate();
  const register = useStore((s) => s.register);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const validatePassword = (pw) => {
    if (pw.length < 8) return 'Пароль должен содержать минимум 8 символов';
    if (!/[a-zA-Zа-яА-Я]/.test(pw)) return 'Пароль должен содержать хотя бы одну букву';
    if (!/\d/.test(pw)) return 'Пароль должен содержать хотя бы одну цифру';
    return null;
  };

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

    const passwordError = validatePassword(password);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    if (password !== confirmPassword) {
      setError('Пароли не совпадают');
      return;
    }

    setLoading(true);
    const result = register(email.trim(), password, name.trim());
    setLoading(false);

    if (result.success) {
      navigate('/');
    } else {
      setError(result.error || 'Ошибка регистрации');
    }
  };

  const inputStyle = {
    backgroundColor: 'var(--bg-tertiary)',
    color: 'var(--text-primary)',
    border: '1px solid var(--border-primary)',
    fontFamily: 'Inter, sans-serif',
  };

  const handleFocus = (e) => {
    e.target.style.borderColor = 'var(--border-focus)';
  };

  const handleBlur = (e) => {
    e.target.style.borderColor = 'var(--border-primary)';
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8 slide-up">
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
            Регистрация
          </h2>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            {/* Error */}
            {error && (
              <div className="rounded-xl px-4 py-3 text-sm font-medium scale-in" style={{ backgroundColor: 'var(--accent-red-bg)', color: 'var(--accent-red)' }}>
                {error}
              </div>
            )}

            {/* Name */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold tracking-wide uppercase" style={{ color: 'var(--text-muted)', fontSize: '11px' }}>
                Имя <span className="lowercase font-normal ml-1" style={{ color: 'var(--text-secondary)' }}>(необязательно)</span>
              </label>
              <input
                type="text"
                className="input-field"
                placeholder="Ваше имя"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
              />
            </div>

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
                  placeholder="Минимум 8 символов"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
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

            {/* Confirm Password */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold tracking-wide uppercase" style={{ color: 'var(--text-muted)', fontSize: '11px' }}>
                Подтверждение пароля
              </label>
              <div className="relative">
                <input
                  type={showConfirm ? 'text' : 'password'}
                  className="input-field"
                  placeholder="Повторите пароль"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                  style={{ color: 'var(--text-muted)' }}
                  onClick={() => setShowConfirm(!showConfirm)}
                  tabIndex={-1}
                  aria-label={showConfirm ? 'Скрыть пароль' : 'Показать пароль'}
                >
                  {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary mt-2"
            >
              {loading ? 'Регистрация...' : 'Создать аккаунт'}
            </button>
          </form>

          {/* Login link */}
          <p className="text-center text-sm font-medium mt-8" style={{ color: 'var(--text-muted)' }}>
            Уже есть аккаунт?{' '}
            <Link to="/login" className="font-bold ml-1 hover:underline transition-all" style={{ color: 'var(--accent-primary)' }}>
              Войти
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
