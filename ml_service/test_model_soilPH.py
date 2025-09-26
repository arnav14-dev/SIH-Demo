from flask import Flask, request, jsonify
import joblib
import numpy as np

app = Flask(__name__)

# Load your trained pH prediction model (make sure ph_model.pkl is in the same folder)
model = joblib.load("./model/ph_reference_xgb.joblib")

@app.route("/get-ph", methods=["POST"])
def get_ph():
    data = request.get_json()
    rgb = data.get("rgb")  # Expecting [R, G, B]
    if not rgb or len(rgb) != 3:
        return jsonify({"error": "Invalid RGB input"}), 400
    rgb_array = np.array(rgb).reshape(1, -1)
    ph_value = model.predict(rgb_array)[0]
    return jsonify({"ph": float(ph_value)})

if __name__ == "__main__":
    app.run(port=4000, debug=True)
