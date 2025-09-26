import React, { useState, useRef } from "react";
import { Navbar } from '../components/navbar';
import { Footer } from '../components/footer';
import '../Styles/SoilPhPage.css';

const SoilPhPage = () => {
  const [meanRGB, setMeanRGB] = useState(null);
  const [ph, setPh] = useState(null);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(null);
  const canvasRef = useRef(null);

  const handleFileChange = (e) => {
    let file = e.target.files[0];
    if (!file) return;

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target.result);
    };
    reader.readAsDataURL(file);

    let img = new Image();
    img.onload = () => {
      let canvas = canvasRef.current;
      let ctx = canvas.getContext("2d");
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      // Check if OpenCV is available
      if (window.cv) {
        let src = window.cv.imread(canvas);
        let mean = window.cv.mean(src); // [B, G, R, alpha]
        let rgb = [Math.round(mean[2]), Math.round(mean[1]), Math.round(mean[0])];
        setMeanRGB(rgb);
        src.delete();
      } else {
        // Fallback: simple RGB calculation
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        let r = 0, g = 0, b = 0;
        const pixelCount = data.length / 4;
        
        for (let i = 0; i < data.length; i += 4) {
          r += data[i];
          g += data[i + 1];
          b += data[i + 2];
        }
        
        const avgR = Math.round(r / pixelCount);
        const avgG = Math.round(g / pixelCount);
        const avgB = Math.round(b / pixelCount);
        
        setMeanRGB([avgR, avgG, avgB]);
      }
    };
    img.src = URL.createObjectURL(file);
  };

  const sendToBackend = async () => {
    if (!meanRGB) {
      alert("Please upload an image first!");
      return;
    }
    
    setLoading(true);
    try {
      let res = await fetch("http://localhost:4000/get-ph", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rgb: meanRGB }),
      });
      let data = await res.json();
      setPh(data.ph);
    } catch (error) {
      alert("Error calculating pH: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="page-container">
        <div className="soil-ph-container">
          <div className="soil-ph-header">
            <h1>🧪 Soil pH Analysis</h1>
            <p>Upload an image of litmus paper to determine soil pH levels</p>
          </div>

          <div className="soil-ph-content">
            <div className="upload-section">
              <div className="file-upload-area">
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleFileChange}
                  id="ph-file-upload"
                  className="file-input"
                />
                <label htmlFor="ph-file-upload" className="file-upload-label">
                  Choose Litmus Paper Image
                </label>
              </div>

              {preview && (
                <div className="image-preview">
                  <img src={preview} alt="Litmus Paper Preview" />
                </div>
              )}

              <canvas ref={canvasRef} style={{ display: 'none' }}></canvas>

              {meanRGB && (
                <div className="rgb-info">
                  <p><strong>Detected RGB Values:</strong> ({meanRGB[0]}, {meanRGB[1]}, {meanRGB[2]})</p>
                </div>
              )}

              <button 
                onClick={sendToBackend} 
                disabled={!meanRGB || loading}
                className="analyze-button"
              >
                {loading ? '🔬 Analyzing...' : '🔬 Analyze pH'}
              </button>
            </div>

            {ph !== null && (
              <div className="ph-result">
                <h3>📊 pH Analysis Result</h3>
                <div className="result-card">
                  <div className="ph-value">
                    <span className="ph-label">Predicted pH:</span>
                    <span className="ph-number">{ph}</span>
                  </div>
                  <div className="ph-interpretation">
                    <p>
                      {ph < 6.5 ? '🔴 Acidic soil - Consider adding lime' :
                       ph > 7.5 ? '🔵 Alkaline soil - Consider adding sulfur' :
                       '🟢 Neutral soil - Good for most crops'}
                    </p>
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

export default SoilPhPage;
