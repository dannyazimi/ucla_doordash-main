import { useEffect, useState } from "react";

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

export default function useGeocode(address) {
  const [coords, setCoords] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!address) {
      setCoords(null);
      setError(null);
      return;
    }
    setLoading(true);
    setError(null);

    const fetchGeocode = async () => {
      const encodedAddress = encodeURIComponent(address);
      const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodedAddress}&key=${GOOGLE_MAPS_API_KEY}`;
      try {
        const res = await fetch(url);
        const data = await res.json();

        if (data.status === "OK" && data.results.length > 0) {
          setCoords(data.results[0].geometry.location);
        } else {
          setCoords(null);
          setError("No results found");
        }
      } catch {
        setCoords(null);
        setError("Failed to fetch geocode");
      } finally {
        setLoading(false);
      }
    };

    fetchGeocode();
  }, [address]);

  return { coords, loading, error };
}
