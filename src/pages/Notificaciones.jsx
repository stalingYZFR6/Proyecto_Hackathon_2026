import { useState } from 'react';
import ListGroup from 'react-bootstrap/ListGroup';
import Badge from 'react-bootstrap/Badge';
import Button from 'react-bootstrap/Button';

const NOTIFICACIONES_INICIALES = [
  {
    id: 1,
    titulo: 'Nueva solicitud de trueque',
    mensaje: 'Ana López quiere intercambiar por tu bicicleta urbana.',
    leida: false,
    fecha: 'Hace 2 horas',
  },
  {
    id: 2,
    titulo: 'Mensaje nuevo',
    mensaje: 'Carlos te envió un mensaje en el chat.',
    leida: false,
    fecha: 'Hace 5 horas',
  },
  {
    id: 3,
    titulo: 'Solicitud aceptada',
    mensaje: 'Tu solicitud por "Libros de jardinería" fue aceptada.',
    leida: true,
    fecha: 'Ayer',
  },
];

export default function Notificaciones() {
  const [notificaciones, setNotificaciones] = useState(NOTIFICACIONES_INICIALES);

  const marcarLeidas = () => {
    setNotificaciones((prev) => prev.map((n) => ({ ...n, leida: true })));
  };

  const noLeidas = notificaciones.filter((n) => !n.leida).length;

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <h1 className="page-title mb-0">Notificaciones</h1>
        <div className="d-flex align-items-center gap-2">
          {noLeidas > 0 && (
            <Badge bg="warning" text="dark">
              {noLeidas} sin leer
            </Badge>
          )}
          <Button variant="outline-success" size="sm" onClick={marcarLeidas}>
            Marcar todas como leídas
          </Button>
        </div>
      </div>

      <ListGroup>
        {notificaciones.map((notif) => (
          <ListGroup.Item
            key={notif.id}
            className={`card-eco mb-2 border ${notif.leida ? '' : 'border-warning'}`}
          >
            <div className="d-flex justify-content-between">
              <strong>{notif.titulo}</strong>
              <small className="text-muted">{notif.fecha}</small>
            </div>
            <p className="mb-0 mt-1 text-muted">{notif.mensaje}</p>
          </ListGroup.Item>
        ))}
      </ListGroup>
    </>
  );
}
