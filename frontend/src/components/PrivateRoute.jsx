import { Navigate, Outlet } from 'react-router-dom';
import useSocket from '../js/useSocket';

export default function PrivateRoute() {
  const raw = sessionStorage.getItem('user');
  const user = raw ? JSON.parse(raw) : null;

  // Conecta WebSocket automáticamente al entrar a /app
  useSocket(user);

  return user ? <Outlet /> : <Navigate to="/login" replace />;
}
