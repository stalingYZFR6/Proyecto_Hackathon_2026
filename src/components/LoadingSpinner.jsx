import Spinner from 'react-bootstrap/Spinner';

export default function LoadingSpinner({ message = 'Cargando...' }) {
  return (
    <div className="d-flex flex-column align-items-center justify-content-center py-5">
      <Spinner animation="border" variant="success" role="status" />
      <p className="mt-3 text-muted">{message}</p>
    </div>
  );
}
