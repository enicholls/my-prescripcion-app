import React, { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import Button from '../components/Button';
import { getComunidades, isAuthenticated } from '../services/api';
import './Comunidad.css';

/**
 * ComunidadList Page Component
 * Displays all comunidades in the system
 */
const ComunidadList = () => {
  const [comunidades, setComunidades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const authenticated = isAuthenticated();

  useEffect(() => {
    if (!authenticated) {
      return;
    }
    loadComunidades();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authenticated]);

  const loadComunidades = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await getComunidades();
      setComunidades(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error loading comunidades:', err);
      setError(err.message || 'Error al cargar las comunidades');
    } finally {
      setLoading(false);
    }
  };

  // Redirect if not authenticated
  if (!authenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="comunidad-page">
      <div className="comunidad-container">
        <div className="page-header">
          <Link to="/home" className="back-link">← Volver al Inicio</Link>
          <h1 className="page-title">Comunidades</h1>
          <p className="page-subtitle">Lista de todas las comunidades registradas</p>
        </div>

        <div className="action-bar">
          <Link to="/comunidad/create">
            <Button variant="primary">Crear Comunidad</Button>
          </Link>
          <Link to="/comunidad/manage">
            <Button variant="secondary">Mis Comunidades</Button>
          </Link>
        </div>

        {loading && (
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Cargando comunidades...</p>
          </div>
        )}

        {error && (
          <div className="error-banner">
            <p>{error}</p>
            <Button variant="outline" onClick={loadComunidades}>Reintentar</Button>
          </div>
        )}

        {!loading && !error && comunidades.length === 0 && (
          <div className="empty-state">
            <p>No hay comunidades registradas</p>
            <Link to="/comunidad/create">
              <Button variant="primary">Crear Primera Comunidad</Button>
            </Link>
          </div>
        )}

        {!loading && !error && comunidades.length > 0 && (
          <div className="comunidad-grid">
            {comunidades.map((comunidad) => (
              <div key={comunidad.idcomunidad || comunidad.id} className="comunidad-card">
                <div className="comunidad-icon">
                  {comunidad.descripcion ? comunidad.descripcion.charAt(0).toUpperCase() : 'C'}
                </div>
                <div className="comunidad-info">
                  <h3 className="comunidad-title">
                    Comunidad #{comunidad.idcomunidad || comunidad.id}
                  </h3>
                  <p className="comunidad-description">
                    {comunidad.descripcion || 'Sin descripción'}
                  </p>
                  <p className="comunidad-uuid">
                    UUID: {comunidad.uuidcomunidad || 'N/A'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ComunidadList;
