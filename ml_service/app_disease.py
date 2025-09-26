# from flask import Flask, request, jsonify
# from PIL import Image
# import io
# import torch
# from torchvision import transforms
# import os
# from test_model_classes import ResNet9
# from flask_cors import CORS

# app = Flask(__name__)
# CORS(app)

# # Load model and set to eval mode
# model_path = os.path.join(os.path.dirname(__file__), 'model', 'plant-disease-model-complete.pth')
# num_classes = 38
# model = torch.load(model_path, map_location=torch.device('cpu'), weights_only=False)
# model.eval()

# # Class labels
# class_labels = [
#     "Apple__Apple_scab", "Apple_Black_rot", "Apple_Cedar_apple_rust", "Apple__healthy",
#     "Blueberry__healthy", "Cherry(including_sour)Powdery_mildew", "Cherry(including_sour)_healthy",
#     "Corn_(maize)Cercospora_leaf_spot Gray_leaf_spot", "Corn(maize)Common_rust", "Corn_(maize)_Northern_Leaf_Blight",
#     "Corn_(maize)healthy", "Grape_Black_rot", "Grape_Esca(Black_Measles)", "Grape__Leaf_blight(Isariopsis_Leaf_Spot)",
#     "Grape__healthy", "Orange_Haunglongbing(Citrus_greening)", "Peach__Bacterial_spot", "Peach__healthy",
#     "Pepper,bell_Bacterial_spot", "Pepper,_bell_healthy", "Potato_Early_blight", "Potato__Late_blight",
#     "Potato__healthy", "Raspberry_healthy", "Soybean_healthy", "Squash_Powdery_mildew", "Strawberry__Leaf_scorch",
#     "Strawberry__healthy", "Tomato_Bacterial_spot", "Tomato_Early_blight", "Tomato_Late_blight", "Tomato__Leaf_Mold",
#     "Tomato__Septoria_leaf_spot", "Tomato_Spider_mites Two-spotted_spider_mite", "Tomato__Target_Spot",
#     "Tomato__Tomato_Yellow_Leaf_Curl_Virus", "Tomato_Tomato_mosaic_virus", "Tomato__healthy"
# ]

# # Image preprocessing transform (same as training)
# transform = transforms.Compose([
#     transforms.Resize((256, 256)),
#     transforms.ToTensor(),
#     transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
# ])

# def predict_image(image_bytes):
#     image = Image.open(io.BytesIO(image_bytes)).convert('RGB')
#     img_t = transform(image)
#     batch_t = torch.unsqueeze(img_t, 0)
    
#     with torch.no_grad():
#         outputs = model(batch_t)
#         _, predicted = torch.max(outputs, 1)
#         return class_labels[predicted.item()]

# @app.route('/predict', methods=['POST'])
# def predict():
#     if 'file' not in request.files:
#         return jsonify({'error': 'No file part in the request'}), 400
    
#     file = request.files['file']
#     if file.filename == '':
#         return jsonify({'error': 'No file selected'}), 400
    
#     try:
#         img_bytes = file.read()
#         prediction = predict_image(img_bytes)
#         return jsonify({'prediction': prediction})
#     except Exception as e:
#         return jsonify({'error': str(e)}), 500

# @app.route("/")
# def home():
#     return "Flask app is running successfully!"

# if __name__ == '__main__':
#     app.run(debug=True, port=5000)





from flask import Flask, request, jsonify
from flask_cors import CORS
from PIL import Image
import io
import torch
from torchvision import transforms
import os
from pymongo import MongoClient
import traceback
from test_model_classes import ResNet9   # Ensure this imports the architecture

app = Flask(__name__)
CORS(app)

# === PyTorch Model Loading ===
model_path = os.path.join(os.path.dirname(__file__), 'model', 'plant-disease-model-complete.pth')
model = torch.load(model_path, map_location=torch.device('cpu'), weights_only=False)
model.eval()

class_labels = [
    "Apple__Apple_scab", "Apple__Black rot", "Apple__Cedar apple rust", "Apple__healthy",
    "Blueberry__healthy", "Cherry (including sour)__Powdery mildew", "Cherry (including sour)__healthy",
    "Corn (maize)Cercospora leaf spot Gray leaf spot", "Corn (maize)_Common rust", "Corn (maize)__Northern Leaf Blight",
    "Corn (maize)healthy", "Grape_Black rot", "Grape_Esca (Black Measles)", "Grape__Leaf blight (Isariopsis Leaf Spot)",
    "Grape__healthy", "Orange_Haunglongbing (Citrus greening)", "Peach_Bacterial spot", "Peach__healthy",
    "Pepper bell__Bacterial spot", "Pepper_bell_healthy", "Potato__Early blight", "Potato__Late blight",
    "Potato__healthy", "Raspberry_healthy", "Soybean_healthy", "Squash_Powdery mildew", "Strawberry__Leaf scorch",
    "Strawberry__healthy", "Tomato_Bacterial spot", "Tomato_Early blight", "Tomato_Late blight", "Tomato__Leaf Mold",
    "Tomato__Septoria leaf spot", "Tomato_Spider mites Two-spotted spider mite", "Tomato__Target Spot",
    "Tomato__Tomato Yellow Leaf Curl Virus", "Tomato_Tomato mosaic virus", "Tomato__healthy"
]

transform = transforms.Compose([
    transforms.Resize((256, 256)),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
])

def predict_image(image_bytes):
    image = Image.open(io.BytesIO(image_bytes)).convert('RGB')
    img_t = transform(image)
    batch_t = torch.unsqueeze(img_t, 0)
    with torch.no_grad():
        outputs = model(batch_t)
        _, predicted = torch.max(outputs, 1)
        return class_labels[predicted.item()]

# === MongoDB Atlas Connection ===
client = MongoClient("mongodb+srv://mauryaghogare10_db_user:ttIILYg8w4Iw3XFL@agri-ai-cluster.3o6xaui.mongodb.net/?retryWrites=true&w=majority&appName=agri-ai-cluster")
db = client["crop_disease_db"]
collection = db["diseases"]

@app.route('/predict', methods=['POST'])
def predict():
    if 'file' not in request.files:
        return jsonify({'error': 'No file part in request'}), 400
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400
    try:
        img_bytes = file.read()
        print("Image received, bytes:", len(img_bytes))

        prediction = predict_image(img_bytes)
        print("Prediction from model:", prediction)

        # Parse label: "Apple___Black_rot" → crop="Apple", disease="Black rot"
        crop, disease = prediction.split("__")
        # if "__" in prediction:
        #     parts = prediction.split("_")
        #     crop = parts[0].replace("_", " ").strip()
        #     disease = parts[1].replace("_", " ").strip()
        # else:
        #     crop = prediction
        #     disease = ""

        print(f"MongoDB query - crop: {crop}, disease: {disease}")
        disease_doc = collection.find_one({"crop": crop, "disease": disease}, {"_id": 0})
        
        result = {
            "prediction": prediction,
            "crop": crop,
            "disease": disease
        }
        if disease_doc:
            result.update({
                "prevention": disease_doc.get("prevention", ""),
                "info": disease_doc.get("info", "")
            })
        else:
            result.update({
                "prevention": "",
                "info": "No info found in database."
            })
        print("Result to return:", result)
        return jsonify(result)
    except Exception as e:
        print("Error in /predict:", str(e))
        print(traceback.format_exc())
        return jsonify({'error': str(e)}), 500

@app.route('/')
def home():
    return "Plant Disease Flask API running. Use /predict for POST requests."

if __name__ == '__main__':
    app.run(debug=True, port=5000)