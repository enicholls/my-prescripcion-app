import React from 'react';
import { useNavigate, Navigate, Link } from 'react-router-dom';
import Button from '../components/Button';
import { getStoredUser, clearAuth, isAuthenticated } from '../services/api';
import './Home.css';

/**
 * Home/Dashboard Page
 * Displayed after successful login
 * Shows user info and provides logout functionality
 */
const Home = () => {
  const navigate = useNavigate();

  // Redirect if not authenticated
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  const user = getStoredUser();

  const handleLogout = () => {
    clearAuth();
    navigate('/login');
  };

  return (
    <div className="home-page">
      <div className="home-container">
        <div className="home-header">
          <div className="home-avatar">
            {user?.nombre ? user.nombre.charAt(0).toUpperCase() : 'U'}
          </div>
          <h1 className="home-title">
            ¡Bienvenido{user?.nombre ? `, ${user.nombre}` : ''}!
          </h1>
          <p className="home-subtitle">Tienda de Compras - Panel Principal</p>
        </div>

        <div className="home-content">
          <div className="home-card">
            <h2 className="card-title">Información de Cuenta</h2>
            <div className="user-info">
              <div className="info-row">
                <span className="info-label">Nombre:</span>
                <span className="info-value">{user?.nombre || '-'}</span>
              </div>
              <div className="info-row">
                <span className="info-label">Email:</span>
                <span className="info-value">{user?.email || '-'}</span>
              </div>
              <div className="info-row">
                <span className="info-label">Celular:</span>
                <span className="info-value">{user?.celular || '-'}</span>
              </div>
              <div className="info-row">
                <span className="info-label">Username:</span>
                <span className="info-value">{user?.username || '-'}</span>
              </div>
            </div>
          </div>

          <div className="home-card">
            <h2 className="card-title">Gestión de Comunidades</h2>
            <p style={{ color: '#666', marginBottom: '1rem' }}>
              Administra las comunidades de tu cuenta
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <Link to="/comunidad/list" style={{ textDecoration: 'none' }}>
                <Button variant="primary" fullWidth>
                  Ver Comunidades
                </Button>
              </Link>
              <Link to="/comunidad/create" style={{ textDecoration: 'none' }}>
                <Button variant="secondary" fullWidth>
                  Crear Comunidad
                </Button>
              </Link>
              <Link to="/comunidad/manage" style={{ textDecoration: 'none' }}>
                <Button variant="outline" fullWidth>
                  Mis Comunidades
                </Button>
              </Link>
            </div>
          </div>

          <div className="home-card">
            <h2 className="card-title">Gestión de Categorías</h2>
            <p style={{ color: '#666', marginBottom: '1rem' }}>
              Crea categorías y asígnalas a comunidades
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <Link to="/categoria/list" style={{ textDecoration: 'none' }}>
                <Button variant="primary" fullWidth>
                  Ver Categorías
                </Button>
              </Link>
              <Link to="/categoria/create" style={{ textDecoration: 'none' }}>
                <Button variant="secondary" fullWidth>
                  Crear Categoría
                </Button>
              </Link>
              <Link to="/categoria/assign" style={{ textDecoration: 'none' }}>
                <Button variant="outline" fullWidth>
                  Asignar Categorías
                </Button>
              </Link>
            </div>
          </div>

          <div className="home-actions">
            <Button
              variant="outline"
              onClick={handleLogout}
              fullWidth
            >
              Cerrar Sesión
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
