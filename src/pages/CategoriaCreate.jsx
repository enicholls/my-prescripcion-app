import React, { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import Button from '../components/Button';
import { createCategoria, isAuthenticated } from '../services/api';
import './Comunidad.css';

/**
 * CategoriaCreate Page Component
 * Allows users to create a new categoria
 */
const CategoriaCreate = () => {
  const [descripcion, setDescripcion] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const authenticated = isAuthenticated();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!descripcion.trim()) {
      setError('La descripción es obligatoria');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      await createCategoria({ descripcion: descripcion.trim() });
      setSuccess(true);
      setDescripcion('');
    } catch (err) {
      console.error('Error creating categoria:', err);
      setError(err.message || 'Error al crear la categoría');
    } finally {
      setLoading(false);
    }
  };

  if (!authenticated) {
    return <Navigate to="/login" replace />;
  }

  if (success) {
    return (
      <div className="comunidad-page">
        <div className="comunidad-container">
          <div className="success-message">
            <div className="success-icon">✓</div>
            <h2>Categoría creada exitosamente</h2>
            <p>La categoría "{descripcion}" ha sido creada.</p>
            <div className="success-actions">
              <Button variant="primary" onClick={() => setSuccess(false)}>
                Crear Otra
              </Button>
              <Link to="/home">
                <Button variant="secondary">Volver al Inicio</Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="comunidad-page">
      <div className="comunidad-container">
        <div className="page-header">
          <Link to="/home" className="back-link">← Volver al Inicio</Link>
          <h1 className="page-title">Crear Nueva Categoría</h1>
          <p className="page-subtitle">Ingresa los datos de la nueva categoría</p>
        </div>

        <div className="form-container">
          {error && (
            <div className="error-banner">
              <p>{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="comunidad-form">
            <div className="form-group">
              <label htmlFor="descripcion">Descripción *</label>
              <input
                type="text"
                id="descripcion"
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                placeholder="Ej: Medicamentos, Consulta, Emergencia..."
                maxLength={255}
                disabled={loading}
                autoFocus
              />
              <span className="char-count">{descripcion.length}/255</span>
            </div>

            <div className="form-actions">
              <Button 
                type="submit" 
                variant="primary" 
                loading={loading}
                disabled={loading || !descripcion.trim()}
              >
                Crear Categoría
              </Button>
              <Link to="/home">
                <Button variant="outline" type="button">
                  Cancelar
                </Button>
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CategoriaCreate;
