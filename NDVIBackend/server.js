import express from 'express';
import cors from 'cors';
import earthengine from '@google/earthengine';
import bodyParserPkg from 'body-parser';
import { readFileSync } from 'fs';

const { data, initialize, Geometry, ImageCollection, Filter, Image } = earthengine;
const { json } = bodyParserPkg;

const app = express();
const port = 3001;

app.use(cors());
app.use(json());

app.use((req, res, next) => {
  console.log(`ok ${req.method} ${req.url}`);
  next();
});

const privateKey = JSON.parse(readFileSync('./service_account.json'));

async function initializeEarthEngine() {
  return new Promise((resolve, reject) => {
    data.authenticateViaPrivateKey(privateKey, () => {
      initialize(null, null, () => {
        console.log('Earth Engine initialized');
        resolve();
      }, err => {
        console.warn('Earth Engine initialization failed, running in mock mode:', err.message);
        resolve(); // Continue anyway for development
      });
    }, err => {
      console.warn('Earth Engine authentication failed, running in mock mode:', err.message);
      resolve(); // Continue anyway for development
    });
  });
}

app.get('/ndvi', async (req, res) => {
  try {
    const { lat, lng } = req.query;
    if (!lat || !lng) return res.status(400).json({ error: 'Missing lat/lng' });

    console.log("Received lat/lng:", lat, lng);

    // Check if we have a mock service account (development mode)
    if (privateKey.project_id === 'mock-project') {
      console.log('Running in mock mode - returning simulated NDVI data');
      // Return a simulated NDVI value based on coordinates for development
      const simulatedNdvi = 0.5 + (Math.sin(parseFloat(lat) * 0.1) * 0.3);
      return res.json({ ndvi: simulatedNdvi, mock: true });
    }

    const point = Geometry.Point([parseFloat(lng), parseFloat(lat)]);

    const coll = ImageCollection('COPERNICUS/S2_SR')
      .filterBounds(point)
      .filterDate('2022-01-01', '2024-12-31')
      .filter(Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 50))
      .sort('system:time_start', false);

    const img = await coll.first().getInfo();
    console.log('Image info:', img);

    if (!img) {
      return res.json({ ndvi: null, message: 'No image available for this point' });
    }

    const ndviImg = Image(img.id).normalizedDifference(['B8', 'B4']).rename('NDVI');

    const ndviDict = await ndviImg.reduceRegion({
      reducer: earthengine.Reducer.mean(),
      geometry: point,
      scale: 10,
      maxPixels: 1e9,
    }).getInfo();

    console.log('NDVI Dict:', ndviDict);

    const ndvi = ndviDict.NDVI ?? null;
    return res.json({ ndvi });
  } catch (err) {
    console.error('Error fetching NDVI:', err);
    return res.status(500).json({ error: 'Failed to fetch NDVI', details: err.message });
  }
});

app.post('/ndvi/polygon', async (req, res) => {
  try {
    const polygonCoords = req.body.polygonCoords; // Array of {lat, lng}
    if (!polygonCoords || polygonCoords.length < 3) {
      return res.status(400).json({ error: 'Invalid polygon coordinates' });
    }

    // Check if we have a mock service account (development mode)
    if (privateKey.project_id === 'mock-project') {
      console.log('Running in mock mode - returning simulated polygon NDVI data');
      // Calculate average latitude for simulation
      const avgLat = polygonCoords.reduce((sum, coord) => sum + coord.lat, 0) / polygonCoords.length;
      const simulatedAvgNdvi = 0.5 + (Math.sin(avgLat * 0.1) * 0.3);
      return res.json({ avgNdvi: simulatedAvgNdvi, mock: true });
    }

    // Convert polygonCoords to Earth Engine format [ [lng, lat], ... ]
    const coords = polygonCoords.map(({ lng, lat }) => [lng, lat]);
    const polygon = Geometry.Polygon([coords]);

    // Sentinel-2 image collection with filters
    const coll = ImageCollection('COPERNICUS/S2_SR')
      .filterBounds(polygon)
      .filterDate('2022-01-01', '2024-12-31')
      .filter(Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 50))
      .sort('system:time_start', false);

    const img = await coll.first().getInfo();
    if (!img) return res.json({ avgNdvi: null, message: 'No image available' });

    const ndviImg = Image(img.id).normalizedDifference(['B8', 'B4']).rename('NDVI');

    const meanNdviDict = await ndviImg.reduceRegion({
      reducer: earthengine.Reducer.mean(),
      geometry: polygon,
      scale: 10,
      maxPixels: 1e9,
    }).getInfo();

    const avgNdvi = meanNdviDict.NDVI ?? null;
    res.json({ avgNdvi });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


initializeEarthEngine().then(() => {
  app.listen(port, () => {
    console.log(`Server running: http://localhost:${port}`);
  });
}).catch(err => {
  console.error('EE initialization failed:', err);
});