from flask import Flask, request, jsonify
import joblib
import pandas as pd
from sklearn.base import TransformerMixin
from flask_cors import CORS
import traceback
import os

app = Flask(__name__)
CORS(app)

# Custom transformer matching your model preprocessing
class MultiColumnLabelEncoder(TransformerMixin):
    def __init__(self, columns=None):
        self.columns = columns

    def fit(self, X, y=None):
        return self

    def transform(self, X):
        output = X.copy()
        if self.columns is not None:
            for col in self.columns:
                output[col] = output[col].astype('category').cat.codes
        else:
            for colname, col in output.iteritems():
                output[colname] = col.astype('category').cat.codes
        return output

# Load your yield prediction model
model_path = os.path.join(os.path.dirname(__file__), 'model', 'final_yield_prediction.joblib')
model = joblib.load(model_path)

@app.route('/predict-yield', methods=['POST'])
def predict_yield():
    try:
        data = request.get_json()
        input_df = pd.DataFrame([data])

        prediction = model.predict(input_df)
        return jsonify({"predicted_yield": float(prediction[0])})
    except Exception as e:
        print("Error in /predict-yield:", e)
        print(traceback.format_exc())
        return jsonify({'error': str(e)}), 500

@app.route('/')
def home():
    return "Yield Prediction Flask API running. Use /predict-yield for POST requests."

if __name__ == '__main__':
    app.run(debug=True, port=5002)
