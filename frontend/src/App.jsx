import "./App.css";
import "./Styles/Global.css";
import {
  BrowserRouter as Router,
  Routes,
  Route,
} from "react-router-dom";
import HomePage from "./Pages/HomePage.jsx";
import LandingPage from "./Pages/LandingPage.jsx";
import SignupPage from "./Pages/SignupPage.jsx";
import LoginPage from "./Pages/LoginPage.jsx";
import ProfilePage from "./Pages/ProfilePage.jsx";
import { MarketplacePage } from "./Pages/MarketplacePage.jsx";
import { CommunityPage } from "./Pages/CommunityPage.jsx";
import CartPage from "./Pages/CartPage.jsx";
import MapPage from "./Pages/MapPage.jsx";
import DiseaseDetectionPage from "./Pages/DiseaseDetectionPage.jsx";
import YieldPredictionPage from "./Pages/YieldPredictionPage.jsx";
import SoilPhPage from "./Pages/SoilPhPage.jsx";
import WeatherIrrigationPage from "./Pages/WeatherIrrigationPage.jsx";
import GovernmentSchemesPage from "./Pages/GovernmentSchemesPage.jsx";
import Chatbot from "../../chatbot/chatpage.jsx";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/map" element={<MapPage />} />
        <Route path="/landingpage" element={<LandingPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/marketplace" element={<MarketplacePage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/community" element={<CommunityPage />} />
        <Route path="/update" element={<ProfilePage />} />
        {/* ML Prediction Routes */}
        <Route path="/disease-detection" element={<DiseaseDetectionPage />} />
        <Route path="/yield-prediction" element={<YieldPredictionPage />} />
        <Route path="/soil-ph" element={<SoilPhPage />} />
        {/* Additional Feature Routes */}
        <Route path="/weather" element={<WeatherIrrigationPage />} />
        <Route path="/schemes" element={<GovernmentSchemesPage />} />
      </Routes>
    </Router>
  );
}

export default App;
