import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await login(formData.email, formData.password);
      toast.success('Успешный вход!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Ошибка входа');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card card">
        <div className="mb-6">
          <h2 className="auth-title">Вход в систему</h2>
          <p className="auth-subtitle mt-2">
            Или{' '}
            <Link to="/register" className="font-medium text-blue-600 hover:text-blue-500">
              создайте новый аккаунт
            </Link>
          </p>
        </div>

        <form className="mt-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div className="form-group">
              <label htmlFor="email" className="form-label">Email</label>
              <input id="email" name="email" type="email" required className="form-input" value={formData.email} onChange={handleChange} placeholder="Введите ваш email" />
            </div>
            <div className="form-group">
              <label htmlFor="password" className="form-label">Пароль</label>
              <input id="password" name="password" type="password" required className="form-input" value={formData.password} onChange={handleChange} placeholder="Введите пароль" />
            </div>
          </div>

          <button type="submit" disabled={loading} className="w-full btn btn-primary mt-6">
            {loading ? <div className="loading"></div> : 'Войти'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
