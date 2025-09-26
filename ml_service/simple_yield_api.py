from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import numpy as np

app = Flask(__name__)
CORS(app)

# Simple yield prediction based on basic rules
def predict_yield_simple(data):
    """Simple yield prediction based on basic agricultural rules"""
    state = data.get('State_Name', '').lower()
    district = data.get('District_Name', '').lower()
    area = float(data.get('Area', 0))
    season = data.get('Season', '').lower()
    crop = data.get('Crop', '').lower()
    year = int(data.get('Crop_Year', 2023))
    
    # Base yield per hectare (in quintals)
    base_yields = {
        'rice': 25,
        'wheat': 30,
        'maize': 20,
        'sugarcane': 80,
        'cotton': 15,
        'soybean': 12,
        'potato': 200,
        'tomato': 300
    }
    
    # Get base yield for crop
    base_yield = base_yields.get(crop, 20)
    
    # Season multipliers
    season_multipliers = {
        'kharif': 1.0,
        'rabi': 1.1,
        'summer': 0.9,
        'winter': 1.05
    }
    
    # Apply season multiplier
    season_mult = season_multipliers.get(season, 1.0)
    
    # State-specific adjustments
    state_multipliers = {
        'maharashtra': 1.1,
        'punjab': 1.2,
        'haryana': 1.15,
        'uttar pradesh': 1.05,
        'west bengal': 1.0,
        'tamil nadu': 1.0,
        'karnataka': 0.95,
        'gujarat': 1.0
    }
    
    state_mult = state_multipliers.get(state, 1.0)
    
    # Year adjustment (assuming slight improvement over time)
    year_factor = 1 + (year - 2020) * 0.02
    
    # Calculate final yield
    predicted_yield = base_yield * season_mult * state_mult * year_factor
    
    # Add some randomness for realism (±10%)
    import random
    variation = random.uniform(0.9, 1.1)
    predicted_yield *= variation
    
    return max(0, predicted_yield)

@app.route('/predict-yield', methods=['POST'])
def predict_yield():
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['State_Name', 'District_Name', 'Area', 'Season', 'Crop', 'Crop_Year']
        for field in required_fields:
            if field not in data or not data[field]:
                return jsonify({'error': f'Missing required field: {field}'}), 400
        
        prediction = predict_yield_simple(data)
        return jsonify({"predicted_yield": round(prediction, 2)})
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/')
def home():
    return "Simple Yield Prediction API running. Use /predict-yield for POST requests."

if __name__ == '__main__':
    app.run(debug=True, port=5002)
