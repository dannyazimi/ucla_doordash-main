import {
  GoogleMap,
  Marker,
  Polyline,
  useJsApiLoader,
} from "@react-google-maps/api";
import { useCallback, useEffect, useState } from "react";
import useGeocode from "../hooks/useGeocode";

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

const uclaCoords = {
  lat: 34.0689,
  lng: -118.4452,
};

export default function UclaMap({
  vendorAddress,
  destinationAddress,
}) {
  const { isLoaded } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: GOOGLE_MAPS_API_KEY,
  });

  const [, setMap] = useState(null);
  const [directions, setDirections] = useState(null);

  const {
    coords: vendorCoords,
    loading: vendorLoading,
    error: vendorError,
  } = useGeocode(vendorAddress);

  const {
    coords: destinationCoords,
    loading: destLoading,
    error: destError,
  } = useGeocode(destinationAddress);

  const onLoad = useCallback(function callback(map) {
    map.setZoom(15);
    setMap(map);
  }, []);

  const onUnmount = useCallback(function callback() {
    setMap(null);
  }, []);

  useEffect(() => {
    if (
      isLoaded &&
      vendorCoords &&
      destinationCoords &&
      typeof vendorCoords === "object" &&
      typeof destinationCoords === "object"
    ) {
      const directionsService =
        new window.google.maps.DirectionsService();

      directionsService.route(
        {
          origin: vendorCoords,
          destination: destinationCoords,
          travelMode: window.google.maps.TravelMode.DRIVING,
        },
        (result, status) => {
          if (status === window.google.maps.DirectionsStatus.OK) {
            setDirections(result);
          } else {
            console.error(`error fetching directions ${result}`);
          }
        }
      );
    }
  }, [isLoaded, destinationCoords, vendorCoords]);

  if (!isLoaded || vendorLoading || destLoading) {
    return <div>Loading map...</div>;
  }

  if (vendorError || destError) {
    return <div>Error loading map: {vendorError || destError}</div>;
  }

  return (
    <div className="w-full h-full">
      <GoogleMap
        mapContainerStyle={{ width: "100%", height: "100%" }}
        center={uclaCoords}
        onLoad={onLoad}
        onUnmount={onUnmount}
      >
        {vendorCoords && (
          <Marker
            position={vendorCoords}
            icon={{
              path: window.google.maps.SymbolPath.CIRCLE,
              scale: 6,
              fillColor: "white",
              fillOpacity: 1,
              strokeWeight: 4,
              strokeColor: "#2774AE",
            }}
          />
        )}

        {destinationCoords && (
          <Marker
            position={destinationCoords}
            icon={{
              path: window.google.maps.SymbolPath.CIRCLE,
              scale: 6,
              fillColor: "white",
              fillOpacity: 1,
              strokeWeight: 4,
              strokeColor: "#2774AE",
            }}
          />
        )}

        {vendorCoords && destinationCoords && directions && (
          <Polyline
            path={directions.routes[0].overview_path}
            options={{
              strokeColor: "#2774AE",
              strokeOpacity: 1.0,
              strokeWeight: 4,
            }}
          />
        )}
      </GoogleMap>
    </div>
  );
}
