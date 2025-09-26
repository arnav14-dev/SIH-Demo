import React, { useState } from 'react';
import { Navbar } from '../components/navbar';
import { Footer } from '../components/footer';
import '../Styles/YieldPredictionPage.css';

const YieldPredictionPage = () => {
  const [formData, setFormData] = useState({
    State_Name: '',
    District_Name: '',
    Area: '',
    Season: '',
    Crop: '',
    Crop_Year: ''
  });
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState(null);

  const handleChange = (e) => {
    setFormData({...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setPrediction(null);

    try {
      const response = await fetch('http://localhost:5002/predict-yield', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          State_Name: formData.State_Name,
          District_Name: formData.District_Name,
          Area: parseFloat(formData.Area),
          Season: formData.Season,
          Crop: formData.Crop,
          Crop_Year: parseInt(formData.Crop_Year, 10)
        }),
      });

      if (!response.ok) {
        throw new Error(`Error: ${response.statusText}`);
      }

      const data = await response.json();
      setPrediction(data.predicted_yield);
    } catch (error) {
      alert('Prediction failed: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const seasons = ['Kharif', 'Rabi', 'Summer', 'Winter'];
  const crops = ['Rice', 'Wheat', 'Maize', 'Sugarcane', 'Cotton', 'Soybean', 'Potato', 'Tomato'];

  return (
    <>
      <Navbar />
      <div className="page-container">
        <div className="yield-prediction-container">
          <div className="yield-prediction-header">
            <h1>📈 Crop Yield Prediction</h1>
            <p>Enter your farming details to predict crop yield and optimize your harvest</p>
          </div>

          <div className="yield-prediction-content">
            <form onSubmit={handleSubmit} className="yield-form">
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="State_Name">State Name</label>
                  <input
                    id="State_Name"
                    name="State_Name"
                    value={formData.State_Name}
                    onChange={handleChange}
                    placeholder="Enter state name"
                    required
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="District_Name">District Name</label>
                  <input
                    id="District_Name"
                    name="District_Name"
                    value={formData.District_Name}
                    onChange={handleChange}
                    placeholder="Enter district name"
                    required
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="Area">Area (Hectares)</label>
                  <input
                    id="Area"
                    name="Area"
                    type="number"
                    value={formData.Area}
                    onChange={handleChange}
                    placeholder="Enter area in hectares"
                    required
                    className="form-input"
                    min="0"
                    step="0.01"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="Season">Season</label>
                  <select
                    id="Season"
                    name="Season"
                    value={formData.Season}
                    onChange={handleChange}
                    required
                    className="form-select"
                  >
                    <option value="">Select Season</option>
                    {seasons.map(season => (
                      <option key={season} value={season}>{season}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="Crop">Crop Type</label>
                  <select
                    id="Crop"
                    name="Crop"
                    value={formData.Crop}
                    onChange={handleChange}
                    required
                    className="form-select"
                  >
                    <option value="">Select Crop</option>
                    {crops.map(crop => (
                      <option key={crop} value={crop}>{crop}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="Crop_Year">Crop Year</label>
                  <input
                    id="Crop_Year"
                    name="Crop_Year"
                    type="number"
                    value={formData.Crop_Year}
                    onChange={handleChange}
                    placeholder="Enter crop year"
                    required
                    className="form-input"
                    min="2000"
                    max="2030"
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="predict-button"
              >
                {loading ? '🔮 Predicting...' : '🔮 Predict Yield'}
              </button>
            </form>

            {prediction !== null && (
              <div className="prediction-result">
                <h3>📊 Prediction Result</h3>
                <div className="result-card">
                  <div className="prediction-value">
                    <span className="prediction-label">Predicted Yield:</span>
                    <span className="prediction-number">{prediction.toFixed(2)}</span>
                    <span className="prediction-unit">quintals/hectare</span>
                  </div>
                  <div className="prediction-details">
                    <p>Based on your input parameters, this is the estimated yield for your crop.</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default YieldPredictionPage;
