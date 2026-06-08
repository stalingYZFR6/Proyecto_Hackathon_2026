import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import Alert from 'react-bootstrap/Alert';
import Card from 'react-bootstrap/Card';
import { createProduct } from '../services/productService';
import { useAuth } from '../hooks/useAuth';

const CATEGORIAS = ['Hogar', 'Electrónica', 'Ropa', 'Libros', 'Deportes', 'Transporte', 'Otros'];
const ESTADOS = ['nuevo', 'bueno', 'usado'];

export default function PublicarProducto() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    titulo: '',
    descripcion: '',
    categoria: 'Hogar',
    estado: 'bueno',
    imagen_url: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      const product = await createProduct(
        {
          titulo: form.titulo,
          descripcion: form.descripcion,
          categoria: form.categoria,
          estado: form.estado,
          imagen_url: form.imagen_url || null,
        },
        user.id
      );
      setSuccess('Producto publicado correctamente');
      setTimeout(() => navigate(`/productos/${product.id}`), 1500);
    } catch (err) {
      setError(err.message || 'No se pudo publicar el producto. Verifica la tabla en Supabase.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <h1 className="page-title">Publicar producto</h1>
      <Card className="card-eco p-4" style={{ maxWidth: 640 }}>
        {error && <Alert variant="danger">{error}</Alert>}
        {success && <Alert variant="success">{success}</Alert>}

        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label>Título</Form.Label>
            <Form.Control
              name="titulo"
              value={form.titulo}
              onChange={handleChange}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Descripción</Form.Label>
            <Form.Control
              as="textarea"
              rows={4}
              name="descripcion"
              value={form.descripcion}
              onChange={handleChange}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Categoría</Form.Label>
            <Form.Select name="categoria" value={form.categoria} onChange={handleChange}>
              {CATEGORIAS.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </Form.Select>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Estado</Form.Label>
            <Form.Select name="estado" value={form.estado} onChange={handleChange}>
              {ESTADOS.map((est) => (
                <option key={est} value={est}>
                  {est}
                </option>
              ))}
            </Form.Select>
          </Form.Group>

          <Form.Group className="mb-4">
            <Form.Label>URL de imagen (opcional)</Form.Label>
            <Form.Control
              type="url"
              name="imagen_url"
              value={form.imagen_url}
              onChange={handleChange}
              placeholder="https://..."
            />
          </Form.Group>

          <Button type="submit" className="btn-eco-primary" disabled={submitting}>
            {submitting ? 'Publicando...' : 'Publicar'}
          </Button>
        </Form>
      </Card>
    </>
  );
}
