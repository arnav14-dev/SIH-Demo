import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../Styles/Homepage.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChartLine,
  faStore,
  faUsers,
  faBug,
  faMicrophoneAlt,
  faCloudSunRain,
  faUmbrella,
  faInfoCircle,
  faWater,
  faSun,
  faCloud,
  faSnowflake,
  faSmog,
} from "@fortawesome/free-solid-svg-icons";
import { Navbar } from "../components/navbar";
import { Toaster } from "react-hot-toast";
import { Footer } from "../components/footer";
import { useLanguage } from "../stores/useLanguage";
import { MapContainer } from "../components/mapContainer.jsx";

const translations = {
  Eng: {
    weatherInsights: "WEATHER INSIGHTS",
    smartIrrigation: "SMART IRRIGATION",
    soilPhLevel: "SOIL PH LEVEL",
    uploadLitmusPaper: "Upload Litmus Paper Image",
    cropSpecificPhGuide: "Crop-specific pH Guide",
    ourFeatures: "Our Features",
    irrigationStatus: "IRRIGATION STATUS",
    // Card content translations
    ndviValue: "NDVI value",
    ndviDescription: "NDVI shows how healthy crops are by checking how much red and near-infrared light the plants reflect. Higher values (close to +1) mean greener, healthier fields, while low or negative values mean weak crops, dry soil, or no plants. Farmers use it to decide on watering, fertilizers, and to track crop growth.",
    getNdviValue: "Get NDVI value of Your Field",
    diseaseDetection: "🌱 Disease Detection",
    diseaseDescription: "Upload plant images to identify diseases and get treatment recommendations",
    detectPlantDiseases: "Detect Plant Diseases",
    yieldPrediction: "📈 Yield Prediction",
    yieldDescription: "Predict crop yields based on location, season, and crop type",
    predictCropYield: "Predict Crop Yield",
    soilAnalysis: "🧪 Soil Analysis",
    soilDescription: "Analyze soil pH levels using litmus paper images",
    analyzeSoilPh: "Analyze Soil pH",
    // Weather details
    humidity: "Humidity",
    chanceOfRain: "Chance of Rain",
    wind: "Wind",
    features: [
      {
        icon: faChartLine,
        title: "Yield Prediction & Smart Recommendations",
        description:
          "Get AI-powered yield predictions and discover the best crops for your land based on soil conditions and climate.",
        ctaText: "Analyze My Land",
      },
      {
        icon: faStore,
        title: "Farmer-to-Consumer Marketplace",
        description:
          "Sell your produce directly to consumers without middlemen. Get better prices and connect with buyers.",
        ctaText: "Explore Marketplace",
      },
      {
        icon: faUsers,
        title: "Community & Farmer Network",
        description:
          "Join discussions with fellow farmers. Share knowledge, ask questions, and learn from experienced agriculturists.",
        ctaText: "Join the Community",
      },
      {
        icon: faBug,
        title: "Pest & Disease Detection",
        description:
          "Upload images of your crops to instantly identify pests and diseases. Get treatment recommendations.",
        ctaText: "Scan My Crop",
      },
      {
        icon: faMicrophoneAlt,
        title: "Multilingual Voice & Chat Support",
        description:
          "Ask questions in your language using voice or text. Get instant answers to all your farming queries.",
        ctaText: "Talk to AI",
      },
      {
        icon: faCloudSunRain,
        title: "Smart Irrigation, Fertilizer & Weather Insights",
        description:
          "Monitor soil moisture, get fertilizer recommendations, and stay updated with real-time weather forecasts.",
        ctaText: "Monitor My Farm",
      },
    ],
  },
  Mar: {
    weatherInsights: "हवामान माहिती",
    smartIrrigation: "स्मार्ट सिंचन",
    soilPhLevel: "माती पीएच पातळी",
    uploadLitmusPaper: "लिटमस पेपर प्रतिमा अपलोड करा",
    cropSpecificPhGuide: "पीक-विशिष्ट पीएच मार्गदर्शक",
    ourFeatures: "आमच्या वैशिष्ट्ये",
    irrigationStatus: "सिंचन स्थिती",
    // Card content translations
    ndviValue: "NDVI मूल्य",
    ndviDescription: "NDVI वनस्पती किती निरोगी आहेत हे दर्शविते. उच्च मूल्ये (१च्या जवळ) हरभरी, निरोगी शेते दर्शविते, तर कमी किंवा नकारात्मक मूल्ये कमकुवत पीक, कोरडी माती किंवा झाडे नसलेली जागा दर्शविते.",
    getNdviValue: "आपल्या शेताचे NDVI मूल्य मिळवा",
    diseaseDetection: "🌱 रोग शोधन",
    diseaseDescription: "रोग ओळखण्यासाठी आणि उपचार शिफारशी मिळवण्यासाठी वनस्पतींच्या प्रतिमा अपलोड करा",
    detectPlantDiseases: "वनस्पती रोग शोधा",
    yieldPrediction: "📈 उत्पादन अंदाज",
    yieldDescription: "स्थान, हंगाम आणि पिकाच्या प्रकारावर आधारित पीक उत्पादनाचा अंदाज लावा",
    predictCropYield: "पीक उत्पादनाचा अंदाज लावा",
    soilAnalysis: "🧪 माती विश्लेषण",
    soilDescription: "लिटमस पेपर प्रतिमा वापरून माती pH पातळी विश्लेषण करा",
    analyzeSoilPh: "माती pH विश्लेषण करा",
    // Weather details
    humidity: "आर्द्रता",
    chanceOfRain: "पाऊसाची शक्यता",
    wind: "वारा",
    features: [
      {
        icon: faChartLine,
        title: "उत्पन्न अंदाज आणि स्मार्ट शिफारशी",
        description:
          "AI-द्वारे उत्पन्न अंदाज घ्या आणि माती आणि हवामानावर आधारित आपल्या जमिनीसाठी सर्वोत्तम पीक शोधा.",
        ctaText: "माझी जमीन विश्लेषित करा",
      },
      {
        icon: faStore,
        title: "शेतकरी ते ग्राहक बाजारपेठ",
        description:
          "मध्यस्थांशिवाय थेट ग्राहकांना आपला माल विका. चांगले दर मिळवा आणि खरेदीदारांशी संपर्क साधा.",
        ctaText: "बाजारपेठ तपासा",
      },
      {
        icon: faUsers,
        title: "समुदाय आणि शेतकरी नेटवर्क",
        description:
          "इतर शेतकऱ्यांशी चर्चा करा. ज्ञान शेरा, प्रश्न विचारा आणि अनुभवी शेतकऱ्यांकडून शिका.",
        ctaText: "समुदायात सामील व्हा",
      },
      {
        icon: faBug,
        title: "किटक आणि रोग शोधन",
        description:
          "आपल्या पिकांच्या प्रतिमा अपलोड करा आणि लगेच किटक आणि रोग ओळखा. उपचार शिफारशी मिळवा.",
        ctaText: "माझे पीक स्कॅन करा",
      },
      {
        icon: faMicrophoneAlt,
        title: "बहुभाषिक व्हॉइस आणि चॅट सपोर्ट",
        description:
          "आपल्या भाषेत व्हॉइस किंवा टेक्स्ट द्वारे प्रश्न विचारा. शेती संबंधित सर्व क्वेरींची लगेच उत्तरे मिळवा.",
        ctaText: "AI शी बोला",
      },
      {
        icon: faCloudSunRain,
        title: "स्मार्ट सिंचन, खत आणि हवामान अंतर्दृष्टी",
        description:
          "माती ओलावा मॉनिटर करा, खत शिफारशी घ्या आणि रीयल-टाइम हवामान पूर्वानुमान अपडेट्स मिळवा.",
        ctaText: "माझे शेत मॉनिटर करा",
      },
    ],
  },
};

const getWeatherIcon = (weatherId) => {
  if (weatherId >= 200 && weatherId < 300) return faCloudSunRain; // Thunderstorm
  if (weatherId >= 300 && weatherId < 500) return faCloudSunRain; // Drizzle
  if (weatherId >= 500 && weatherId < 600) return faUmbrella; // Rain
  if (weatherId >= 600 && weatherId < 700) return faSnowflake; // Snow
  if (weatherId >= 700 && weatherId < 800) return faSmog; // Atmosphere
  if (weatherId === 800) return faSun; // Clear
  return faCloud; // Clouds
};

const getDayName = (timestamp) => {
  const date = new Date(timestamp * 1000);
  return date.toLocaleDateString("en-US", { weekday: "short" });
};

const API_KEY = "e5ef05c6820508453e04a11b7702f570";

const fetchWeatherData = async (
  authUser,
  setWeatherData,
  setIsLoading,
  setError
) => {
  try {
    setIsLoading(true);

    const location =
      authUser?.district && authUser?.state
        ? `${authUser.district}, ${authUser.state}`
        : "Delhi, India"; // Default location

    const forecastResponse = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(
        location
      )}&units=metric&appid=${API_KEY}`
    );

    if (!forecastResponse.ok) {
      throw new Error("Failed to fetch weather data");
    }

    const forecastData = await forecastResponse.json();
    const currentWeatherItem = forecastData.list[0];

    const current = {
      temperature: Math.round(currentWeatherItem.main.temp),
      humidity: currentWeatherItem.main.humidity,
      precipitation: currentWeatherItem.pop
        ? Math.round(currentWeatherItem.pop * 100)
        : 0,
      windSpeed: Math.round(currentWeatherItem.wind.speed),
      icon: getWeatherIcon(currentWeatherItem.weather[0].id),
    };

    const dailyForecasts = [];
    const today = new Date().getDate();
    const processedDays = new Set();

    forecastData.list.forEach((item) => {
      const date = new Date(item.dt * 1000);
      const day = date.getDate();
      if (day === today) return;

      if (!processedDays.has(day)) {
        processedDays.add(day);
        dailyForecasts.push({
          day: getDayName(item.dt),
          icon: getWeatherIcon(item.weather[0].id),
          temp: Math.round(item.main.temp),
        });
      }
    });

    const forecasts = dailyForecasts.slice(0, 4);
    forecasts.unshift({
      day: "Today",
      icon: current.icon,
      temp: current.temperature,
    });

    setWeatherData({
      temperature: current.temperature,
      humidity: current.humidity,
      precipitation: current.precipitation,
      windSpeed: current.windSpeed,
      forecast: forecasts,
    });

    setIsLoading(false);
  } catch (err) {
    console.error("Error fetching weather data:", err);
    setError(err.message);
    setIsLoading(false);
  }
};

const Homepage = ({ authUser }) => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const t = translations[language] || translations.Eng;

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [weatherData, setWeatherData] = useState({
    temperature: 0,
    humidity: 0,
    precipitation: 0,
    windSpeed: 0,
    forecast: [],
  });

  useEffect(() => {
    fetchWeatherData(authUser, setWeatherData, setIsLoading, setError);
  }, [authUser]);

  const setColor = (temp) => {
    return temp > 35 ? "#e13019" : "black";
  };

  return (
    <div className="homepage">
      <Navbar />

      <section className="dashboard-section">
        <div className="dashboard-grid">
          {/* Weather Insights */}
          <div className="dashboard-card weather-insights">
            <h3>{t.weatherInsights}</h3>
            <div className="weather-content">
              <div className="weather-main">
                <div className="weather-icon">
                  {isLoading ? (
                    <span>Loading...</span>
                  ) : error ? (
                    <span>Error: {error}</span>
                  ) : (
                    <FontAwesomeIcon
                      icon={
                        weatherData.forecast && weatherData.forecast.length > 0
                          ? weatherData.forecast[0].icon
                          : faCloudSunRain
                      }
                    />
                  )}
                </div>
                <div
                  className="temperature"
                  style={{ color: setColor(weatherData.temperature) }}
                >
                  <span>{weatherData.temperature}°C</span>
                </div>
              </div>
              <div className="weather-details">
                <div className="weather-detail">
                  <FontAwesomeIcon icon={faWater} />
                  <span>{weatherData.humidity}% {t.humidity}</span>
                </div>
                <div className="weather-detail">
                  <FontAwesomeIcon icon={faUmbrella} />
                  <span>{weatherData.precipitation}% {t.chanceOfRain}</span>
                </div>
                <div className="weather-detail">
                  <FontAwesomeIcon icon={faInfoCircle} />
                  <span>{t.wind}: {weatherData.windSpeed} km/h</span>
                </div>
              </div>
              {weatherData.forecast && weatherData.forecast.length > 0 && (
                <div className="weather-forecast">
                  {weatherData.forecast.map((day, index) => (
                    <div key={index} className="forecast-day">
                      <div className="day-name">{day.day}</div>
                      <FontAwesomeIcon icon={day.icon} />
                      <div className="day-temp">{day.temp}°C</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Smart Irrigation */}
          <div
            className="dashboard-card irrigation-card"
            onClick={() => navigate("/map")}
            style={{ cursor: "pointer" }}
          >
            <h3>{t.ndviValue}</h3>
            <p>{t.ndviDescription}</p>
            <button type="submit" className="cta-button">{t.getNdviValue}</button>
          </div>

          {/* ML Prediction Cards */}
          <div className="dashboard-card soil-ph-card">
            <h3>{t.diseaseDetection}</h3>
            <p>{t.diseaseDescription}</p>
            <button className="cta-button" onClick={() => window.location.href = '/disease-detection'}>
              {t.detectPlantDiseases}
            </button>
          </div>

          {/* Centered row for Yield Prediction and Soil Analysis */}
          <div className="ml-center-row">
            <div className="dashboard-card soil-ph-card">
              <h3>{t.yieldPrediction}</h3>
              <p>{t.yieldDescription}</p>
              <button className="cta-button" onClick={() => window.location.href = '/yield-prediction'}>
                {t.predictCropYield}
              </button>
            </div>
            
            <div className="dashboard-card soil-ph-card">
              <h3>{t.soilAnalysis}</h3>
              <p>{t.soilDescription}</p>
              <button className="cta-button" onClick={() => window.location.href = '/soil-ph'}>
                {t.analyzeSoilPh}
              </button>
            </div>
          </div>

          {/* Features Section */}
          <section
            className="Homepage-feature-card"
            style={{ gridColumn: "1 / -1" }}
          >
            <h2>{t.ourFeatures}</h2>
            <div className="features-grid">
              {t.features.map((feature, index) => (
                <div key={index} className="feature-card">
                  <div className="feature-icon">
                    <FontAwesomeIcon icon={feature.icon} />
                  </div>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                  <button
                    className="cta-button"
                    onClick={() => {
                      if (
                        feature.title === "Farmer-to-Consumer Marketplace" ||
                        feature.title === "शेतकरी ते ग्राहक बाजारपेठ"
                      ) {
                        navigate("/marketplace");
                      }
                    }}
                  >
                    {feature.ctaText}
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      </section>

      <Footer />
      <Toaster position="top-center" />
    </div>
  );
};

export default Homepage;