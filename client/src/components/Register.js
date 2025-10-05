import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      toast.error('Пароли не совпадают');
      return;
    }

    setLoading(true);

    try {
      await register(formData.name, formData.email, formData.password);
      toast.success('Регистрация успешна!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Ошибка регистрации');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card card">
        <div className="mb-6">
          <h2 className="auth-title">Регистрация</h2>
          <p className="auth-subtitle mt-2">
            Или{' '}
            <Link to="/login" className="font-medium text-blue-600 hover:text-blue-500">
              войдите в существующий аккаунт
            </Link>
          </p>
        </div>

        <form className="mt-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div className="form-group">
              <label htmlFor="name" className="form-label">Имя</label>
              <input id="name" name="name" type="text" required className="form-input" value={formData.name} onChange={handleChange} placeholder="Введите ваше имя" />
            </div>
            <div className="form-group">
              <label htmlFor="email" className="form-label">Email</label>
              <input id="email" name="email" type="email" required className="form-input" value={formData.email} onChange={handleChange} placeholder="Введите ваш email" />
            </div>
            <div className="form-group">
              <label htmlFor="password" className="form-label">Пароль</label>
              <input id="password" name="password" type="password" required className="form-input" value={formData.password} onChange={handleChange} placeholder="Введите пароль" />
            </div>
            <div className="form-group">
              <label htmlFor="confirmPassword" className="form-label">Подтвердите пароль</label>
              <input id="confirmPassword" name="confirmPassword" type="password" required className="form-input" value={formData.confirmPassword} onChange={handleChange} placeholder="Подтвердите пароль" />
            </div>
          </div>

          <button type="submit" disabled={loading} className="w-full btn btn-primary mt-6">
            {loading ? <div className="loading"></div> : 'Зарегистрироваться'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Register;
