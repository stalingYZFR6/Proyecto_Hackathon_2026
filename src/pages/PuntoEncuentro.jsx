import React, { useState } from "react";
import { Container, Button } from "react-bootstrap";
import MapaEncuentro from "../components/mapas/MapaEncuentro";
import { useParams } from "react-router-dom";
import { supabase } from "../services/supabaseClient";



function PuntoEncuentro() {
    const [location, setLocation] = useState(null);
    const { id } = useParams();

    const guardarUbicacion = async () => {
        if (!location) {
            alert("Seleccione una ubicación");
            return;
        }

        try {
            const { error } = await supabase
                .from("solicitudes_trueque")
                .update({
                    latitud: location.lat,
                    longitud: location.lng,
                    direccion: "Punto seleccionado en mapa",
                })
                .eq("id", id);

            if (error) throw error;

            alert("Punto de encuentro guardado correctamente");
        } catch (error) {
            console.error(error);
            alert("Error al guardar la ubicación");
        }
    };

    return (
        <Container className="mt-4">
            <h2 className="mb-4">Punto de Encuentro EcoTrueque</h2>

            <MapaEncuentro onLocationSelect={setLocation} />

            <Button
                className="mt-3"
                variant="success"
                onClick={guardarUbicacion}
            >
                Confirmar Punto de Encuentro
            </Button>
            
        </Container>
    );
}

export default PuntoEncuentro;