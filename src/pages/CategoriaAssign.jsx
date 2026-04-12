import React, { useState, useEffect } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import { 
  getCategorias, 
  getCategoriasByComunidad, 
  getMyComunidades,
  assignCategoriaToComunidad,
  removeCategoriaFromComunidad,
  isAuthenticated,
  getStoredUser,
  getMyComunidadesUuidUsuaurio
} from '../services/api';
import './Comunidad.css';

/**
 * CategoriaAssign Page Component
 * Allows users to assign categorias to their comunidades
 */
const CategoriaAssign = () => {
  const navigate = useNavigate();
  const [categorias, setCategorias] = useState([]);
  const [myComunidades, setMyComunidades] = useState([]);
  const [selectedComunidad, setSelectedComunidad] = useState(null);
  const [assignedCategorias, setAssignedCategorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(null);
  const authenticated = isAuthenticated();

  useEffect(() => {
    if (!authenticated) {
      return;
    }
    loadInitialData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authenticated]);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      setError('');
      
      const user = getStoredUser();
      const userId = user?.uuidusuario;
      
      if (!userId) {
        throw new Error('Usuario no encontrado. Por favor, inicie sesión nuevamente.');
      }
      
      const [categoriasData, comunidadesData] = await Promise.all([
        getCategorias(),
        getMyComunidadesUuidUsuaurio(userId)
      ]);
      
      setCategorias(Array.isArray(categoriasData) ? categoriasData : []);
      setMyComunidades(Array.isArray(comunidadesData) ? comunidadesData : []);
      
      // Auto-select first comunidad if available
      if (comunidadesData.length > 0) {
        const firstComunidad = comunidadesData[0];
        setSelectedComunidad(firstComunidad.uuidcomunidad);
      }
    } catch (err) {
      console.error('Error loading data:', err);
      setError(err.message || 'Error al cargar los datos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedComunidad) {
      loadAssignedCategorias(selectedComunidad);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedComunidad]);

  const loadAssignedCategorias = async (uuidcomunidad) => {
    try {
      const data = await getCategoriasByComunidad(uuidcomunidad);
      setAssignedCategorias(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error loading assigned categorias:', err);
      setAssignedCategorias([]);
    }
  };

  if (!authenticated) {
    return <Navigate to="/login" replace />;
  }

  const handleAssign = async (uuidcategoria) => {
    try {
      setActionLoading(uuidcategoria);
      await assignCategoriaToComunidad(selectedComunidad, uuidcategoria);
      await loadAssignedCategorias(selectedComunidad);
    } catch (err) {
      console.error('Error assigning categoria:', err);
      setError(err.message || 'Error al asignar la categoría');
    } finally {
      setActionLoading(null);
    }
  };

  const handleRemove = async (uuidcategoria) => {
    try {
      setActionLoading(uuidcategoria);
      await removeCategoriaFromComunidad(selectedComunidad, uuidcategoria);
      await loadAssignedCategorias(selectedComunidad);
    } catch (err) {
      console.error('Error removing categoria:', err);
      setError(err.message || 'Error al remover la categoría');
    } finally {
      setActionLoading(null);
    }
  };

  const handleGoToMensajes = (categoria) => {
    const uuidcategoria = categoria.uuidcategoria;
    const uuidcomunidad = selectedComunidad;
    const categoriaDesc = categoria.descripcion || `Categoría #${uuidcategoria}`;
    const comunidadDesc = getSelectedComunidadDesc();

    navigate(`/mensaje/list/${uuidcategoria}/${uuidcomunidad}`, {
      state: { categoriaDesc, comunidadDesc }
    });
  };

  const assignedCategoriaIds = assignedCategorias.map(c => c.uuidcategoria);
  const availableCategorias = categorias.filter(
    c => !assignedCategoriaIds.includes(c.uuidcategoria)
  );

  const getSelectedComunidadDesc = () => {
    const comunidad = myComunidades.find(
      c => c.uuidcomunidad === selectedComunidad
    );
    return comunidad?.descripcion || `Comunidad #${selectedComunidad}`;
  };

  return (
    <div className="comunidad-page">
      <div className="comunidad-container">
        <div className="page-header">
          <Link to="/home" className="back-link">← Volver al Inicio</Link>
          <h1 className="page-title">Asignar Categorías</h1>
          <p className="page-subtitle">Asigna categorías a tus comunidades</p>
        </div>

        <div className="action-bar">
          <Link to="/categoria/create">
            <Button variant="primary">Crear Nueva Categoría</Button>
          </Link>
        </div>

        {loading && (
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Cargando datos...</p>
          </div>
        )}

        {error && (
          <div className="error-banner">
            <p>{error}</p>
            <Button variant="outline" onClick={loadInitialData}>Reintentar</Button>
          </div>
        )}

        {!loading && !error && (
          <>
            {/* Comunidad selector */}
            <div className="form-group">
              <label htmlFor="comunidad-select">Seleccionar Comunidad:</label>
              <select
                id="comunidad-select"
                value={selectedComunidad || ''}
                onChange={(e) => setSelectedComunidad(e.target.value)}
                disabled={myComunidades.length === 0}
              >
                {myComunidades.length === 0 ? (
                  <option value="">No tienes comunidades asignadas</option>
                ) : (
                  myComunidades.map((comunidad) => (
                    <option 
                      key={comunidad.uuidcomunidad} 
                      value={comunidad.uuidcomunidad}
                    >
                      {comunidad.descripcion || `Comunidad #${comunidad.uuidcomunidad}`}
                    </option>
                  ))
                )}
              </select>
            </div>

            {myComunidades.length === 0 ? (
              <div className="empty-state" style={{ padding: '2rem' }}>
                <p>No tienes comunidades asignadas</p>
                <p style={{ fontSize: '0.9rem', color: '#666' }}>
                  Asigna comunidades desde la sección de Mis Comunidades
                </p>
                <Link to="/comunidad/manage">
                  <Button variant="primary" style={{ marginTop: '1rem' }}>
                    Ir a Mis Comunidades
                  </Button>
                </Link>
              </div>
            ) : (
              <>
                {/* Assigned categorias */}
                <section>
                  <h2 style={{ fontSize: '1.5rem', color: '#333', marginBottom: '1rem' }}>
                    Categorías en {getSelectedComunidadDesc()}
                  </h2>
                  
                  {assignedCategorias.length === 0 ? (
                    <div className="empty-state" style={{ padding: '2rem' }}>
                      <p>Esta comunidad no tiene categorías asignadas</p>
                      <p style={{ fontSize: '0.9rem', color: '#666' }}>
                        Agrega categorías de la lista abajo
                      </p>
                    </div>
                  ) : (
                    <div className="user-comunidades-list">
                      {assignedCategorias.map((categoria) => (
                        <div key={categoria.uuidcategoria} className="user-comunidad-item">
                          <div className="comunidad-icon" style={{ backgroundColor: '#4CAF50' }}>
                            {categoria.descripcion ? categoria.descripcion.charAt(0).toUpperCase() : 'C'}
                          </div>
                          <div className="user-comunidad-info">
                            <h3 className="user-comunidad-title">
                              {categoria.descripcion || `Categoría #${categoria.uuidcategoria}`}
                            </h3>
                            {categoria.esfavorita && (
                              <p className="user-comunidad-desc">
                                ⭐ Favorita
                              </p>
                            )}
                          </div>
                          <div className="comunidad-actions">
                            <Button 
                              variant="primary"
                              onClick={() => handleGoToMensajes(categoria)}
                              style={{ marginRight: '0.5rem' }}
                            >
                              Ir a Mensajes
                            </Button>
                            <Button 
                              variant="outline" 
                              onClick={() => handleRemove(categoria.uuidcategoria)}
                              loading={actionLoading === categoria.uuidcategoria}
                              disabled={actionLoading !== null}
                            >
                              Remover
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* Available categorias to assign */}
                <section className="comunidad-assign-section">
                  <h3>Agregar Categorías</h3>
                  
                  {availableCategorias.length === 0 ? (
                    <div className="empty-state" style={{ padding: '2rem' }}>
                      <p>No hay categorías disponibles para agregar</p>
                      <Link to="/categoria/create">
                        <Button variant="primary" style={{ marginTop: '1rem' }}>
                          Crear Nueva Categoría
                        </Button>
                      </Link>
                    </div>
                  ) : (
                    <div className="available-comunidades">
                      {availableCategorias.map((categoria) => (
                        <div key={categoria.uuidcategoria} className="available-comunidad-item">
                          <div className="available-comunidad-info">
                            <h4 style={{ margin: '0 0 0.25rem 0', color: '#333' }}>
                              {categoria.descripcion || `Categoría #${categoria.uuidcategoria}`}
                            </h4>
                            {categoria.esfavorita && (
                              <p style={{ margin: 0, fontSize: '0.875rem', color: '#FF9800' }}>
                                ⭐ Favorita
                              </p>
                            )}
                          </div>
                          <Button 
                            variant="primary"
                            onClick={() => handleAssign(categoria.uuidcategoria)}
                            loading={actionLoading === categoria.uuidcategoria}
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
          </>
        )}
      </div>
    </div>
  );
};

export default CategoriaAssign;
