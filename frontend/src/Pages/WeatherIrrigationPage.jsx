import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faCloudSunRain, 
  faThermometerHalf, 
  faTint, 
  faWind, 
  faSun, 
  faCloud, 
  faCloudRain,
  faSnowflake,
  faBolt,
  faEye,
  faEyeSlash,
  faPlay,
  faPause,
  faStop
} from '@fortawesome/free-solid-svg-icons';
import { Navbar } from '../components/navbar';
import { Footer } from '../components/footer';
import '../Styles/WeatherIrrigationPage.css';

const WeatherIrrigationPage = () => {
  const [weatherData, setWeatherData] = useState({
    temperature: 28,
    humidity: 65,
    windSpeed: 12,
    precipitation: 0,
    condition: 'Partly Cloudy',
    forecast: [
      { day: 'Today', temp: 28, condition: 'Partly Cloudy', icon: faCloudSunRain },
      { day: 'Tomorrow', temp: 32, condition: 'Sunny', icon: faSun },
      { day: 'Wed', temp: 26, condition: 'Rainy', icon: faCloudRain },
      { day: 'Thu', temp: 24, condition: 'Cloudy', icon: faCloud }
    ]
  });

  const [irrigationData, setIrrigationData] = useState({
    status: 'Active',
    schedule: 'Every 6 hours',
    nextWatering: '2 hours 30 minutes',
    soilMoisture: 45,
    waterLevel: 78,
    isAutoMode: true
  });

  const [sensorData, setSensorData] = useState({
    soilTemperature: 22,
    soilPh: 6.8,
    lightIntensity: 850,
    airQuality: 'Good'
  });

  const [isIrrigationRunning, setIsIrrigationRunning] = useState(false);

  const getWeatherIcon = (condition) => {
    const conditionLower = condition.toLowerCase();
    if (conditionLower.includes('sunny')) return faSun;
    if (conditionLower.includes('cloudy')) return faCloud;
    if (conditionLower.includes('rainy') || conditionLower.includes('rain')) return faCloudRain;
    if (conditionLower.includes('snow')) return faSnowflake;
    if (conditionLower.includes('storm')) return faBolt;
    return faCloudSunRain;
  };

  const handleIrrigationControl = (action) => {
    if (action === 'start') {
      setIsIrrigationRunning(true);
      setIrrigationData(prev => ({ ...prev, status: 'Running' }));
    } else if (action === 'stop') {
      setIsIrrigationRunning(false);
      setIrrigationData(prev => ({ ...prev, status: 'Stopped' }));
    }
  };

  return (
    <>
      <Navbar />
      <div className="page-container">
        <div className="weather-irrigation-page">
          <div className="page-header">
            <h1>Weather & Irrigation Management</h1>
            <p>Monitor weather conditions and control irrigation systems</p>
          </div>

          <div className="dashboard-grid">
            {/* Weather Overview */}
            <div className="weather-card main-weather">
              <div className="weather-header">
                <h3>Current Weather</h3>
                <div className="weather-icon">
                  <FontAwesomeIcon icon={getWeatherIcon(weatherData.condition)} />
                </div>
              </div>
              <div className="weather-main">
                <div className="temperature">
                  <span className="temp-value">{weatherData.temperature}°C</span>
                  <span className="temp-condition">{weatherData.condition}</span>
                </div>
                <div className="weather-details">
                  <div className="weather-detail">
                    <FontAwesomeIcon icon={faTint} />
                    <span>Humidity: {weatherData.humidity}%</span>
                  </div>
                  <div className="weather-detail">
                    <FontAwesomeIcon icon={faWind} />
                    <span>Wind: {weatherData.windSpeed} km/h</span>
                  </div>
                  <div className="weather-detail">
                    <FontAwesomeIcon icon={faCloudRain} />
                    <span>Precipitation: {weatherData.precipitation}mm</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Irrigation Control */}
            <div className="irrigation-card">
              <div className="card-header">
                <h3>Irrigation System</h3>
                <div className={`status-indicator ${irrigationData.status.toLowerCase()}`}>
                  {irrigationData.status}
                </div>
              </div>
              <div className="irrigation-content">
                <div className="irrigation-stats">
                  <div className="stat">
                    <span className="stat-label">Soil Moisture</span>
                    <span className="stat-value">{irrigationData.soilMoisture}%</span>
                  </div>
                  <div className="stat">
                    <span className="stat-label">Water Level</span>
                    <span className="stat-value">{irrigationData.waterLevel}%</span>
                  </div>
                  <div className="stat">
                    <span className="stat-label">Next Watering</span>
                    <span className="stat-value">{irrigationData.nextWatering}</span>
                  </div>
                </div>
                <div className="irrigation-controls">
                  <button 
                    className={`control-btn ${isIrrigationRunning ? 'stop' : 'start'}`}
                    onClick={() => handleIrrigationControl(isIrrigationRunning ? 'stop' : 'start')}
                  >
                    <FontAwesomeIcon icon={isIrrigationRunning ? faStop : faPlay} />
                    {isIrrigationRunning ? 'Stop Irrigation' : 'Start Irrigation'}
                  </button>
                  <button className="control-btn secondary">
                    <FontAwesomeIcon icon={irrigationData.isAutoMode ? faEye : faEyeSlash} />
                    {irrigationData.isAutoMode ? 'Auto Mode' : 'Manual Mode'}
                  </button>
                </div>
              </div>
            </div>

            {/* Weather Forecast */}
            <div className="forecast-card">
              <h3>5-Day Forecast</h3>
              <div className="forecast-list">
                {weatherData.forecast.map((day, index) => (
                  <div key={index} className="forecast-item">
                    <span className="forecast-day">{day.day}</span>
                    <div className="forecast-icon">
                      <FontAwesomeIcon icon={day.icon} />
                    </div>
                    <span className="forecast-temp">{day.temp}°C</span>
                    <span className="forecast-condition">{day.condition}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Sensor Data */}
            <div className="sensor-card">
              <h3>Environmental Sensors</h3>
              <div className="sensor-grid">
                <div className="sensor-item">
                  <div className="sensor-icon">
                    <FontAwesomeIcon icon={faThermometerHalf} />
                  </div>
                  <div className="sensor-info">
                    <span className="sensor-label">Soil Temperature</span>
                    <span className="sensor-value">{sensorData.soilTemperature}°C</span>
                  </div>
                </div>
                <div className="sensor-item">
                  <div className="sensor-icon">
                    <FontAwesomeIcon icon={faTint} />
                  </div>
                  <div className="sensor-info">
                    <span className="sensor-label">Soil pH</span>
                    <span className="sensor-value">{sensorData.soilPh}</span>
                  </div>
                </div>
                <div className="sensor-item">
                  <div className="sensor-icon">
                    <FontAwesomeIcon icon={faSun} />
                  </div>
                  <div className="sensor-info">
                    <span className="sensor-label">Light Intensity</span>
                    <span className="sensor-value">{sensorData.lightIntensity} lux</span>
                  </div>
                </div>
                <div className="sensor-item">
                  <div className="sensor-icon">
                    <FontAwesomeIcon icon={faCloud} />
                  </div>
                  <div className="sensor-info">
                    <span className="sensor-label">Air Quality</span>
                    <span className="sensor-value">{sensorData.airQuality}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Irrigation Schedule */}
            <div className="schedule-card">
              <h3>Irrigation Schedule</h3>
              <div className="schedule-content">
                <div className="schedule-item">
                  <span className="schedule-time">06:00 AM</span>
                  <span className="schedule-duration">30 minutes</span>
                  <span className="schedule-status active">Active</span>
                </div>
                <div className="schedule-item">
                  <span className="schedule-time">12:00 PM</span>
                  <span className="schedule-duration">20 minutes</span>
                  <span className="schedule-status active">Active</span>
                </div>
                <div className="schedule-item">
                  <span className="schedule-time">06:00 PM</span>
                  <span className="schedule-duration">25 minutes</span>
                  <span className="schedule-status active">Active</span>
                </div>
                <div className="schedule-item">
                  <span className="schedule-time">12:00 AM</span>
                  <span className="schedule-duration">15 minutes</span>
                  <span className="schedule-status inactive">Inactive</span>
                </div>
              </div>
            </div>

            {/* Weather Alerts */}
            <div className="alerts-card">
              <h3>Weather Alerts</h3>
              <div className="alerts-content">
                <div className="alert-item warning">
                  <FontAwesomeIcon icon={faCloudRain} />
                  <span>Heavy rain expected in 2 hours</span>
                </div>
                <div className="alert-item info">
                  <FontAwesomeIcon icon={faThermometerHalf} />
                  <span>Temperature will drop to 18°C tonight</span>
                </div>
                <div className="alert-item success">
                  <FontAwesomeIcon icon={faSun} />
                  <span>Optimal growing conditions tomorrow</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default WeatherIrrigationPage;
