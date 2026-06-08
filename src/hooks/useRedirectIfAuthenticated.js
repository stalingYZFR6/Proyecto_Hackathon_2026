import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from './useAuth';

/**
 * Redirige automáticamente si el usuario ya tiene sesión activa.
 * Útil en Login y Registro.
 */
export function useRedirectIfAuthenticated(defaultPath = '/') {
  const { isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (loading || !isAuthenticated) return;

    const redirectTo = location.state?.from?.pathname || defaultPath;
    navigate(redirectTo, { replace: true });
  }, [isAuthenticated, loading, navigate, location.state, defaultPath]);
}
