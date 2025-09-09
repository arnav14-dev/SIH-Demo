import React, { useState } from 'react';

export function ImageUploadPredict() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [result, setResult] = useState(null); // store whole response object
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
    setResult(null);  // Clear previous result on new file
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      alert('Please select an image file');
      return;
    }
    setLoading(true);
    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const response = await fetch('http://localhost:5000/predict', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Error: ${response.statusText}`);
      }
      const data = await response.json();
      setResult(data);  // Store the complete response object
    } catch (err) {
      alert(`Prediction failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: 'auto', padding: 20 }}>
      <h2>Upload an image to predict</h2>
      <form onSubmit={handleSubmit}>
        <input type="file" accept="image/*" onChange={handleFileChange} />
        <br /><br />
        <button type="submit" disabled={loading}>
          {loading ? 'Predicting...' : 'Predict'}
        </button>
      </form>

      {result && (
        <div style={{ marginTop: 20 }}>
          <p><strong>Prediction:</strong> {result.prediction}</p>
          <p><strong>Crop:</strong> {result.crop}</p>
          <p><strong>Disease:</strong> {result.disease}</p>
          <p><strong>Prevention:</strong> {result.prevention || 'No prevention info available'}</p>
          <p><strong>Info:</strong> {result.info || 'No additional information available'}</p>
        </div>
      )}
    </div>
  );
}