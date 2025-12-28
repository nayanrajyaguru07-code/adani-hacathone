import pandas as pd
from pulp import *
import os

# Updated to accept "override_data" (Your real-time stock updates)
def run_optimization_model(target_date="2025-01-01", override_data=None):
    print(f"--- Starting AI Optimization for {target_date} ---")
    
    # 1. LOAD BASE DATA
    if not os.path.exists("Clinker_Plant_Data.csv"):
        return {"status": "error", "message": "Data files not found."}

    df_plants = pd.read_csv("Clinker_Plant_Data.csv")
    df_routes = pd.read_csv("Clinker_Transport_Data.csv")

    # Filter for the specific date
    plants_day = df_plants[df_plants['Date'] == target_date].copy()
    routes_day = df_routes[df_routes['Date'] == target_date].copy()
    
    # 2. APPLY REAL-TIME UPDATES (If you provided them)
    # override_data format: [{'plant_id': 1, 'current_inventory': 500}, ...]
    if override_data:
        print("Applying Real-Time Stock Updates...")
        for item in override_data:
            p_id = item.get('plant_id')
            new_inv = item.get('current_inventory')
            
            # Update the dataframe directly
            mask = plants_day['Plant_ID'] == p_id
            if mask.any():
                plants_day.loc[mask, 'Initial_Inventory_Tons'] = new_inv

    plants_day.set_index('Plant_ID', inplace=True)

    # 3. SETUP MODEL (Standard MILP)
    prob = LpProblem("Clinker_Optimization", LpMinimize)
    
    # Create Route Keys
    route_keys = [(r['Source_IU'], r['Destination_Plant'], r['Transport_Mode']) for _, r in routes_day.iterrows()]
    trips_vars = LpVariable.dicts("Trips", route_keys, lowBound=0, cat='Integer')

    # Objective: Minimize Cost
    total_cost = 0
    for _, row in routes_day.iterrows():
        key = (row['Source_IU'], row['Destination_Plant'], row['Transport_Mode'])
        total_cost += trips_vars[key] * row['Cost_Per_Ton'] * row['Capacity_Per_Trip_Tons']
    prob += total_cost

    # Constraint A: Demand & Supply (Consumers)
    # Logic: Initial Inventory + Incoming Transport >= Demand
    gu_ids = plants_day[plants_day['Plant_Type'] == 'GU'].index.tolist()
    for gu in gu_ids:
        demand = plants_day.loc[gu, 'Daily_Demand_Tons']
        current_stock = plants_day.loc[gu, 'Initial_Inventory_Tons'] # From your update
        
        incoming = 0
        relevant = routes_day[routes_day['Destination_Plant'] == gu]
        for _, row in relevant.iterrows():
            key = (row['Source_IU'], row['Destination_Plant'], row['Transport_Mode'])
            incoming += trips_vars[key] * row['Capacity_Per_Trip_Tons']
            
        # We only need to transport what we don't have in stock
        prob += (current_stock + incoming) >= demand

    # Constraint B: Production (Producers)
    iu_ids = plants_day[plants_day['Plant_Type'] == 'IU'].index.tolist()
    for iu in iu_ids:
        capacity = plants_day.loc[iu, 'Max_Production_Capacity_Tons']
        outgoing = 0
        relevant = routes_day[routes_day['Source_IU'] == iu]
        for _, row in relevant.iterrows():
            key = (row['Source_IU'], row['Destination_Plant'], row['Transport_Mode'])
            outgoing += trips_vars[key] * row['Capacity_Per_Trip_Tons']
        prob += outgoing <= capacity

    # 4. SOLVE
    prob.solve()
    
    # 5. FORMAT RESULTS
    if LpStatus[prob.status] == 'Optimal':
        results = []
        for _, row in routes_day.iterrows():
            key = (row['Source_IU'], row['Destination_Plant'], row['Transport_Mode'])
            val = trips_vars[key].varValue
            if val > 0:
                results.append({
                    "Date": target_date,
                    "Source": int(row['Source_IU']),
                    "Destination": int(row['Destination_Plant']),
                    "Mode": row['Transport_Mode'],
                    "Trips": int(val),
                    "Quantity": val * row['Capacity_Per_Trip_Tons'],
                    "Cost": val * row['Cost_Per_Ton'] * row['Capacity_Per_Trip_Tons']
                })
        
        # Save to CSV for the API to read later
        df_results = pd.DataFrame(results)
        df_results.to_csv("AI_Generated_Plan.csv", index=False)
        return {"status": "success", "total_cost": value(prob.objective), "message": "Schedule Updated with New Stock Data"}
    else:
        return {"status": "failed", "message": "Infeasible! Demand is too high for current capacity."}  