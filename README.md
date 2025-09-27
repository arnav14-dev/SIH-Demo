# Smart India Hackathon - Agricultural Technology Platform

A comprehensive agricultural technology platform built for the Smart India Hackathon, featuring machine learning predictions, marketplace functionality, and community features.

## Project Structure

```
SIH-Demo/
├── backend/                    # Node.js/Express API server
│   ├── src/
│   │   ├── controllers/        # API route handlers
│   │   ├── models/            # Database models
│   │   ├── routes/            # API routes
│   │   ├── middleware/        # Authentication middleware
│   │   └── lib/               # Database and utility functions
│   ├── package.json
│   └── .env                   # Environment variables (create this)
│
├── frontend/                   # Main React application
│   ├── src/
│   │   ├── Pages/             # Application pages
│   │   ├── components/        # Reusable UI components
│   │   ├── stores/            # Zustand state management
│   │   ├── services/          # API services
│   │   ├── Styles/            # CSS styles
│   │   └── utils/             # Utility functions
│   └── package.json
│
├── ml_service/                # Python ML services
│   ├── app_disease_api.py     # Disease detection API
│   ├── model/                 # Pre-trained ML models
│   ├── venv/                  # Python virtual environment
│   └── test_model_*.py        # Model testing scripts
│
├── chatbot/                   # AI chatbot functionality
│   ├── chat.py               # Python chatbot backend
│   └── Chatpage.jsx          # React chatbot interface
│
├── NDVIBackend/              # NDVI data processing service
│   ├── server.js             # NDVI API server
│   ├── service_account.json  # Google Cloud credentials (mock file included)
│   └── package.json
│
├── database_automation/      # Database seeding scripts
│   └── insert_diseases.py    # Disease data insertion
│
└── assets/                   # Project assets
    ├── images/               # Image files
    └── docs/                 # Documentation
```

## Frontend Applications

### Main Application (`/frontend/`)
- **Purpose**: Complete agricultural platform with all features integrated
- **Features**: User authentication, marketplace, community chat, NDVI mapping, sensor data, ML predictions
- **ML Features**: Disease detection, yield prediction, soil pH analysis
- **Tech Stack**: React 19, Vite, Zustand, React Router

## Features

### 🌱 Agricultural Predictions
- **Disease Detection**: Upload plant images for disease identification
- **Yield Prediction**: Predict crop yields based on various parameters
- **Soil pH Analysis**: Analyze soil health and pH levels

### 🛒 Marketplace
- Product listings and bidding system
- Shopping cart functionality
- User reviews and ratings

### 🗺️ Mapping & NDVI
- Interactive maps with NDVI data
- Satellite imagery analysis
- Geographic data visualization

### 💬 Community Features
- AI-powered chatbot
- Community discussions
- User profiles and authentication

## Technology Stack

- **Frontend**: React 19, Vite, Zustand, React Router
- **Backend**: Node.js, Express.js, MongoDB
- **ML/AI**: Python, Flask, PyTorch, scikit-learn
- **Maps**: Google Maps API, NDVI processing
- **State Management**: Zustand
- **Styling**: CSS3, Responsive Design

## Getting Started

### Prerequisites
- Node.js (v18+)
- Python (v3.8+)
- MongoDB (running locally or MongoDB Atlas)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd SIH-Demo
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   
   # Create .env file with the following content:
   echo "JWT_TOKEN=your_jwt_secret_key_here_change_this_in_production
   CLIENT_URL=http://localhost:5173
   PORT=3000" > .env
   
   npm run dev
   ```

3. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

4. **ML Service Setup**
   ```bash
   cd ml_service
   source venv/bin/activate  # Activate virtual environment
   pip install flask flask-cors torch torchvision pillow numpy
   python app_disease_api.py
   ```

5. **NDVI Backend Setup**
   ```bash
   cd NDVIBackend
   npm install
   npm start
   ```

## Environment Variables

Create a `.env` file in the `backend/` directory with the following variables:

```env
JWT_TOKEN=your_jwt_secret_key_here_change_this_in_production
CLIENT_URL=http://localhost:5173
PORT=3000
```

**Important**: Change the `JWT_TOKEN` to a secure secret key in production environments.

## API Endpoints

- **Backend API**: `http://localhost:3000`
- **ML Disease Detection**: `http://localhost:5003`
- **NDVI Service**: `http://localhost:3001`

## Frontend Routes

- **Home**: `/`
- **Marketplace**: `/marketplace`
- **Community**: `/community`
- **Disease Detection**: `/disease-detection`
- **Yield Prediction**: `/yield-prediction`
- **Soil Analysis**: `/soil-ph`
- **Map**: `/map`
- **Profile**: `/profile`

## Running All Services

To run the complete application, open 4 terminal windows and run:

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

**Terminal 3 - ML Service:**
```bash
cd ml_service
source venv/bin/activate
python app_disease_api.py
```

**Terminal 4 - NDVI Service:**
```bash
cd NDVIBackend
npm start
```

## Testing the Services

1. **Test Backend**: Visit `http://localhost:3000`
2. **Test Frontend**: Visit `http://localhost:5173`
3. **Test ML Service**: Visit `http://localhost:5003`
4. **Test NDVI Service**: Visit `http://localhost:3001/ndvi?lat=28.6139&lng=77.2090`

## Notes

- The ML service uses a mock model for demonstration purposes
- The NDVI service runs in mock mode (simulated data) for development
- MongoDB connection is required for full backend functionality
- All services are configured to run on different ports to avoid conflicts

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is developed for the Smart India Hackathon.