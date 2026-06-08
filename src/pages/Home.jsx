import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Card from 'react-bootstrap/Card';
import Button from 'react-bootstrap/Button';
import Badge from 'react-bootstrap/Badge';
import { fetchProducts } from '../services/productService';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts()
      .then((data) => setProducts(data.slice(0, 3)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <section className="hero-section text-center">
        <h1 className="display-5 mb-3">Intercambia con propósito</h1>
        <p className="lead mb-4 opacity-90">
          EcoTrueque conecta personas que quieren intercambiar productos de forma
          sostenible y responsable.
        </p>
        <div className="d-flex flex-wrap gap-2 justify-content-center">
          <Button as={Link} to="/productos" size="lg" className="btn-eco-accent">
            Ver productos
          </Button>
          <Button as={Link} to="/publicar" size="lg" variant="light">
            Publicar ahora
          </Button>
        </div>
      </section>

      <h2 className="page-title">Destacados recientes</h2>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <Row xs={1} md={3} className="g-4">
          {products.map((product) => (
            <Col key={product.id}>
              <Card className="card-eco h-100">
                <Card.Img
                  variant="top"
                  className="product-image"
                  src={
                    product.imagen_url ||
                    `https://placehold.co/400x200/4CAF50/FFF8E7?text=${encodeURIComponent(product.titulo)}`
                  }
                  alt={product.titulo}
                />
                <Card.Body>
                  <Badge bg="secondary" className="mb-2">
                    {product.categoria}
                  </Badge>
                  <Card.Title>{product.titulo}</Card.Title>
                  <Card.Text className="text-muted small">
                    {product.descripcion?.slice(0, 80)}
                    {product.descripcion?.length > 80 ? '...' : ''}
                  </Card.Text>
                  <Button
                    as={Link}
                    to={`/productos/${product.id}`}
                    variant="outline-success"
                    size="sm"
                  >
                    Ver detalle
                  </Button>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </>
  );
}
