import React, { useState, useEffect } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import Button from '../components/Button';
import { createComunidad, isAuthenticated } from '../services/api';
import './Comunidad.css';

/**
 * ComunidadCreate Page Component
 * Form to create a new comunidad
 */
const ComunidadCreate = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    descripcion: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const authenticated = isAuthenticated();

  useEffect(() => {
    if (!authenticated) {
      return;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authenticated]);

  // Redirect if not authenticated
  if (!authenticated) {
    return <Navigate to="/login" replace />;
  }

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

    if (!formData.descripcion.trim()) {
      newErrors.descripcion = 'La descripción es requerida';
    } else if (formData.descripcion.trim().length < 5) {
      newErrors.descripcion = 'La descripción debe tener al menos 5 caracteres';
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
    setSuccessMessage('');

    try {
      await createComunidad({
        descripcion: formData.descripcion.trim()
      });

      setSuccessMessage('Comunidad creada exitosamente');
      
      // Redirect to list after short delay
      setTimeout(() => {
        navigate('/comunidad/list');
      }, 1500);
    } catch (error) {
      console.error('Error creating comunidad:', error);
      setApiError(error.message || 'Error al crear la comunidad. Intente nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="comunidad-page">
      <div className="comunidad-container">
        <div className="page-header">
          <Link to="/comunidad/list" className="back-link">← Volver a Comunidades</Link>
          <h1 className="page-title">Crear Comunidad</h1>
          <p className="page-subtitle">Ingrese los datos de la nueva comunidad</p>
        </div>

        {successMessage && (
          <div className="success-message">
            <p>{successMessage}</p>
          </div>
        )}

        {apiError && (
          <div className="error-banner">
            <p>{apiError}</p>
          </div>
        )}

        <form className="comunidad-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="descripcion">
              Descripción <span className="required">*</span>
            </label>
            <textarea
              id="descripcion"
              name="descripcion"
              value={formData.descripcion}
              onChange={handleChange}
              placeholder="Ingrese la descripción de la comunidad"
              className={errors.descripcion ? 'input-error' : ''}
              maxLength={255}
            />
            {errors.descripcion && (
              <span className="form-error">{errors.descripcion}</span>
            )}
          </div>

          <div className="form-actions">
            <Button 
              type="submit" 
              variant="primary" 
              loading={loading}
              disabled={loading}
            >
              Crear Comunidad
            </Button>
            <Link to="/comunidad/list">
              <Button type="button" variant="outline" disabled={loading}>
                Cancelar
              </Button>
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ComunidadCreate;
