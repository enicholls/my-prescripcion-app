import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import Input from '../components/Input';
import Button from '../components/Button';
import { loginUser, storeAuth } from '../services/api';
import './Auth.css';

/**
 * Login Page Component
 * Fields: username, password
 */
const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  // Get success message from registration redirect
  const successMessage = location.state?.message;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
    if (apiError) {
      setApiError('');
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.username.trim()) {
      newErrors.username = 'El username es requerido';
    }

    if (!formData.password) {
      newErrors.password = 'La contraseña es requerida';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setApiError('');

    try {
      const response = await loginUser({
        username: formData.username.trim(),
        password: formData.password
      });

      // Store auth data
      storeAuth(response);

      // Navigate to home/dashboard
      navigate('/home');
    } catch (error) {
      console.error('Login error:', error);
      setApiError(error.message || 'Credenciales incorrectas. Intente nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <h1 className="auth-title">Bienvenido</h1>
            <p className="auth-subtitle">Ingrese sus credenciales para continuar</p>
          </div>

          {successMessage && (
            <div className="success-message">
              {successMessage}
            </div>
          )}

          {apiError && (
            <div className="api-error">
              {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form">
            <Input
              label="Username"
              name="username"
              type="text"
              value={formData.username}
              onChange={handleChange}
              placeholder="Ingrese su username"
              error={errors.username}
              required
              autoComplete="username"
            />

            <Input
              label="Contraseña"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Ingrese su contraseña"
              error={errors.password}
              required
              autoComplete="current-password"
            />

            <div className="form-actions">
              <Button
                type="submit"
                variant="primary"
                fullWidth
                loading={loading}
              >
                Iniciar Sesión
              </Button>
            </div>
          </form>

          <div className="auth-footer">
            <p>
              ¿No tiene una cuenta?{' '}
              <Link to="/register" className="auth-link">
                Crear Cuenta
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
