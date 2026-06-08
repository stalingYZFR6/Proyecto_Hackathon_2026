import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import Alert from 'react-bootstrap/Alert';
import Card from 'react-bootstrap/Card';
import Spinner from 'react-bootstrap/Spinner';
import { useAuth } from '../hooks/useAuth';
import { useRedirectIfAuthenticated } from '../hooks/useRedirectIfAuthenticated';
import { translateAuthError } from '../utils/translateAuthError';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { signIn, loading, actionLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/';

  useRedirectIfAuthenticated(from);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      await signIn(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(translateAuthError(err));
    }
  };

  if (loading) {
    return <LoadingSpinner message="Comprobando sesión..." />;
  }

  const submitting = actionLoading;

  return (
    <div className="auth-page">
      <div className="auth-card">
        <Card className="card-eco auth-card-inner p-4">
          <div className="text-center mb-4">
            <h1 className="h3 page-title mb-1">Iniciar sesión</h1>
            <p className="text-muted small mb-0">
              Accede a tu cuenta EcoTrueque
            </p>
          </div>

          {error && (
            <Alert variant="danger" dismissible onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          <Form onSubmit={handleSubmit} noValidate>
            <Form.Group className="mb-3" controlId="loginEmail">
              <Form.Label>Correo electrónico</Form.Label>
              <Form.Control
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                placeholder="tu@email.com"
                disabled={submitting}
              />
            </Form.Group>

            <Form.Group className="mb-4" controlId="loginPassword">
              <Form.Label>Contraseña</Form.Label>
              <Form.Control
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                autoComplete="current-password"
                disabled={submitting}
              />
            </Form.Group>

            <Button
              type="submit"
              className="w-100 btn-eco-primary"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <Spinner animation="border" size="sm" className="me-2" />
                  Entrando...
                </>
              ) : (
                'Entrar'
              )}
            </Button>
          </Form>

          <p className="text-center mt-4 mb-0 small">
            ¿No tienes cuenta?{' '}
            <Link to="/registro" state={location.state}>
              Regístrate aquí
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
