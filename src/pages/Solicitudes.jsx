import { useEffect, useState } from "react";
import Table from "react-bootstrap/Table";
import Badge from "react-bootstrap/Badge";
import Button from "react-bootstrap/Button";
import Card from "react-bootstrap/Card";
import Alert from "react-bootstrap/Alert";

import { supabase } from "../services/supabaseClient";
import { useAuth } from "../hooks/useAuth";

const estadoVariant = {
  pendiente: "warning",
  aceptada: "success",
  rechazada: "danger",
};

export default function Solicitudes() {
  const { user } = useAuth();

  const [solicitudes, setSolicitudes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarSolicitudes();
  }, []);

  const cargarSolicitudes = async () => {
    try {
      const { data, error } = await supabase
  .from("solicitudes_trueque")
  .select(`
  *,
  producto:producto_solicitado_id (
    titulo,
    categoria,
    imagen_url
  ),
  usuario:solicitante_id (
    nombre_completo
  )
`)
  .or(
    `solicitante_id.eq.${user.id},propietario_id.eq.${user.id}`
  )
  .order("created_at", { ascending: false });

      if (error) throw error;

      setSolicitudes(data || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const actualizarEstado = async (id, estado) => {
    const { error } = await supabase
      .from("solicitudes_trueque")
      .update({ estado })
      .eq("id", id);

    if (!error) {
      cargarSolicitudes();
    }
  };

  if (loading) {
    return <p>Cargando solicitudes...</p>;
  }

  return (
    <>
      <h1 className="page-title">Solicitudes de trueque</h1>

      <Card className="card-eco p-3">
        {solicitudes.length === 0 ? (
          <Alert variant="info">
            No tienes solicitudes registradas.
          </Alert>
        ) : (
          <Table responsive hover className="mb-0 align-middle">
            <thead>
              <tr>
                <th>Producto</th>
                <th>Categoría</th>
                <th>Solicitante</th>
                <th>Estado</th>
                  <th>Fecha</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {solicitudes.map((sol) => (
                  <tr key={sol.id}>
                    <td>
                      <img
                        src={
                          sol.producto?.imagen_url ||
                          "https://placehold.co/100x100?text=Producto"
                        }
                        alt={sol.producto?.titulo}
                        width="80"
                        height="80"
                        style={{
                          objectFit: "cover",
                          borderRadius: "8px"
                        }}
                      />
                    </td>

                    <td>{sol.producto?.titulo}</td>
                    <td>{sol.producto?.categoria}</td>
                    <td>{sol.usuario?.nombre_completo}</td>

                    <td>
                      <Badge
                        bg={estadoVariant[sol.estado]}
                        text="dark"
                      >
                        {sol.estado}
                      </Badge>
                    </td>

                    <td>
                      {new Date(
                        sol.created_at
                      ).toLocaleDateString()}
                    </td>

                    <td>
                      {sol.estado === "pendiente" && (
                        <div className="d-flex gap-1">
                          <Button
                            size="sm"
                            className="btn-eco-primary"
                            onClick={() =>
                              actualizarEstado(
                                sol.id,
                                "aceptada"
                              )
                            }
                        >
                          Aceptar
                        </Button>

                        <Button
                          size="sm"
                          variant="outline-danger"
                          onClick={() =>
                            actualizarEstado(
                              sol.id,
                              "rechazada"
                            )
                          }
                        >
                          Rechazar
                        </Button>
                      </div>
                    )}

                    {sol.estado === "aceptada" && (
                      <Button
                        size="sm"
                        variant="success"
                        href={`/punto-encuentro/${sol.id}`}
                      >
                        📍Seleccionar punto de encuentro
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>
    </>
  );
}