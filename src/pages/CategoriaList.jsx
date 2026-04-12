import React, { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import Button from '../components/Button';
import { getCategorias, isAuthenticated } from '../services/api';
import './Comunidad.css';

/**
 * CategoriaList Page Component
 * Shows all existing categorias in the system
 */
const CategoriaList = () => {
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const authenticated = isAuthenticated();

  useEffect(() => {
    if (!authenticated) {
      return;
    }
    loadCategorias();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authenticated]);

  const loadCategorias = async () => {
    try {
      setLoading(true);
      setError('');
      
      const data = await getCategorias();
      setCategorias(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error loading categorias:', err);
      setError(err.message || 'Error al cargar las categorías');
    } finally {
      setLoading(false);
    }
  };

  if (!authenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="comunidad-page">
      <div className="comunidad-container">
        <div className="page-header">
          <Link to="/home" className="back-link">← Volver al Inicio</Link>
          <h1 className="page-title">Lista de Categorías</h1>
          <p className="page-subtitle">Todas las categorías disponibles en el sistema</p>
        </div>

        <div className="action-bar">
          <Link to="/categoria/create">
            <Button variant="primary">Crear Nueva Categoría</Button>
          </Link>
          <Link to="/categoria/assign">
            <Button variant="secondary">Asignar a Comunidad</Button>
          </Link>
        </div>

        {loading && (
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Cargando categorías...</p>
          </div>
        )}

        {error && (
          <div className="error-banner">
            <p>{error}</p>
            <Button variant="outline" onClick={loadCategorias}>Reintentar</Button>
          </div>
        )}

        {!loading && !error && (
          <>
            {categorias.length === 0 ? (
              <div className="empty-state" style={{ padding: '2rem' }}>
                <p>No hay categorías creadas</p>
                <p style={{ fontSize: '0.9rem', color: '#666' }}>
                  Crea tu primera categoría para comenzar
                </p>
                <Link to="/categoria/create">
                  <Button variant="primary" style={{ marginTop: '1rem' }}>
                    Crear Categoría
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="comunidad-list">
                {categorias.map((categoria) => (
                  <div key={categoria.idcategoria || categoria.id} className="comunidad-item">
                    <div className="comunidad-icon" style={{ backgroundColor: '#2196F3' }}>
                      {categoria.descripcion ? categoria.descripcion.charAt(0).toUpperCase() : 'C'}
                    </div>
                    <div className="comunidad-info">
                      <h3 className="comunidad-title">
                        {categoria.descripcion || 'Sin descripción'}
                      </h3>
                      <p className="comunidad-desc">
                        ID: {categoria.idcategoria || categoria.id}
                        {categoria.esfavorita && (
                          <span style={{ color: '#FF9800', marginLeft: '0.5rem' }}>⭐ Favorita</span>
                        )}
                      </p>
                      {categoria.uuidcategoria && (
                        <p className="comunidad-desc" style={{ fontSize: '0.75rem', color: '#999' }}>
                          UUID: {categoria.uuidcategoria}
                        </p>
                      )}
                    </div>
                    <div className="comunidad-actions">
                      <Link to={`/categoria/assign?categoria=${categoria.idcategoria || categoria.id}`}>
                        <Button variant="outline" size="small">
                          Ver Asignaciones
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default CategoriaList;
