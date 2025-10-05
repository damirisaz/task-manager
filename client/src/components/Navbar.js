import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) {
    return (
      <nav className="bg-white/80 backdrop-blur border-b" style={{ position: 'sticky', top: 0, zIndex: 30 }}>
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="text-xl font-bold text-blue-600 brand">
              Менеджер задач
            </Link>
            <div className="flex gap-3">
              <Link to="/login" className="btn btn-secondary px-3 py-2">
                Войти
              </Link>
              <Link to="/register" className="btn btn-primary px-3 py-2">
                Регистрация
              </Link>
            </div>
          </div>
        </div>
      </nav>
    );
  }

  return (
    <nav className="bg-white/80 backdrop-blur border-b" style={{ position: 'sticky', top: 0, zIndex: 30 }}>
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link to="/dashboard" className="text-xl font-bold text-blue-600 brand">
            Менеджер задач
          </Link>

          <div className="flex items-center gap-6">
            <div className="flex gap-4">
              <Link to="/dashboard" className={`nav-link ${location.pathname.startsWith('/dashboard') ? 'active' : 'text-gray-600'}`}>
                Дашборд
              </Link>
              <Link to="/tasks" className={`nav-link ${location.pathname.startsWith('/tasks') ? 'active' : 'text-gray-600'}`}>
                Задачи
              </Link>
              <Link to="/analytics" className={`nav-link ${location.pathname.startsWith('/analytics') ? 'active' : 'text-gray-600'}`}>
                Аналитика
              </Link>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600 flex items-center gap-2">
                <span style={{ width: 28, height: 28, borderRadius: '50%', background: '#e2e8f0', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
                  {user.name?.[0]?.toUpperCase() || 'U'}
                </span>
                {user.name}
              </span>
              <button onClick={handleLogout} className="btn btn-secondary px-3 py-2">
                Выйти
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
