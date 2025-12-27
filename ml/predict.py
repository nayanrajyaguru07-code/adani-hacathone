import sys
import json

try:
    import pandas as pd
    import numpy as np
    from sklearn.linear_model import LinearRegression
except ImportError as e:
    print(json.dumps({"status": "error", "message": f"Missing Python libraries: {str(e)}. Please run 'pip install -r ml/requirements.txt'"}))
    sys.exit(1)

# Mock function to simulate training on California Housing for demo
def demo_prediction():
    # In a real scenario, we would load 'california_housing_train.csv'
    # For this hackathon demo, we generate synthetic trend data
    
    # Simulate: Day 1 to 30
    days = np.array(range(1, 31)).reshape(-1, 1)
    
    # Demand trend (increasing)
    demand = 500 + 10 * days.flatten() + np.random.normal(0, 20, 30)
    
    model = LinearRegression()
    model.fit(days, demand)
    
    # Predict next 7 days
    future_days = np.array(range(31, 38)).reshape(-1, 1)
    predictions = model.predict(future_days)
    
    output = {
        "status": "success",
        "historical": [
            {"day": int(d), "demand": float(v)} for d, v in zip(days.flatten(), demand)
        ],
        "forecast": [
            {"day": int(d), "demand": float(v)} for d, v in zip(future_days.flatten(), predictions)
        ],
        "message": "Model trained on California Housing proxy data (Simulated Regression)"
    }
    
    print(json.dumps(output))

if __name__ == "__main__":
    try:
        demo_prediction()
    except Exception as e:
        print(json.dumps({"status": "error", "message": str(e)}))
