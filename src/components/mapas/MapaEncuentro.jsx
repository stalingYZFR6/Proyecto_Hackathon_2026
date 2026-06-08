import React, { useState, useCallback } from "react";
import { GoogleMap, Marker, useJsApiLoader } from "@react-google-maps/api";
import { Card, Alert, Spinner } from "react-bootstrap";

const containerStyle = {
    width: "100%",
    height: "500px",
    borderRadius: "12px",
};

const center = {
    lat: 12.1063,
    lng: -85.3645,
};

function MapaEncuentro({ onLocationSelect }) {
    const [marker, setMarker] = useState(null);

    const { isLoaded } = useJsApiLoader({
        googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
    });

    const onMapClick = useCallback(
        (event) => {
            const lat = event.latLng.lat();
            const lng = event.latLng.lng();

            const location = { lat, lng };

            setMarker(location);

            if (onLocationSelect) {
                onLocationSelect(location);
            }
        },
        [onLocationSelect]
    );

    if (!isLoaded) {
        return (
            <div className="text-center mt-4">
                <Spinner animation="border" />
                <p>Cargando mapa...</p>
            </div>
        );
    }

    return (
        <Card className="shadow-sm border-0">
            <Card.Body>
                <h5 className="mb-3 text-success">
                    Selecciona un punto de encuentro
                </h5>

                <GoogleMap
                    mapContainerStyle={containerStyle}
                    center={center}
                    zoom={13}
                    onClick={onMapClick}
                >
                    {marker && <Marker position={marker} />}
                </GoogleMap>

                {marker && (
                    <Alert variant="success" className="mt-3">
                        <strong>Ubicación seleccionada:</strong>
                        <br />
                        Latitud: {marker.lat}
                        <br />
                        Longitud: {marker.lng}
                    </Alert>
                )}
            </Card.Body>
        </Card>
    );
}

export default React.memo(MapaEncuentro);