import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Card from 'react-bootstrap/Card';
import Form from 'react-bootstrap/Form';
import Badge from 'react-bootstrap/Badge';
import Button from 'react-bootstrap/Button';
import { fetchProducts } from '../services/productService';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Productos() {
  const [products, setProducts] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts()
      .then((data) => {
        setProducts(data);
        setFiltered(data);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let result = products;

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.titulo?.toLowerCase().includes(q) ||
          p.descripcion?.toLowerCase().includes(q)
      );
    }

    if (category) {
      result = result.filter((p) => p.categoria === category);
    }

    setFiltered(result);
  }, [search, category, products]);

  const categories = [...new Set(products.map((p) => p.categoria).filter(Boolean))];

  return (
    <>
      <h1 className="page-title">Catálogo de productos</h1>

      <Row className="mb-4 g-3">
        <Col md={8}>
          <Form.Control
            type="search"
            placeholder="Buscar por título o descripción..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </Col>
        <Col md={4}>
          <Form.Select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">Todas las categorías</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </Form.Select>
        </Col>
      </Row>

      {loading ? (
        <LoadingSpinner />
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <p>No se encontraron productos con esos filtros.</p>
        </div>
      ) : (
        <Row xs={1} sm={2} lg={3} className="g-4">
          {filtered.map((product) => (
            <Col key={product.id}>
              <Card className="card-eco h-100">
                <Card.Img
                  variant="top"
                  className="product-image"
                  src={
                    product.imagen_url ||
                    `https://placehold.co/400x200/8D6E63/FFF8E7?text=${encodeURIComponent(product.titulo)}`
                  }
                  alt={product.titulo}
                />
                <Card.Body className="d-flex flex-column">
                  <Badge bg="secondary" className="mb-2 align-self-start">
                    {product.categoria}
                  </Badge>
                  <Card.Title>{product.titulo}</Card.Title>
                  <Card.Text className="text-muted flex-grow-1">
                    {product.descripcion}
                  </Card.Text>
                  <Button
                    as={Link}
                    to={`/productos/${product.id}`}
                    className="btn-eco-primary mt-2"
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
