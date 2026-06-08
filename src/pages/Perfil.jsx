import { useEffect, useState } from 'react';
import Card from 'react-bootstrap/Card';
import Badge from 'react-bootstrap/Badge';
import ListGroup from 'react-bootstrap/ListGroup';
import { useAuth } from '../hooks/useAuth';
import { fetchUserProducts } from '../services/productService';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Perfil() {
  const { user, profile, displayName } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    fetchUserProducts(user.id)
      .then(setProducts)
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <>
      <h1 className="page-title">Mi perfil</h1>

      <Card className="card-eco mb-4">
        <Card.Body>
          <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
            <h4 className="mb-0">{displayName}</h4>
            <Badge bg={profile?.rol === 'admin' ? 'danger' : 'success'}>
              {profile?.rol || 'usuario'}
            </Badge>
          </div>
          <p className="mb-1">
            <strong>Email:</strong> {user?.email}
          </p>
          <p className="mb-0 text-muted small">
            Miembro desde: {new Date(user?.created_at).toLocaleDateString('es-ES')}
          </p>
        </Card.Body>
      </Card>

      <h5 className="mb-3">Mis productos publicados</h5>

      {loading ? (
        <LoadingSpinner />
      ) : products.length === 0 ? (
        <div className="empty-state">
          <p>Aún no has publicado productos.</p>
        </div>
      ) : (
        <ListGroup>
          {products.map((product) => (
            <ListGroup.Item key={product.id} className="d-flex justify-content-between">
              <span>{product.titulo}</span>
              <Badge bg="secondary">{product.categoria}</Badge>
            </ListGroup.Item>
          ))}
        </ListGroup>
      )}
    </>
  );
}
