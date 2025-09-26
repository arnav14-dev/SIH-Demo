import { useEffect } from 'react';

export function NDVIOverlay() {
  useEffect(() => {
    if (!window.google || !window.google.maps) return;

    let mapInstance = null;
    const interval = setInterval(() => {
      if (mapInstance) {
        clearInterval(interval);
        return;
      }
      const maps = document.getElementsByClassName('gm-style');
      if (maps.length > 0) {
        mapInstance = Object.values(window.google.maps).find(
          (obj) => obj instanceof window.google.maps.Map
        );
        if (!mapInstance) {
          mapInstance = window.google.maps.Map.mostRecentInstance;
        }
        if (!mapInstance) return;

        const ndviTileLayer = new window.google.maps.ImageMapType({
          getTileUrl: (coord, zoom) =>
            `https://tiles.openlandmap.org/ndvi/${zoom}/${coord.x}/${coord.y}.png`,
          tileSize: new window.google.maps.Size(256, 256),
          opacity: 0.6,
          name: 'NDVI Layer',
        });

        mapInstance.overlayMapTypes.insertAt(0, ndviTileLayer);
        clearInterval(interval);
      }
    }, 300);

    return () => {
      if (mapInstance) {
        mapInstance.overlayMapTypes.clear();
      }
    };
  }, []);

  return null;
}