import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import { Link } from 'react-router-dom';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer
      className="mt-auto py-4"
      style={{
        backgroundColor: 'var(--color-secondary)',
        color: '#fff',
      }}
    >
      <Container>
        <Row className="gy-3">
          <Col md={4}>
            <h5 className="fw-bold mb-2">EcoTrueque</h5>
            <p className="small mb-0 opacity-75">
              Plataforma de intercambio sostenible. Dale una segunda vida a tus objetos.
            </p>
          </Col>
          <Col md={4}>
            <h6 className="fw-semibold mb-2">Enlaces</h6>
            <ul className="list-unstyled small mb-0">
              <li>
                <Link to="/productos" className="text-white text-decoration-none opacity-75">
                  Explorar productos
                </Link>
              </li>
              <li>
                <Link to="/publicar" className="text-white text-decoration-none opacity-75">
                  Publicar producto
                </Link>
              </li>
              <li>
                <Link to="/solicitudes" className="text-white text-decoration-none opacity-75">
                  Mis solicitudes
                </Link>
              </li>
            </ul>
          </Col>
          <Col md={4}>
            <h6 className="fw-semibold mb-2">Contacto</h6>
            <p className="small mb-0 opacity-75">soporte@ecotrueque.app</p>
          </Col>
        </Row>
        <hr className="border-light opacity-25 my-3" />
        <p className="text-center small mb-0 opacity-75">
          © {year} EcoTrueque. Todos los derechos reservados.
        </p>
      </Container>
    </footer>
  );
}
