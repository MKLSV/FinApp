import { useLocation, useNavigate } from 'react-router-dom';
import { BarChart3, PlusCircle, Camera, CreditCard, ClipboardList } from 'lucide-react';

const tabs = [
  { path: '/', icon: BarChart3, label: 'Обзор' },
  { path: '/add', icon: PlusCircle, label: 'Добавить' },
  { path: '/scan', icon: Camera, label: 'Скан' },
  { path: '/obligations', icon: CreditCard, label: 'Платежи' },
  { path: '/history', icon: ClipboardList, label: 'История' },
];

export default function TabBar() {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <nav
      className="fixed bottom-6 left-1/2 -translate-x-1/2 flex justify-around items-center z-50 glass-nav shadow-2xl transition-all duration-300 slide-up"
      style={{
        width: 'calc(100% - 32px)',
        maxWidth: 380,
        height: 72,
        borderRadius: 36,
        padding: '0 8px',
        border: '1px solid var(--border-primary)',
      }}
    >
      {tabs.map(tab => {
        const isActive = location.pathname === tab.path;
        const Icon = tab.icon;
        return (
          <button
            key={tab.path}
            onClick={() => navigate(tab.path)}
            className="group relative flex flex-col items-center justify-center gap-1 border-none cursor-pointer py-2 px-3 transition-colors duration-300 rounded-full"
            style={{
              background: 'transparent',
              color: isActive ? 'var(--accent-blue)' : 'var(--text-muted)',
              flex: 1,
            }}
          >
            {isActive && (
              <div 
                className="absolute inset-0 rounded-full transition-opacity duration-300 opacity-10" 
                style={{ backgroundColor: 'var(--accent-blue)' }} 
              />
            )}
            <Icon 
              size={24} 
              strokeWidth={isActive ? 2.5 : 2} 
              className="transition-transform duration-300 ease-out group-active:scale-95"
              style={{ transform: isActive ? 'translateY(-2px)' : 'translateY(0)' }}
            />
            {isActive && (
              <span 
                className="absolute -bottom-1 w-1 h-1 rounded-full scale-in"
                style={{ backgroundColor: 'var(--accent-blue)' }}
              />
            )}
          </button>
        );
      })}
    </nav>
  );
}
