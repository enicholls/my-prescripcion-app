import React, { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import Button from '../components/Button';
import { 
  getComunidades, 
  getMyComunidades, 
  assignComunidadToUser, 
  removeComunidadFromUser,
  isAuthenticated,
  getStoredUser
} from '../services/api';
import './Comunidad.css';

/**
 * ComunidadManage Page Component
 * Allows users to manage their assigned comunidades
 */
const ComunidadManage = () => {
  const [myComunidades, setMyComunidades] = useState([]);
  const [allComunidades, setAllComunidades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(null);
  const authenticated = isAuthenticated();

  useEffect(() => {
    if (!authenticated) {
      return;
    }
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authenticated]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Get current user ID
      const user = getStoredUser();
      const userId = user?.idusuario || user?.id;
      
      if (!userId) {
        throw new Error('Usuario no encontrado. Por favor, inicie sesión nuevamente.');
      }
      
      const [myData, allData] = await Promise.all([
        getMyComunidades(userId),
        getComunidades()
      ]);
      
      setMyComunidades(Array.isArray(myData) ? myData : []);
      setAllComunidades(Array.isArray(allData) ? allData : []);
    } catch (err) {
      console.error('Error loading comunidades:', err);
      setError(err.message || 'Error al cargar las comunidades');
    } finally {
      setLoading(false);
    }
  };

  // Get IDs of comunidades assigned to current user
  const myComunidadIds = myComunidades.map(c => c.idcomunidad || c.id);
  
  // Filter available comunidades (not yet assigned)
  const availableComunidades = allComunidades.filter(
    c => !myComunidadIds.includes(c.idcomunidad || c.id)
  );

  // Redirect if not authenticated
  if (!authenticated) {
    return <Navigate to="/login" replace />;
  }

  const handleAssign = async (idcomunidad) => {
    try {
      setActionLoading(idcomunidad);
      await assignComunidadToUser(idcomunidad);
      // Reload data to refresh lists
      await loadData();
    } catch (err) {
      console.error('Error assigning comunidad:', err);
      setError(err.message || 'Error al agregar la comunidad');
    } finally {
      setActionLoading(null);
    }
  };

  const handleRemove = async (idcomunidad) => {
    try {
      setActionLoading(idcomunidad);
      await removeComunidadFromUser(idcomunidad);
      // Reload data to refresh lists
      await loadData();
    } catch (err) {
      console.error('Error removing comunidad:', err);
      setError(err.message || 'Error al remover la comunidad');
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="comunidad-page">
      <div className="comunidad-container">
        <div className="page-header">
          <Link to="/home" className="back-link">← Volver al Inicio</Link>
          <h1 className="page-title">Mis Comunidades</h1>
          <p className="page-subtitle">Administra las comunidades asociadas a tu cuenta</p>
        </div>

        <div className="action-bar">
          <Link to="/comunidad/list">
            <Button variant="secondary">Ver Todas las Comunidades</Button>
          </Link>
          <Link to="/comunidad/create">
            <Button variant="primary">Crear Nueva Comunidad</Button>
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
            <Button variant="outline" onClick={loadData}>Reintentar</Button>
          </div>
        )}

        {!loading && !error && (
          <>
            {/* User's assigned comunidades */}
            <section>
              <h2 style={{ fontSize: '1.5rem', color: '#333', marginBottom: '1rem' }}>
                Comunidades Asignadas
              </h2>
              
              {myComunidades.length === 0 ? (
                <div className="empty-state" style={{ padding: '2rem' }}>
                  <p>No tienes comunidades asignadas</p>
                  <p style={{ fontSize: '0.9rem', color: '#666' }}>
                    Agrega comunidades de la lista abaixo
                  </p>
                </div>
              ) : (
                <div className="user-comunidades-list">
                  {myComunidades.map((comunidad) => (
                    <div key={comunidad.idcomunidad || comunidad.id} className="user-comunidad-item">
                      <div className="comunidad-icon">
                        {comunidad.descripcion ? comunidad.descripcion.charAt(0).toUpperCase() : 'C'}
                      </div>
                      <div className="user-comunidad-info">
                        <h3 className="user-comunidad-title">
                          Comunidad #{comunidad.idcomunidad || comunidad.id}
                        </h3>
                        <p className="user-comunidad-desc">
                          {comunidad.descripcion || 'Sin descripción'}
                        </p>
                      </div>
                      <Button 
                        variant="outline" 
                        onClick={() => handleRemove(comunidad.idcomunidad || comunidad.id)}
                        loading={actionLoading === (comunidad.idcomunidad || comunidad.id)}
                        disabled={actionLoading !== null}
                      >
                        Remover
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Available comunidades to assign */}
            <section className="comunidad-assign-section">
              <h3>Agregar Comunidades</h3>
              
              {availableComunidades.length === 0 ? (
                <div className="empty-state" style={{ padding: '2rem' }}>
                  <p>No hay comunidades disponibles para agregar</p>
                  <Link to="/comunidad/create">
                    <Button variant="primary" style={{ marginTop: '1rem' }}>
                      Crear Nueva Comunidad
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="available-comunidades">
                  {availableComunidades.map((comunidad) => (
                    <div key={comunidad.idcomunidad || comunidad.id} className="available-comunidad-item">
                      <div className="available-comunidad-info">
                        <h4 style={{ margin: '0 0 0.25rem 0', color: '#333' }}>
                          Comunidad #{comunidad.idcomunidad || comunidad.id}
                        </h4>
                        <p style={{ margin: 0, fontSize: '0.875rem', color: '#666' }}>
                          {comunidad.descripcion || 'Sin descripción'}
                        </p>
                      </div>
                      <Button 
                        variant="primary"
                        onClick={() => handleAssign(comunidad.idcomunidad || comunidad.id)}
                        loading={actionLoading === (comunidad.idcomunidad || comunidad.id)}
                        disabled={actionLoading !== null}
                      >
                        Agregar
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
};

export default ComunidadManage;
