from flask import Flask, jsonify, request
import pandas as pd
import os
from optimization_engine import run_optimization_model

app = Flask(__name__)

# --- 1. REAL-TIME UPDATE & OPTIMIZE ---
# Send this JSON: { "updates": [ {"plant_id": 6, "current_inventory": 0} ] }
@app.route('/optimize-realtime', methods=['POST', 'GET'])
def optimize_realtime():
    data = request.get_json()
    updates = data.get('updates', [])
    date = request.args.get('date', '2025-01-01')
    
    # Run AI with the new data
    result = run_optimization_model(date, override_data=updates)
    return jsonify(result)

# --- 2. INTELLIGENT Q&A ---
@app.route('/ask', methods=['GET'])
def ask_question():
    question = request.args.get('q', '').lower()
    
    if not os.path.exists("AI_Generated_Plan.csv"):
        return jsonify({"answer": "I haven't generated a plan yet. Please run optimization first."})

    df = pd.read_csv("AI_Generated_Plan.csv")
    
    # Q1: "Give me today's schedule" (Low cost is implied by the solver)
    if "schedule" in question or "plan" in question:
        # Return a summarized text version
        summary = []
        for i, row in df.iterrows():
            summary.append(f"Send {int(row['Trips'])} {row['Mode']}s from Plant {row['Source']} to Plant {row['Destination']} ({row['Quantity']} tons).")
        return jsonify({"answer": "Here is the optimized low-cost schedule:", "details": summary})

    # Q2: "Total Cost?"
    elif "cost" in question and "total" in question:
        total = df['Cost'].sum()
        return jsonify({"answer": f"The total optimized cost for today is ${total:,.2f}"})

    # Q3: "Which plant needs the most?" (Highest destination)
    elif "most" in question or "highest" in question:
        top_dest = df.groupby('Destination')['Quantity'].sum().idxmax()
        qty = df.groupby('Destination')['Quantity'].sum().max()
        return jsonify({"answer": f"Plant {top_dest} is receiving the most material today ({qty} tons)."})

    # Q4: "Truck vs Rail?"
    elif "truck" in question or "rail" in question:
        truck_count = df[df['Mode']=='Truck']['Trips'].sum()
        rail_count = df[df['Mode']=='Rail']['Trips'].sum()
        return jsonify({"answer": f"We are using {truck_count} truck trips and {rail_count} rail trips."})

    # Default
    else:
        return jsonify({"answer": "I can answer questions about the Schedule, Total Cost, or Transport Modes. Try asking 'Show me the schedule'."})

if __name__ == '__main__':
    app.run(debug=True, port=5000)