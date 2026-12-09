import { Navigate, Outlet } from 'react-router-dom';

export default function PaginaProtegida({ exigeAdmin }) {
  const token = localStorage.getItem('@PrefeituraBarao:token');
  const userStr = localStorage.getItem('@PrefeituraBarao:usuario');

  if (!token || !userStr) {
    return <Navigate to="/" replace />;
  }

  try {
    const usuario = JSON.parse(userStr);
    
    if (exigeAdmin && usuario.perfil?.toLowerCase() !== 'admin') {
      return <Navigate to="/inicio" replace />;
    }
  } catch (e) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}