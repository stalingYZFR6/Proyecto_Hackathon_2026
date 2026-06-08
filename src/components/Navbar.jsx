import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import NavDropdown from 'react-bootstrap/NavDropdown';
import Button from 'react-bootstrap/Button';
import Badge from 'react-bootstrap/Badge';
import Spinner from 'react-bootstrap/Spinner';
import { useAuth } from '../hooks/useAuth';

const navLinkClass = ({ isActive }) =>
  isActive ? 'nav-link active fw-semibold eco-nav-active' : 'nav-link';

export default function AppNavbar() {
  const {
    isAuthenticated,
    isAdmin,
    signOut,
    displayName,
    actionLoading,
  } = useAuth();
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const closeMenu = () => setExpanded(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
      closeMenu();
      navigate('/', { replace: true });
    } finally {
      setSigningOut(false);
    }
  };

  const logoutDisabled = signingOut || actionLoading;

  return (
    <Navbar
      expand="lg"
      sticky="top"
      className="eco-navbar shadow-sm py-2"
      expanded={expanded}
      onToggle={setExpanded}
    >
      <Container>
        <Navbar.Brand as={Link} to="/" className="fw-bold eco-brand" onClick={closeMenu}>
          <span className="eco-brand-eco">Eco</span>
          <span className="eco-brand-trueque">Trueque</span>
        </Navbar.Brand>

        <Navbar.Toggle
          aria-controls="main-navbar"
          aria-label="Abrir menú de navegación"
        />

        <Navbar.Collapse id="main-navbar">
          <Nav className="me-auto">
            <Nav.Link as={NavLink} to="/" end className={navLinkClass} onClick={closeMenu}>
              Inicio
            </Nav.Link>
            <Nav.Link
              as={NavLink}
              to="/productos"
              className={navLinkClass}
              onClick={closeMenu}
            >
              Productos
            </Nav.Link>
            {isAuthenticated && (
              <>
                <Nav.Link
                  as={NavLink}
                  to="/publicar"
                  className={navLinkClass}
                  onClick={closeMenu}
                >
                  Publicar
                </Nav.Link>
                <Nav.Link
                  as={NavLink}
                  to="/solicitudes"
                  className={navLinkClass}
                  onClick={closeMenu}
                >
                  Solicitudes
                </Nav.Link>
                <Nav.Link
                  as={NavLink}
                  to="/chat"
                  className={navLinkClass}
                  onClick={closeMenu}
                >
                  Chat
                </Nav.Link>
              </>
            )}
          </Nav>

          <Nav className="align-items-lg-center gap-2 pb-3 pb-lg-0">
            {isAuthenticated ? (
              <>
                <Nav.Link
                  as={NavLink}
                  to="/notificaciones"
                  className="d-flex align-items-center"
                  onClick={closeMenu}
                >
                  <Badge className="badge-eco">Notificaciones</Badge>
                </Nav.Link>

                <NavDropdown
                  title={displayName}
                  id="user-dropdown"
                  align="end"
                  className="eco-user-dropdown"
                >
                  <NavDropdown.Item as={Link} to="/perfil" onClick={closeMenu}>
                    Mi perfil
                  </NavDropdown.Item>
                  {isAdmin && (
                    <NavDropdown.Item as={Link} to="/admin" onClick={closeMenu}>
                      Panel Admin
                    </NavDropdown.Item>
                  )}
                  <NavDropdown.Divider />
                  <NavDropdown.Item
                    onClick={handleSignOut}
                    disabled={logoutDisabled}
                    className="text-danger"
                  >
                    {logoutDisabled ? (
                      <>
                        <Spinner
                          animation="border"
                          size="sm"
                          className="me-2"
                          role="status"
                        />
                        Cerrando sesión...
                      </>
                    ) : (
                      'Cerrar sesión'
                    )}
                  </NavDropdown.Item>
                </NavDropdown>
              </>
            ) : (
              <div className="d-flex flex-column flex-lg-row gap-2 w-100 w-lg-auto">
                <Button
                  as={Link}
                  to="/login"
                  variant="outline-success"
                  className="eco-btn-outline"
                  onClick={closeMenu}
                >
                  Iniciar sesión
                </Button>
                <Button
                  as={Link}
                  to="/registro"
                  className="btn-eco-primary"
                  onClick={closeMenu}
                >
                  Registrarse
                </Button>
              </div>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
