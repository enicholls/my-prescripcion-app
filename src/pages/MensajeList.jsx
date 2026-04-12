import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation, useParams } from 'react-router-dom';
import Button from '../components/Button';
import { 
  getMensajesAccionesByCategoriaAndComunidad,
  getBienes,
  getAcciones,
  sendMensaje,
  isAuthenticated,
  getStoredUser,
  createBien
} from '../services/api';
import './Comunidad.css';

/**
 * MensajeList Page Component
 * Displays mensajes for a selected categoria and comunidad
 * Allows users to send new mensajes with bien, accion, and text
 */
const MensajeList = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { uuidcategoria, uuidcomunidad } = useParams();
  
  // Get descriptions from location state
  const categoriaDesc = location.state?.categoriaDesc;
  const comunidadDesc = location.state?.comunidadDesc;
  
  const [mensajes, setMensajes] = useState([]);
  const [bienes, setBienes] = useState([]);
  const [acciones, setAcciones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  
  // Form state for new mensaje
  const [selectedBien, setSelectedBien] = useState('');
  const [selectedAccion, setSelectedAccion] = useState('');
  const [mensajeText, setMensajeText] = useState('');
  const [formError, setFormError] = useState('');
  
  // Combobox state for Bien
  const [bienInput, setBienInput] = useState('');
  const [bienSuggestions, setBienSuggestions] = useState([]);
  const [bienShowSuggestions, setBienShowSuggestions] = useState(false);
  const [bienIsCreating, setBienIsCreating] = useState(false);
  
  const authenticated = isAuthenticated();

  useEffect(() => {
    if (!authenticated) {
      return;
    }
    
    // Redirect if no categoria/comunidad selected
    if (!uuidcategoria || !uuidcomunidad) {
      setError('Por favor, selecciona una categoría y comunidad primero.');
      setLoading(false);
      navigate('/categoria/assign');
      return;
    }
    
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authenticated, uuidcategoria, uuidcomunidad]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');
      
      const [mensajesData, bienesData, accionesData] = await Promise.all([
        getMensajesAccionesByCategoriaAndComunidad(uuidcategoria, uuidcomunidad),
        getBienes(),
        getAcciones()
      ]);
      
      setMensajes(Array.isArray(mensajesData) ? mensajesData : []);
      setBienes(Array.isArray(bienesData) ? bienesData : []);
      setAcciones(Array.isArray(accionesData) ? accionesData : []);
    } catch (err) {
      console.error('Error loading data:', err);
      setError(err.message || 'Error al cargar los datos');
    } finally {
      setLoading(false);
    }
  };

  if (!authenticated) {
    navigate('/login');
    return null;
  }

  const handleSendMensaje = async (e) => {
    e.preventDefault();
    setFormError('');
    
    // Validate form - use selected value or input for bien
    const bienValue = selectedBien || bienInput.trim();
    
    if (!bienValue) {
      setFormError('Por favor, selecciona o escribe un bien');
      return;
    }
    if (!selectedAccion) {
      setFormError('Por favor, selecciona una acción');
      return;
    }
    if (!mensajeText.trim()) {
      setFormError('Por favor, escribe un mensaje');
      return;
    }
    
    try {
      setSending(true);
      
      const user = getStoredUser();
      const uuidemisor = user?.uuidusuario;
      
      const mensajeData = {
        uuidbien: selectedBien || bienInput.trim(),
        uuidcomunidad: uuidcomunidad,
        uuidemisor: uuidemisor,
        uuidaccion: selectedAccion,
        uuidcategoria: uuidcategoria,
        mensaje: mensajeText.trim()
      };
      
      await sendMensaje(mensajeData);
      
      // Clear form
      setSelectedBien('');
      setSelectedAccion('');
      setBienInput('');
      setMensajeText('');
      
      // Reload mensajes
      await loadData();
    } catch (err) {
      console.error('Error sending mensaje:', err);
      setFormError(err.message || 'Error al enviar el mensaje');
    } finally {
      setSending(false);
    }
  };

  const handleBienInputChange = (e) => {
    const value = e.target.value;
    setBienInput(value);
    setSelectedBien('');
    
    if (value.trim()) {
      const filtered = bienes.filter(bien => 
        (bien.descripcion || '').toLowerCase().includes(value.toLowerCase())
      );
      setBienSuggestions(filtered);
      setBienShowSuggestions(true);
    } else {
      setBienSuggestions([]);
      setBienShowSuggestions(false);
    }
  };

  const handleBienSelect = (bien) => {
    setSelectedBien(bien.uuidbien);
    setBienInput(bien.descripcion || `Bien #${bien.uuidbien}`);
    setBienShowSuggestions(false);
    setBienSuggestions([]);
  };

  const handleBienKeyDown = async (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (bienShowSuggestions && bienSuggestions.length > 0) {
        handleBienSelect(bienSuggestions[0]);
      } else if (bienInput.trim() && !selectedBien) {
        const exactMatch = bienes.find(b => 
          (b.descripcion || '').toLowerCase() === bienInput.toLowerCase()
        );
        if (exactMatch) {
          setSelectedBien(exactMatch.uuidbien);
          setBienInput(exactMatch.descripcion);
        } else {
          setBienIsCreating(true);
          try {
            const newBien = await createBien({ descripcion: bienInput.trim() });
            setSelectedBien(newBien.uuidbien || newBien.descripcion);
            setBienInput(newBien.descripcion || bienInput.trim());
          } catch (err) {
            setFormError('Error al crear el bien: ' + err.message);
          } finally {
            setBienIsCreating(false);
          }
        }
      }
      setBienShowSuggestions(false);
    } else if (e.key === 'Escape') {
      setBienShowSuggestions(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleString('es-CL', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="comunidad-page">
      <div className="comunidad-container">
        <div className="page-header">
          <Link to="/home" className="back-link">← Volver al Inicio</Link>
          <h1 className="page-title">Mensajes</h1>
          <p className="page-subtitle">
            Categoría: {categoriaDesc || uuidcategoria} | 
            Comunidad: {comunidadDesc || uuidcomunidad}
          </p>
        </div>

        {loading && (
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Cargando mensajes...</p>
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
            {/* New mensaje form */}
            <div className="mensaje-form-container">
              <h2 style={{ fontSize: '1.5rem', color: '#333', marginBottom: '1rem' }}>
                Enviar Nuevo Mensaje
              </h2>
              
              <form onSubmit={handleSendMensaje} className="mensaje-form">
                <div className="form-group combobox-container">
                  <label htmlFor="bien-input">Bien *</label>
                  <div className="combobox-wrapper">
                    <input
                      id="bien-input"
                      type="text"
                      value={bienInput}
                      onChange={handleBienInputChange}
                      onKeyDown={handleBienKeyDown}
                      onBlur={() => setTimeout(() => setBienShowSuggestions(false), 200)}
                      placeholder="Escribe o selecciona un bien..."
                      disabled={sending || bienes.length === 0}
                      className="combobox-input"
                      autoComplete="off"
                    />
                    {bienShowSuggestions && bienSuggestions.length > 0 && (
                      <ul className="combobox-suggestions">
                        {bienSuggestions.map((bien) => (
                          <li
                            key={bien.uuidbien}
                            onClick={() => handleBienSelect(bien)}
                            className="combobox-suggestion-item"
                          >
                            {bien.descripcion || `Bien #${bien.uuidbien}`}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  {bienIsCreating && <span className="creating-label">Creando nuevo bien...</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="accion-select">Acción *</label>
                  <select
                    id="accion-select"
                    value={selectedAccion}
                    onChange={(e) => setSelectedAccion(e.target.value)}
                    disabled={sending || acciones.length === 0}
                  >
                    <option value="">Seleccionar acción...</option>
                    {acciones.map((accion) => (
                      <option 
                        key={accion.uuidaccion} 
                        value={accion.uuidaccion}
                      >
                        {accion.descripcion || `Acción #${accion.uuidaccion}`}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="mensaje-text">Mensaje *</label>
                  <textarea
                    id="mensaje-text"
                    value={mensajeText}
                    onChange={(e) => setMensajeText(e.target.value)}
                    placeholder="Escribe tu mensaje aquí..."
                    rows={4}
                    disabled={sending}
                    className="mensaje-textarea"
                  />
                </div>

                {formError && (
                  <div className="error-message" style={{ marginBottom: '1rem', color: '#f44336' }}>
                    {formError}
                  </div>
                )}

                <Button 
                  type="submit" 
                  variant="primary"
                  loading={sending}
                  disabled={sending || bienes.length === 0 || acciones.length === 0}
                  style={{ width: '100%' }}
                >
                  Enviar Mensaje
                </Button>
              </form>
            </div>

            {/* Mensajes list */}
            <div className="mensajes-list-container">
              <h2 style={{ fontSize: '1.5rem', color: '#333', marginBottom: '1rem' }}>
                Mensajes ({mensajes.length})
              </h2>
              
              {mensajes.length === 0 ? (
                <div className="empty-state" style={{ padding: '2rem' }}>
                  <p>No hay mensajes en esta categoría y comunidad</p>
                  <p style={{ fontSize: '0.9rem', color: '#666' }}>
                    Envía el primer mensaje usando el formulario de arriba
                  </p>
                </div>
              ) : (
                <div className="mensajes-list">
                  {mensajes.map((msg) => {
                    const isOFRR = msg.codaccion === 'OFRR';
                    const isSLCR = msg.codaccion === 'SLCR';
                    return (
                      <div key={msg.uuidmensaje} className={`mensaje-item ${isOFRR ? 'mensaje-ofrr' : isSLCR ? 'mensaje-slcr' : ''}`}>
                        <div className="mensaje-header">
                          <div className="mensaje-bien-accion">
                            <span className="bien-tag">
                              Bien: {msg.bienDescripcion || msg.uuidbien || 'N/A'}
                            </span>
                            <span className="accion-tag">
                              Acción: {msg.accionDescripcion || msg.uuidaccion || 'N/A'}
                            </span>
                            {msg.codaccion && (
                              <span className={`codaccion-badge ${isOFRR ? 'codaccion-ofrr' : 'codaccion-slcr'}`}>
                                {msg.codaccion}
                              </span>
                            )}
                          </div>
                          <span className="mensaje-date">
                            {formatDate(msg.fechaCreacion || msg.createdAt)}
                          </span>
                        </div>
                        <div className="mensaje-content">
                          <p>{msg.mensaje}</p>
                        </div>
                        <div className="mensaje-footer">
                          <span className="emisor-info">
                            Emisor: {msg.emisorNombre || msg.uuidemisor || 'N/A'}
                          </span>
                          {msg.estado !== undefined && (
                            <span className={`estado-badge estado-${msg.estado}`}>
                              Estado: {msg.estado}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>
      
      <style>{`
        .mensaje-form-container {
          background: #f9f9f9;
          padding: 1.5rem;
          border-radius: 8px;
          margin-bottom: 2rem;
          border: 1px solid #e0e0e0;
        }
        
        .mensaje-form {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        
        .mensaje-textarea {
          width: 100%;
          padding: 0.75rem;
          border: 1px solid #ddd;
          border-radius: 4px;
          font-family: inherit;
          font-size: 1rem;
          resize: vertical;
          min-height: 100px;
        }
        
        .mensaje-textarea:focus {
          outline: none;
          border-color: #1976d2;
          box-shadow: 0 0 0 2px rgba(25, 118, 210, 0.2);
        }
        
        .mensajes-list-container {
          margin-top: 2rem;
        }
        
        .mensajes-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        
        .mensaje-item {
          background: white;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          padding: 1rem;
          box-shadow: 0 1px 3px rgba(0,0,0,0.1);
        }
        
        .mensaje-ofrr {
          border-left: 4px solid #1976d2;
          background: linear-gradient(135deg, #e3f2fd 0%, white 50%);
        }
        
        .mensaje-slcr {
          border-left: 4px solid #388e3c;
          background: linear-gradient(135deg, #e8f5e9 0%, white 50%);
        }
        
        .mensaje-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 0.75rem;
          flex-wrap: wrap;
          gap: 0.5rem;
        }
        
        .mensaje-bien-accion {
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
        }
        
        .bien-tag, .accion-tag {
          background: #e3f2fd;
          color: #1565c0;
          padding: 0.25rem 0.5rem;
          border-radius: 4px;
          font-size: 0.85rem;
          font-weight: 500;
        }
        
        .accion-tag {
          background: #fff3e0;
          color: #e65100;
        }
        
        .codaccion-badge {
          padding: 0.25rem 0.5rem;
          border-radius: 4px;
          font-size: 0.85rem;
          font-weight: 600;
        }
        
        .codaccion-ofrr {
          background: #1976d2;
          color: white;
        }
        
        .codaccion-slcr {
          background: #388e3c;
          color: white;
        }
        
        .mensaje-date {
          color: #666;
          font-size: 0.85rem;
        }
        
        .mensaje-content {
          margin-bottom: 0.75rem;
        }
        
        .mensaje-content p {
          margin: 0;
          color: #333;
          line-height: 1.5;
        }
        
        .mensaje-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 0.85rem;
          color: #666;
          border-top: 1px solid #f0f0f0;
          padding-top: 0.75rem;
        }
        
        .estado-badge {
          padding: 0.25rem 0.5rem;
          border-radius: 4px;
          font-size: 0.8rem;
        }
        
        .estado-0 {
          background: #fff3e0;
          color: #e65100;
        }
        
        .estado-1 {
          background: #e8f5e9;
          color: #2e7d32;
        }
        
        .estado-2 {
          background: #fce4ec;
          color: #c62828;
        }

        .combobox-container {
          position: relative;
        }

        .combobox-wrapper {
          position: relative;
        }

        .combobox-input {
          width: 100%;
          padding: 0.75rem;
          border: 1px solid #ddd;
          border-radius: 4px;
          font-family: inherit;
          font-size: 1rem;
          box-sizing: border-box;
        }

        .combobox-input:focus {
          outline: none;
          border-color: #1976d2;
          box-shadow: 0 0 0 2px rgba(25, 118, 210, 0.2);
        }

        .combobox-suggestions {
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          background: white;
          border: 1px solid #ddd;
          border-top: none;
          border-radius: 0 0 4px 4px;
          max-height: 200px;
          overflow-y: auto;
          list-style: none;
          margin: 0;
          padding: 0;
          z-index: 1000;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }

        .combobox-suggestion-item {
          padding: 0.75rem;
          cursor: pointer;
          border-bottom: 1px solid #f0f0f0;
        }

        .combobox-suggestion-item:last-child {
          border-bottom: none;
        }

        .combobox-suggestion-item:hover {
          background: #e3f2fd;
        }

        .creating-label {
          display: block;
          font-size: 0.85rem;
          color: #666;
          margin-top: 0.25rem;
          font-style: italic;
        }
      `}</style>
    </div>
  );
};

export default MensajeList;
