import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LinearRegression
import joblib
import os

def generate_synthetic_data(num_samples=1000):
    """
    Generates a realistic synthetic dataset for rental vehicle pricing.
    Features:
    - vehicle_type: 'Car', 'Bike', 'SUV', 'Scooter'
    - location: 'Downtown', 'Airport', 'Suburbs', 'Beachfront'
    - demand_level: 'Low', 'Medium', 'High'
    """
    np.random.seed(42)
    
    vehicle_types = ['Car', 'Bike', 'SUV', 'Scooter']
    locations = ['Downtown', 'Airport', 'Suburbs', 'Beachfront']
    demand_levels = ['Low', 'Medium', 'High']
    
    # Randomly sample features
    v_types = np.random.choice(vehicle_types, size=num_samples)
    locs = np.random.choice(locations, size=num_samples)
    demands = np.random.choice(demand_levels, size=num_samples)
    
    data = []
    
    # Define base prices
    base_prices = {
        'Scooter': 15.0,
        'Bike': 25.0,
        'Car': 50.0,
        'SUV': 90.0
    }
    
    # Define location multipliers
    location_multipliers = {
        'Suburbs': 0.9,
        'Downtown': 1.2,
        'Beachfront': 1.3,
        'Airport': 1.5
    }
    
    # Define demand multipliers
    demand_multipliers = {
        'Low': 0.8,
        'Medium': 1.0,
        'High': 1.4
    }
    
    # Calculate price per day with some added noise
    for i in range(num_samples):
        v = v_types[i]
        l = locs[i]
        d = demands[i]
        
        base = base_prices[v]
        loc_mult = location_multipliers[l]
        dem_mult = demand_multipliers[d]
        
        # Calculate target price
        price = base * loc_mult * dem_mult
        
        # Add random noise (normal distribution around $0 with standard deviation of $2)
        noise = np.random.normal(0, 2.0)
        final_price = max(5.0, round(price + noise, 2))  # Ensure price is at least $5
        
        data.append({
            'vehicle_type': v,
            'location': l,
            'demand_level': d,
            'price_per_day': final_price
        })
        
    return pd.DataFrame(data)

def train_model():
    print("Generating synthetic dataset for vehicle rental prices...")
    df = generate_synthetic_data(1000)
    
    # Split features and target
    X = df[['vehicle_type', 'location', 'demand_level']]
    y = df['price_per_day']
    
    # Split into train and test sets
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    print(f"Training set shape: {X_train.shape}")
    print(f"Testing set shape: {X_test.shape}")
    
    # Define preprocessing for categorical columns: One-Hot Encoding
    categorical_features = ['vehicle_type', 'location', 'demand_level']
    categorical_transformer = OneHotEncoder(drop='first', handle_unknown='ignore')
    
    # Preprocessor combining transformations
    preprocessor = ColumnTransformer(
        transformers=[
            ('cat', categorical_transformer, categorical_features)
        ]
    )
    
    # Create the pipeline with preprocessor and model
    pipeline = Pipeline(steps=[
        ('preprocessor', preprocessor),
        ('regressor', LinearRegression())
    ])
    
    print("Training Linear Regression model...")
    pipeline.fit(X_train, y_train)
    
    # Calculate performance metrics
    train_score = pipeline.score(X_train, y_train)
    test_score = pipeline.score(X_test, y_test)
    
    print(f"Training R^2 Score: {train_score:.4f}")
    print(f"Testing R^2 Score: {test_score:.4f}")
    
    # Save the pipeline (includes preprocessor + model) to file
    model_path = os.path.join(os.path.dirname(__file__), 'model.pkl')
    joblib.dump(pipeline, model_path)
    print(f"Model successfully saved to: {model_path}")
    
    # Save a small sample dataset to inspect
    df.head(10).to_csv(os.path.join(os.path.dirname(__file__), 'sample_data.csv'), index=False)
    print("Sample dataset saved to sample_data.csv for inspection.")

if __name__ == '__main__':
    train_model()
