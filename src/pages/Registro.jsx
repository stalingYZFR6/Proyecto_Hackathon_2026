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

export default function Registro() {
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { signUp, loading, actionLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/';

  useRedirectIfAuthenticated(from);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    try {
      const { needsEmailConfirmation } = await signUp(email, password, {
        nombre_completo: nombre,
      });

      if (needsEmailConfirmation) {
        setSuccess(
          'Cuenta creada. Revisa tu correo y confirma el registro antes de iniciar sesión.'
        );
        setTimeout(() => navigate('/login', { replace: true }), 2800);
        return;
      }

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
            <h1 className="h3 page-title mb-1">Crear cuenta</h1>
            <p className="text-muted small mb-0">
              Únete a la comunidad de intercambio sostenible
            </p>
          </div>

          {error && (
            <Alert variant="danger" dismissible onClose={() => setError('')}>
              {error}
            </Alert>
          )}
          {success && <Alert variant="success">{success}</Alert>}

          <Form onSubmit={handleSubmit} noValidate>
            <Form.Group className="mb-3" controlId="registroNombre">
              <Form.Label>Nombre completo</Form.Label>
              <Form.Control
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                required
                minLength={2}
                autoComplete="name"
                disabled={submitting}
              />
            </Form.Group>

            <Form.Group className="mb-3" controlId="registroEmail">
              <Form.Label>Correo electrónico</Form.Label>
              <Form.Control
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                disabled={submitting}
              />
            </Form.Group>

            <Form.Group className="mb-3" controlId="registroPassword">
              <Form.Label>Contraseña</Form.Label>
              <Form.Control
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                autoComplete="new-password"
                disabled={submitting}
              />
              <Form.Text className="text-muted">Mínimo 6 caracteres</Form.Text>
            </Form.Group>

            <Form.Group className="mb-4" controlId="registroConfirm">
              <Form.Label>Confirmar contraseña</Form.Label>
              <Form.Control
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={6}
                autoComplete="new-password"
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
                  Registrando...
                </>
              ) : (
                'Registrarse'
              )}
            </Button>
          </Form>

          <p className="text-center mt-4 mb-0 small">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" state={location.state}>
              Inicia sesión
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
