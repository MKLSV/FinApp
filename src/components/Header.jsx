import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Settings, Moon, Sun, LogOut, User } from 'lucide-react';
import useStore from '../store/useStore';

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, theme, toggleTheme, logout } = useStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
    setMenuOpen(false);
  };

  return (
    <header
      className="flex items-center justify-between px-5 py-4 sticky top-0 z-40 glass-nav transition-all duration-300"
      style={{ borderBottom: 'none' }}
    >
      <div className="flex items-center gap-2">
        <span className="text-xl font-bold" style={{ color: 'var(--accent-blue)' }}>
          MoneyLens
        </span>
      </div>

      <div className="relative">
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="p-2 rounded-xl border-none cursor-pointer transition-colors"
          style={{ background: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}
        >
          <Settings size={20} />
        </button>

        {menuOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
            <div
              className="absolute right-0 top-12 w-56 rounded-2xl p-2 z-50 fade-in"
              style={{
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border-primary)',
                boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
              }}
            >
              <div className="px-3 py-2 mb-1" style={{ borderBottom: '1px solid var(--border-primary)' }}>
                <div className="flex items-center gap-2 mb-1">
                  <User size={14} style={{ color: 'var(--text-muted)' }} />
                  <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                    {user?.name || user?.email}
                  </span>
                </div>
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{user?.email}</span>
              </div>

              <button
                onClick={() => { toggleTheme(); setMenuOpen(false); }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border-none cursor-pointer text-left transition-colors"
                style={{ background: 'transparent', color: 'var(--text-primary)' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-tertiary)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
                <span className="text-sm">{theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}</span>
              </button>

              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border-none cursor-pointer text-left transition-colors"
                style={{ background: 'transparent', color: 'var(--accent-red)' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-tertiary)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <LogOut size={18} />
                <span className="text-sm">Выйти</span>
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
