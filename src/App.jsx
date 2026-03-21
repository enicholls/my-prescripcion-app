import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import ComunidadList from './pages/ComunidadList';
import ComunidadCreate from './pages/ComunidadCreate';
import ComunidadManage from './pages/ComunidadManage';
import './App.css';

/**
 * Main App Component with Routing
 * Routes:
 * - /login - Login page (default redirect if not authenticated)
 * - /register - Registration page
 * - /home - Dashboard (requires authentication)
 * - / - Redirect to /login
 */
function App() {
  return (
    <Router>
      <Routes>
        {/* Default route - redirect to login */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        
        {/* Login page */}
        <Route path="/login" element={<Login />} />
        
        {/* Register page */}
        <Route path="/register" element={<Register />} />
        
        {/* Home/Dashboard - protected route */}
        <Route path="/home" element={<Home />} />
        
        {/* Comunidad routes - protected */}
        <Route path="/comunidad/list" element={<ComunidadList />} />
        <Route path="/comunidad/create" element={<ComunidadCreate />} />
        <Route path="/comunidad/manage" element={<ComunidadManage />} />
        
        {/* Catch all - redirect to login */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
