export async function fetchNDVI(lat, lng) {
    try {
      const response = await fetch(`http://localhost:3001/ndvi?lat=${lat}&lng=${lng}`);
      const data = await response.json();
      return data.ndvi; // real NDVI value or null
    } catch (error) {
      console.error('Failed to fetch NDVI:', error);
      return null;
    }
  }
  

  export async function fetchPolygonAverageNDVI(polygonCoords) {
    const response = await fetch("http://localhost:3001/ndvi/polygon", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ polygonCoords }),
    });
    if (!response.ok) {
      throw new Error(`Server error: ${response.statusText}`);
    }
    const data = await response.json();
    return data.avgNdvi;
  }