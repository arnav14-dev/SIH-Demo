import React, { useState, useRef, useCallback, useEffect } from "react";
import {
  GoogleMap,
  useJsApiLoader,
  DrawingManager,
  Polygon,
  Autocomplete,
} from "@react-google-maps/api";
import { classifyNDVI } from "../utils/ndviClassifier";
import { NDVIOverlay } from "./NDVIOverlay";
import { NDVIInfoTooltip } from "./NDVIInfoTooltip";
import { fetchNDVI, fetchPolygonAverageNDVI } from "../utils/ndviApi"; // Added polygon API fetch

const containerStyle = {
  width: "100vw",
  height: "80vh",
};

const center = { lat: 19.0735, lng: 72.8995 };

// Color ranges for NDVI - you can adjust thresholds/colors as needed
const getPolygonColor = (avgNdvi) => {
  console.log(avgNdvi);
  if (avgNdvi === null || avgNdvi === undefined) return "#000000"; // gray no data
  if (avgNdvi > 0.6) return "#008000"; // dark green healthy vegetation
  if (avgNdvi > 0.3) return "#9ACD32"; // yellow-green medium
  if (avgNdvi > 0) return "#FFFF00"; // yellow low vegetation
  return "#FF0000"; // red barren/unhealthy
};

export function MapContainer() {
  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: "AIzaSyAf-8yFynuKHEhy-SSH3Om1ogOSsSoJmms",
    libraries: ["drawing", "places"], // added "places" for Autocomplete
  });

  const mapRef = useRef(null);
  const mapDivRef = useRef(null);

  const [polygon, setPolygon] = useState(null);
  const [staticUrl, setStaticUrl] = useState(null);

  const [clickedLatLng, setClickedLatLng] = useState(null);
  const [ndviValue, setNdviValue] = useState(null);
  const [vegetationType, setVegetationType] = useState(null);

  const [autocomplete, setAutocomplete] = useState(null);

  const [polygonAvgNDVI, setPolygonAvgNDVI] = useState(null);

  // Save map instance & container div reference
  const onMapLoad = useCallback((map) => {
    mapRef.current = map;
    if (!mapDivRef.current) mapDivRef.current = map.getDiv();
  }, []);

  // Build Static Maps URL (without download, just preview link)
  const buildStaticMapUrl = (poly, mapInstance, mapContainer) => {
    if (!poly || !mapInstance) return null;

    const pathCoords = poly
      .getPath()
      .getArray()
      .map((ll) => `${ll.lat()},${ll.lng()}`)
      .join("|");

    const bounds = new window.google.maps.LatLngBounds();
    poly.getPath().forEach((latLng) => bounds.extend(latLng));

    const center = bounds.getCenter();

    let zoom = mapInstance.getZoom();
    zoom = Math.min(zoom + 1, 21);

    const maxSide = 640;
    const containerWidth = Math.round(mapContainer?.clientWidth || 640);
    const containerHeight = Math.round(mapContainer?.clientHeight || 640);
    const width = Math.min(maxSide, containerWidth);
    const height = Math.min(maxSide, containerHeight);
    const scale = 2;

    const key = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
    const mapType = "satellite";
    const format = "png32";

    const url =
      `https://maps.googleapis.com/maps/api/staticmap?maptype=${mapType}` +
      `&center=${center.lat()},${center.lng()}` +
      `&zoom=${zoom}` +
      `&size=${width}x${height}` +
      `&scale=${scale}` +
      `&format=${format}` +
      `&path=fillcolor:0x5500ff33|color:0x000000ff|weight:3|${pathCoords}` +
      `&key=${key}`;

    return url;
  };

  // When polygon drawing completes
  const handlePolygonComplete = async (poly) => {
    // Remove old polygon from map immediately
    if (polygon) {
      polygon.setMap(null);
    }

    // Clear previous polygon state and related states synchronously
    setPolygon(null);
    setPolygonAvgNDVI(null);
    setStaticUrl(null);

    // Use a microtask to postpone setting new polygon state
    // to ensure React updates state cleanly before setting new polygon
    Promise.resolve().then(() => {
      setPolygon(poly);
    });

    const mapInstance = mapRef.current;
    if (!mapInstance) return;

    // Fit bounds to polygon
    const bounds = new window.google.maps.LatLngBounds();
    poly.getPath().forEach((latLng) => bounds.extend(latLng));
    mapInstance.fitBounds(bounds);

    // Build static map URL after map finishes moving
    window.google.maps.event.addListenerOnce(mapInstance, "idle", () => {
      if (!poly || !mapInstance || !mapDivRef.current) return;
      const url = buildStaticMapUrl(poly, mapInstance, mapDivRef.current);
      setStaticUrl(url);
    });

    // Prepare polygon coordinates array for backend
    const coords = poly
      .getPath()
      .getArray()
      .map((latLng) => ({ lat: latLng.lat(), lng: latLng.lng() }));

    // Fetch average NDVI for polygon from backend
    try {
      const avg = await fetchPolygonAverageNDVI(coords);
      setPolygonAvgNDVI(avg);
    } catch (error) {
      console.error("Failed to fetch polygon average NDVI:", error);
      setPolygonAvgNDVI(null);
    }
  };

  // Fetch NDVI at clicked point
  const handleMapClick = async (event) => {
    const lat = event.latLng.lat();
    const lng = event.latLng.lng();

    const ndvi = await fetchNDVI(lat, lng);
    const vegType = classifyNDVI(ndvi ?? 0);

    setClickedLatLng({ lat, lng });
    setNdviValue(ndvi);
    setVegetationType(vegType);
  };

  if (loadError) return <div>Error loading maps</div>;
  if (!isLoaded) return <div>Loading Maps...</div>;

  return (
    <div style={{ position: "relative" }}>
      {/* Location Search */}
      <Autocomplete
        onLoad={setAutocomplete}
        onPlaceChanged={() => {
          const place = autocomplete?.getPlace();
          if (place?.geometry?.location && mapRef.current) {
            mapRef.current.panTo(place.geometry.location);
            mapRef.current.setZoom(15);
          }
        }}
      >
        <input
          type="text"
          placeholder="Search location..."
          style={{
            position: "absolute",
            top: 10,
            left: "50%",
            transform: "translateX(-50%)",
            width: 300,
            zIndex: 10,
            padding: "8px 12px",
            fontSize: 14,
            borderRadius: 4,
            border: "1px solid #ccc",
          }}
        />
      </Autocomplete>

      <GoogleMap
        mapContainerStyle={containerStyle}
        center={center}
        zoom={15}
        onLoad={onMapLoad}
        onClick={handleMapClick}
        id="map-container"
      >
        <NDVIOverlay />

        {/* Render drawn polygon with dynamic fill color based on average NDVI */}
        {polygon && (
          <Polygon
            paths={polygon.getPath().getArray()}
            options={{
              fillColor: getPolygonColor(polygonAvgNDVI),
              fillOpacity: 0.4,
              strokeColor: "#008000",
              strokeOpacity: 0.8,
              strokeWeight: 2,
              clickable: false,
            }}
          />
        )}

        <DrawingManager
          onPolygonComplete={handlePolygonComplete}
          options={{
            drawingControl: true,
            drawingControlOptions: {
              position: window.google?.maps?.ControlPosition?.TOP_RIGHT, // move from TOP_CENTER to TOP_RIGHT
              drawingModes: ["polygon"],
            },
            polygonOptions: {
              fillColor: "#00FF0055",
              strokeColor: "#000000",
              strokeWeight: 3,
              editable: false,
              clickable: false,
            },
          }}
        />

        {clickedLatLng && ndviValue !== null && (
          <NDVIInfoTooltip
            latLng={clickedLatLng}
            ndvi={ndviValue}
            vegetationType={vegetationType}
          />
        )}
      </GoogleMap>

      {/* Static Map Image preview link (no download) */}
      <div
        style={{
          position: "absolute",
          bottom: 20,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 10,
          backgroundColor: "white",
          padding: 8,
          borderRadius: 4,
        }}
      >
        
      </div>
    </div>
  );
}
