from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np

app = Flask(__name__)
CORS(app)

def predict_ph_from_rgb(rgb):
    """Simple pH prediction based on RGB values from litmus paper"""
    r, g, b = rgb
    
    # Simple pH estimation based on color analysis
    # This is a simplified model - in reality, you'd need more sophisticated analysis
    
    # Calculate color intensity and ratios
    total_intensity = r + g + b
    
    if total_intensity == 0:
        return 7.0  # Neutral if no color detected
    
    # Calculate color ratios
    r_ratio = r / total_intensity
    g_ratio = g / total_intensity
    b_ratio = b / total_intensity
    
    # Simple pH estimation based on color characteristics
    # Red dominance suggests acidic (lower pH)
    # Blue dominance suggests alkaline (higher pH)
    # Green dominance suggests neutral
    
    if r_ratio > 0.4:  # Red dominant - acidic
        ph = 4.0 + (r_ratio - 0.4) * 10  # pH 4-6 range
    elif b_ratio > 0.4:  # Blue dominant - alkaline
        ph = 8.0 + (b_ratio - 0.4) * 5   # pH 8-10 range
    else:  # Green dominant or mixed - neutral
        ph = 6.5 + (g_ratio - 0.3) * 3   # pH 6-8 range
    
    # Ensure pH is within reasonable bounds
    ph = max(3.0, min(11.0, ph))
    
    return round(ph, 2)

@app.route('/get-ph', methods=['POST'])
def get_ph():
    try:
        data = request.get_json()
        rgb = data.get('rgb')
        
        if not rgb or len(rgb) != 3:
            return jsonify({'error': 'Invalid RGB input. Expected [R, G, B] array.'}), 400
        
        # Ensure RGB values are within valid range
        rgb = [max(0, min(255, int(x))) for x in rgb]
        
        ph_value = predict_ph_from_rgb(rgb)
        
        return jsonify({'ph': ph_value})
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/')
def home():
    return "Simple Soil pH Analysis API running. Use /get-ph for POST requests with RGB values."

if __name__ == '__main__':
    app.run(debug=True, port=4000)
