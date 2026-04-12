// API Service for Spring Boot Backend Integration
// Base URL: http://localhost:8080/api

const BASE_URL = 'http://localhost:8085/bc/api';

/**
 * Get authorization header with stored token
 * @returns {object} - Headers object with Authorization if token exists
 */
const getAuthHeaders = () => {
  const token = localStorage.getItem('authToken');
  const headers = {
    'Content-Type': 'application/json',
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  return headers;
};

/**
 * Make API request with JSON content type and auth token
 * @param {string} endpoint - API endpoint path
 * @param {string} method - HTTP method (GET, POST, etc.)
 * @param {object} data - Request body data
 * @returns {Promise} - Response data or error
 */
const apiRequest = async (endpoint, method = 'GET', data = null) => {
  const options = {
    method,
    headers: getAuthHeaders(),
  };

  if (data) {
    options.body = JSON.stringify(data);
  }

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, options);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    // For 204 No Content, return success without parsing
    if (response.status === 204) {
      return { success: true };
    }

    return await response.json();
  } catch (error) {
    console.error(`API Error [${method}] ${endpoint}:`, error);
    throw error;
  }
};

/**
 * Get all comunidades
 * @returns {Promise} - Array of comunidades
 */
export const getComunidades = async () => {
  return await apiRequest('/comunidad/listall', 'GET');
};

/**
 * Create a new comunidad
 * @param {object} comunidadData - { descripcion }
 * @returns {Promise} - Created comunidad data
 */
export const createComunidad = async (comunidadData) => {
  return await apiRequest('/comunidad/put', 'PUT', comunidadData);
};

/**
 * Assign comunidad to current user
 * @param {string} uuidcomunidad - UUID of the comunidad to assign
 * @param {string} [celular] - Cell phone number (optional, will be retrieved from stored user if not provided)
 * @returns {Promise} - Assignment result
 */
export const assignComunidadToUser = async (uuidcomunidad, celular) => {
  // Get celular from stored user if not provided
  const celularToSend = celular || getStoredUser()?.celular;
  return await apiRequest(`/usuario/comunidad/reg/${uuidcomunidad}/${celularToSend}`, 'POST');
};

/**
 * Remove comunidad from current user
 * @param {string} uuidcomunidad - UUID of the comunidad to remove
 * @returns {Promise} - Removal result
 */
export const removeComunidadFromUser = async (uuidcomunidad) => {
  return await apiRequest('/comunidad/usuario/remove', 'POST', { uuidcomunidad });
};

/**
 * Get comunidades assigned to current user
 * @param {string} idusuario - ID of the user
 * @returns {Promise} - Array of user's comunidades
 */
export const getMyComunidades = async (idusuario) => {
  return await apiRequest(`/usuario/comunidad/${idusuario}/listall`, 'GET');
};


/**
 * Get comunidades assigned to current user
 * @param {string} uuidusuario - UUID of the user
 * @returns {Promise} - Array of user's comunidades
 */
export const getMyComunidadesUuidUsuaurio = async (uuidusuario) => {
  return await apiRequest(`/usuario/${uuidusuario}/comunidad/listall`, 'GET');
};

// ==================== CATEGORIA API METHODS ====================

/**
 * Get all categorias
 * @returns {Promise} - Array of categorias
 */
export const getCategorias = async () => {
  return await apiRequest('/categoria/listall', 'GET');
};

/**
 * Get categorias for a specific comunidad
 * @param {string} uuidcomunidad - UUID of the comunidad
 * @returns {Promise} - Array of categorias assigned to the comunidad
 */
export const getCategoriasByComunidad = async (uuidcomunidad) => {
  return await apiRequest(`/categoria/comunidad/${uuidcomunidad}/listall`, 'GET');
};

/**
 * Create a new categoria
 * @param {object} categoriaData - { descripcion }
 * @returns {Promise} - Created categoria data
 */
export const createCategoria = async (categoriaData) => {
  return await apiRequest('/categoria/put', 'PUT', categoriaData);
};

/**
 * Assign a categoria to a comunidad
 * @param {string} uuidcomunidad - UUID of the comunidad
 * @param {string} uuidcategoria - UUID of the categoria
 * @returns {Promise} - Assignment result
 */
export const assignCategoriaToComunidad = async (uuidcomunidad, uuidcategoria) => {
  return await apiRequest(`/comunidad/${uuidcomunidad}/categoria/${uuidcategoria}/uuidreg`, 'POST');
};

/**
 * Remove a categoria from a comunidad
 * @param {string} uuidcomunidad - UUID of the comunidad
 * @param {string} uuidcategoria - UUID of the categoria
 * @returns {Promise} - Removal result
 */
export const removeCategoriaFromComunidad = async (uuidcomunidad, uuidcategoria) => {
  return await apiRequest(`/comunidad/${uuidcomunidad}/categoria/${uuidcategoria}/remove`, 'DELETE');
};

// ==================== MENSAJE API METHODS ====================

/**
 * Get mensajes by categoria and comunidad
 * @param {string} uuidcategoria - UUID of the categoria
 * @param {string} uuidcomunidad - UUID of the comunidad
 * @returns {Promise} - Array of mensajes
 */
export const getMensajesAccionesByCategoriaAndComunidad = async (uuidcategoria, uuidcomunidad) => {
  return await apiRequest(`/mensajeaccion/${uuidcategoria}/${uuidcomunidad}/listall`, 'GET');
};

/**
 * Get all bienes (items)
 * @returns {Promise} - Array of bienes
 */
export const getBienes = async () => {
  return await apiRequest('/bien/listall', 'GET');
};

/**
 * Get all accions (actions)
 * @returns {Promise} - Array of accions
 */
export const getAcciones = async () => {
  return await apiRequest('/accion/listall', 'GET');
};

/**
 * Create a new bien
 * @param {object} bienData - { descripcion }
 * @returns {Promise} - Created bien data
 */
export const createBien = async (bienData) => {
  return await apiRequest('/bien/put', 'PUT', bienData);
};

/**
 * Send a new mensaje
 * @param {object} mensajeData - { uuidbien, uuidcomunidad, uuidemisor, uuidaccion, uuidcategoria, mensaje }
 * @returns {Promise} - Created mensaje data
 */
export const sendMensaje = async (mensajeData) => {
  return await apiRequest('/mensaje/put', 'PUT', mensajeData);
};

/**
 * User Registration
 * @param {object} userData - { nombre, email, celular, username, password }
 * @returns {Promise} - Created user data
 */
export const registerUser = async (userData) => {
  return await apiRequest('/usuario/put', 'PUT', userData);
};

/**
 * User Login
 * @param {object} credentials - { username, password }
 * @returns {Promise} - Auth token/user data
 */
export const loginUser = async (credentials) => {
  return await apiRequest('/usuario/login', 'POST', credentials);
};

/**
 * Check if user is authenticated
 * @returns {boolean}
 */
export const isAuthenticated = () => {
  return localStorage.getItem('authToken') !== null;
};

/**
 * Get stored user data
 * @returns {object|null}
 */
export const getStoredUser = () => {
  const userData = localStorage.getItem('usuario');
  return userData ? JSON.parse(userData) : null;
};

/**
 * Store user authentication data
 * @param {object} userData - User data and token
 */
export const storeAuth = (userData) => {
  if (userData.token) {
    localStorage.setItem('authToken', userData.token);
  }
  if (userData.usuario) {
    localStorage.setItem('usuario', JSON.stringify(userData.usuario));
  }
};

/**
 * Clear authentication data (logout)
 */
export const clearAuth = () => {
  localStorage.removeItem('authToken');
  localStorage.removeItem('usuario');
};

export default {
  registerUser,
  loginUser,
  isAuthenticated,
  getStoredUser,
  storeAuth,
  clearAuth,
  getComunidades,
  createComunidad,
  assignComunidadToUser,
  removeComunidadFromUser,
  getMyComunidades,
  // Categoria methods
  getCategorias,
  getCategoriasByComunidad,
  createCategoria,
  assignCategoriaToComunidad,
  removeCategoriaFromComunidad,
  // Mensaje methods
  getMensajesAccionesByCategoriaAndComunidad,
  getBienes,
  getAcciones,
  createBien,
  sendMensaje,
};
