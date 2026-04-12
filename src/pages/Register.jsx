import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Input from '../components/Input';
import Button from '../components/Button';
import { registerUser, storeAuth } from '../services/api';
import './Auth.css';

/**
 * Register Page Component
 * Fields: nombre, email, celular, username, password
 * Button: Aceptar
 */
const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    celular: '',
    username: '',
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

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

    // Nombre validation
    if (!formData.nombre.trim()) {
      newErrors.nombre = 'El nombre es requerido';
    }

    // Email validation
    if (!formData.email.trim()) {
      newErrors.email = 'El email es requerido';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Ingrese un email válido';
    }

    // Celular validation
    if (!formData.celular.trim()) {
      newErrors.celular = 'El celular es requerido';
    }

    // Username validation
    if (!formData.username.trim()) {
      newErrors.username = 'El username es requerido';
    } else if (formData.username.length < 3) {
      newErrors.username = 'El username debe tener al menos 3 caracteres';
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = 'La contraseña es requerida';
    } else if (formData.password.length < 6) {
      newErrors.password = 'La contraseña debe tener al menos 6 caracteres';
    }

    // Confirm password validation
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Las contraseñas no coinciden';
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
      // Prepare data for API (matching usuario table structure)
      const userData = {
        nombre: formData.nombre.trim(),
        email: formData.email.trim().toLowerCase(),
        celular: formData.celular.trim(),
        username: formData.username.trim(),
        password: formData.password
      };

      const response = await registerUser(userData);
      
      // Store auth data if token is returned
      if (response.token || response) {
        storeAuth(response);
      }

      // Redirect to login after successful registration
      navigate('/login', { 
        state: { message: 'Registro exitoso. Por favor, inicie sesión.' }
      });
    } catch (error) {
      console.error('Registration error:', error);
      setApiError(error.message || 'Error al registrar usuario. Intente nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <h1 className="auth-title">Crear Cuenta</h1>
            <p className="auth-subtitle">Ingrese sus datos para registrarse</p>
          </div>

          {apiError && (
            <div className="api-error">
              {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form">
            <Input
              label="Nombre"
              name="nombre"
              type="text"
              value={formData.nombre}
              onChange={handleChange}
              placeholder="Ingrese su nombre"
              error={errors.nombre}
              required
            />

            <Input
              label="Email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="correo@ejemplo.com"
              error={errors.email}
              required
            />

            <Input
              label="Celular"
              name="celular"
              type="tel"
              value={formData.celular}
              onChange={handleChange}
              placeholder="+56 9 XXXX XXXX"
              error={errors.celular}
              required
              maxLength={15}
            />

            <Input
              label="Username"
              name="username"
              type="text"
              value={formData.username}
              onChange={handleChange}
              placeholder="Usuario para iniciar sesión"
              error={errors.username}
              required
              maxLength={50}
            />

            <Input
              label="Contraseña"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Mínimo 6 caracteres"
              error={errors.password}
              required
            />

            <Input
              label="Confirmar Contraseña"
              name="confirmPassword"
              type="password"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Repita su contraseña"
              error={errors.confirmPassword}
              required
            />

            <div className="form-actions">
              <Button
                type="submit"
                variant="primary"
                fullWidth
                loading={loading}
              >
                Aceptar
              </Button>
            </div>
          </form>

          <div className="auth-footer">
            <p>
              ¿Ya tiene una cuenta?{' '}
              <Link to="/login" className="auth-link">
                Iniciar Sesión
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
