import { useState } from 'react';
import Card from 'react-bootstrap/Card';
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import ListGroup from 'react-bootstrap/ListGroup';

const CONVERSACIONES = [
  { id: 1, nombre: 'María G.', ultimo: '¿Te interesa el intercambio?' },
  { id: 2, nombre: 'Carlos R.', ultimo: 'Perfecto, quedamos mañana' },
];

const MENSAJES_INICIALES = [
  { id: 1, texto: 'Hola, me interesa tu producto.', tipo: 'received' },
  { id: 2, texto: '¡Hola! ¿Qué te gustaría intercambiar?', tipo: 'sent' },
];

export default function Chat() {
  const [activeChat, setActiveChat] = useState(1);
  const [messages, setMessages] = useState(MENSAJES_INICIALES);
  const [newMessage, setNewMessage] = useState('');

  const handleSend = (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    setMessages((prev) => [
      ...prev,
      { id: Date.now(), texto: newMessage.trim(), tipo: 'sent' },
    ]);
    setNewMessage('');
  };

  return (
    <>
      <h1 className="page-title">Mensajes</h1>
      <div className="row g-4">
        <div className="col-md-4">
          <Card className="card-eco">
            <Card.Header className="fw-semibold">Conversaciones</Card.Header>
            <ListGroup variant="flush">
              {CONVERSACIONES.map((conv) => (
                <ListGroup.Item
                  key={conv.id}
                  action
                  active={activeChat === conv.id}
                  onClick={() => setActiveChat(conv.id)}
                  style={{ cursor: 'pointer' }}
                >
                  <strong>{conv.nombre}</strong>
                  <div className="small text-muted">{conv.ultimo}</div>
                </ListGroup.Item>
              ))}
            </ListGroup>
          </Card>
        </div>

        <div className="col-md-8">
          <Card className="card-eco">
            <Card.Body>
              <div className="chat-messages mb-3">
                {messages.map((msg) => (
                  <div key={msg.id} className={`message-bubble ${msg.tipo}`}>
                    {msg.texto}
                  </div>
                ))}
              </div>
              <Form onSubmit={handleSend} className="d-flex gap-2">
                <Form.Control
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Escribe un mensaje..."
                />
                <Button type="submit" className="btn-eco-primary">
                  Enviar
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </div>
      </div>
    </>
  );
}
