import Card from 'react-bootstrap/Card';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Table from 'react-bootstrap/Table';
import Badge from 'react-bootstrap/Badge';

const STATS = [
  { label: 'Usuarios', value: 128, color: 'var(--color-primary)' },
  { label: 'Productos', value: 342, color: 'var(--color-secondary)' },
  { label: 'Trueques activos', value: 56, color: 'var(--color-accent)' },
  { label: 'Reportes', value: 3, color: 'var(--color-danger)' },
];

const USUARIOS_RECIENTES = [
  { email: 'ana@mail.com', rol: 'usuario', estado: 'activo' },
  { email: 'admin@ecotrueque.app', rol: 'admin', estado: 'activo' },
  { email: 'pedro@mail.com', rol: 'usuario', estado: 'suspendido' },
];

export default function DashboardAdmin() {
  return (
    <>
      <h1 className="page-title">Panel de administración</h1>

      <Row xs={1} sm={2} lg={4} className="g-4 mb-4">
        {STATS.map((stat) => (
          <Col key={stat.label}>
            <Card className="card-eco text-center p-3 h-100">
              <div
                className="display-6 fw-bold"
                style={{ color: stat.color }}
              >
                {stat.value}
              </div>
              <div className="text-muted">{stat.label}</div>
            </Card>
          </Col>
        ))}
      </Row>

      <Card className="card-eco">
        <Card.Header className="fw-semibold">Usuarios recientes</Card.Header>
        <Card.Body className="p-0">
          <Table responsive hover className="mb-0">
            <thead>
              <tr>
                <th>Email</th>
                <th>Rol</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {USUARIOS_RECIENTES.map((user) => (
                <tr key={user.email}>
                  <td>{user.email}</td>
                  <td>
                    <Badge bg={user.rol === 'admin' ? 'danger' : 'success'}>
                      {user.rol}
                    </Badge>
                  </td>
                  <td>{user.estado}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
    </>
  );
}
