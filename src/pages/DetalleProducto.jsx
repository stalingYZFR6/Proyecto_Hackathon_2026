import { useEffect, useState } from 'react';
import { Link, useParams, useLocation } from 'react-router-dom';
import Card from 'react-bootstrap/Card';
import Badge from 'react-bootstrap/Badge';
import Button from 'react-bootstrap/Button';
import Alert from 'react-bootstrap/Alert';
import { fetchProductById } from '../services/productService';
import { useAuth } from '../hooks/useAuth';
import LoadingSpinner from '../components/LoadingSpinner';
import { supabase } from "../services/supabaseClient";


export default function DetalleProducto() {
  const { id } = useParams();
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setError('');

    fetchProductById(id)
      .then(setProduct)
      .catch(() => setError('No se pudo cargar el producto'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner />;
  if (error || !product) return <Alert variant="danger">{error || 'Producto no encontrado'}</Alert>;

  const solicitarTrueque = async () => {
    try {
      const { error } = await supabase
        .from("solicitudes_trueque")
        .insert({
          producto_solicitado_id: product.id,
          solicitante_id: user.id,
          propietario_id: product.usuario_id,
          mensaje: `Estoy interesado en intercambiar por "${product.titulo}"`,
        });

      if (error) throw error;

      alert("Solicitud enviada correctamente");
    } catch (error) {
      console.error(error);
      alert("Error al crear la solicitud");
    }
  };

  return (
    <Card className="card-eco overflow-hidden">
      <div className="row g-0">
        <div className="col-md-5">
          <Card.Img
            src={
              product.imagen_url ||
              `https://placehold.co/600x400/4CAF50/FFF8E7?text=${encodeURIComponent(product.titulo)}`
            }
            alt={product.titulo}
            className="h-100"
            style={{ objectFit: 'cover', minHeight: 320 }}
          />
        </div>
        <div className="col-md-7">
          <Card.Body className="p-4">
            <div className="d-flex gap-2 mb-3">
              <Badge bg="success">{product.categoria}</Badge>
              <Badge bg="warning" text="dark">
                {product.estado}
              </Badge>
            </div>
            <h1 className="page-title">{product.titulo}</h1>
            <p className="lead text-muted">{product.descripcion}</p>

            {isAuthenticated ? (
              <div className="d-flex flex-wrap gap-2 mt-4">
                <Button
                  className="btn-eco-primary"
                  onClick={solicitarTrueque}
                >
                  Solicitar trueque
                </Button>
                <Button as={Link} to="/chat" variant="outline-secondary">
                  Contactar vendedor
                </Button>
              </div>
            ) : (
              <Alert variant="info" className="mt-4">
                <Link to="/login" state={{ from: location }}>
                  Inicia sesión
                </Link>{' '}
                para solicitar un trueque o chatear.
              </Alert>
            )}

            <Button as={Link} to="/productos" variant="link" className="mt-3 px-0">
              ← Volver al catálogo
            </Button>
          </Card.Body>
        </div>
      </div>
    </Card>
  );
}
