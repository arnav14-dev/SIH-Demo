import React, { useState } from 'react';

export function YieldPredict() {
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
      const response = await fetch('http://localhost:5001/predict-yield', {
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

  return (
    <div style={{ maxWidth: 400, margin: 'auto', padding: 20 }}>
      <h2>Yield Prediction</h2>
      <form onSubmit={handleSubmit}>
        <input name="State_Name" onChange={handleChange} placeholder="State Name" required />
        <input name="District_Name" onChange={handleChange} placeholder="District Name" required />
        <input name="Area" type="number" onChange={handleChange} placeholder="Area (hectares)" required />
        <input name="Season" onChange={handleChange} placeholder="Season" required />
        <input name="Crop" onChange={handleChange} placeholder="Crop Type" required />
        <input name="Crop_Year" type="number" onChange={handleChange} placeholder="Crop Year" required />
        <button type="submit" disabled={loading}>
          {loading ? 'Predicting...' : 'Predict'}
        </button>
      </form>
      {prediction !== null && (
        <div style={{ marginTop: 20 }}>
          <strong>Predicted Yield:</strong> {prediction}
        </div>
      )}
    </div>
  );
}
