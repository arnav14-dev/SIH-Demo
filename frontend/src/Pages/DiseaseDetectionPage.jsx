import React, { useState } from 'react';
import { Navbar } from '../components/navbar';
import { Footer } from '../components/footer';
import '../Styles/DiseaseDetectionPage.css';

const DiseaseDetectionPage = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setSelectedFile(file);
    setResult(null);
    
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreview(e.target.result);
      };
      reader.readAsDataURL(file);
    } else {
      setPreview(null);
    }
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
      const response = await fetch('http://localhost:5003/predict', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Error: ${response.statusText}`);
      }
      const data = await response.json();
      setResult(data);
    } catch (err) {
      alert(`Prediction failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="page-container">
        <div className="disease-detection-container">
          <div className="disease-detection-header">
            <h1>🌱 Plant Disease Detection</h1>
            <p>Upload an image of your plant to identify diseases and get treatment recommendations</p>
          </div>

          <div className="disease-detection-content">
            <div className="upload-section">
              <form onSubmit={handleSubmit} className="upload-form">
                <div className="file-upload-area">
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handleFileChange}
                    id="file-upload"
                    className="file-input"
                  />
                  <label htmlFor="file-upload" className="file-upload-label">
                    {selectedFile ? selectedFile.name : 'Choose Image File'}
                  </label>
                </div>
                
                {preview && (
                  <div className="image-preview">
                    <img src={preview} alt="Preview" />
                  </div>
                )}

                <button 
                  type="submit" 
                  disabled={loading || !selectedFile}
                  className="predict-button"
                >
                  {loading ? '🔍 Analyzing...' : '🔍 Predict Disease'}
                </button>
              </form>
            </div>

            {result && (
              <div className="result-section">
                <h3>📊 Analysis Results</h3>
                <div className="result-card">
                  <div className="result-item">
                    <span className="result-label">Prediction:</span>
                    <span className="result-value">{result.prediction}</span>
                  </div>
                  <div className="result-item">
                    <span className="result-label">Crop:</span>
                    <span className="result-value">{result.crop}</span>
                  </div>
                  <div className="result-item">
                    <span className="result-label">Disease:</span>
                    <span className="result-value">{result.disease}</span>
                  </div>
                  <div className="result-item">
                    <span className="result-label">Prevention:</span>
                    <span className="result-value">{result.prevention || 'No prevention info available'}</span>
                  </div>
                  <div className="result-item">
                    <span className="result-label">Additional Info:</span>
                    <span className="result-value">{result.info || 'No additional information available'}</span>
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

export default DiseaseDetectionPage;
