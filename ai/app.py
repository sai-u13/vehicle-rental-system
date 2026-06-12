from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import pandas as pd
import os
import subprocess

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

MODEL_PATH = os.path.join(os.path.dirname(__file__), 'model.pkl')
TRAIN_SCRIPT_PATH = os.path.join(os.path.dirname(__file__), 'train_model.py')

model = None

def load_model():
    """Loads the model, training it first if not present."""
    global model
    if not os.path.exists(MODEL_PATH):
        print("Model file not found. Running training script...")
        try:
            # Run the training script inline or via subprocess
            import train_model
            train_model.train_model()
        except Exception as e:
            print(f"Error training model: {e}")
            return False
            
    try:
        model = joblib.load(MODEL_PATH)
        print("AI Model loaded successfully!")
        return True
    except Exception as e:
        print(f"Error loading model file: {e}")
        return False

@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'healthy',
        'model_loaded': model is not None
    })

@app.route('/predict', methods=['POST'])
def predict():
    global model
    if model is None:
        if not load_model():
            return jsonify({
                'status': 'error',
                'message': 'Model is not available.'
            }), 500
            
    try:
        data = request.get_json()
        
        # Extract features and handle casing
        vehicle_type = data.get('vehicleType')
        location = data.get('location')
        demand_level = data.get('demandLevel')
        
        # Validate inputs
        if not all([vehicle_type, location, demand_level]):
            return jsonify({
                'status': 'error',
                'message': 'Missing required fields. Provide vehicleType, location, and demandLevel.'
            }), 400
            
        # Map values to match training data expectations if necessary
        # e.g., mapping 'City Center' to 'Downtown' if necessary, or just using direct values
        # Let's map locations or use defaults if they don't match training sets
        valid_types = ['Car', 'Bike', 'SUV', 'Scooter']
        valid_locations = ['Downtown', 'Airport', 'Suburbs', 'Beachfront']
        valid_demands = ['Low', 'Medium', 'High']
        
        # Simple cleanup/mapping for user friendly inputs
        if vehicle_type not in valid_types:
            vehicle_type = 'Car' # Default
        if location not in valid_locations:
            # map similar ones
            if 'airport' in location.lower():
                location = 'Airport'
            elif 'suburb' in location.lower():
                location = 'Suburbs'
            elif 'beach' in location.lower() or 'coast' in location.lower():
                location = 'Beachfront'
            else:
                location = 'Downtown'
        if demand_level not in valid_demands:
            demand_level = 'Medium'
            
        # Create input DataFrame (must match the training DataFrame structure exactly)
        input_df = pd.DataFrame([{
            'vehicle_type': vehicle_type,
            'location': location,
            'demand_level': demand_level
        }])
        
        # Predict
        predicted_price = model.predict(input_df)[0]
        
        # Base suggested price (for display comparisons)
        base_prices = {
            'Scooter': 15.0,
            'Bike': 25.0,
            'Car': 50.0,
            'SUV': 90.0
        }
        suggested_price = base_prices.get(vehicle_type, 50.0)
        
        return jsonify({
            'status': 'success',
            'features': {
                'vehicleType': vehicle_type,
                'location': location,
                'demandLevel': demand_level
            },
            'suggestedPrice': suggested_price,
            'predictedPrice': round(float(predicted_price), 2)
        })
        
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': str(e)
        }), 500

if __name__ == '__main__':
    load_model()
    # Run on port 5000
    app.run(host='0.0.0.0', port=5000, debug=True)
