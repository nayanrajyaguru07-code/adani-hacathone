import pandas as pd
from pyomo.environ import *
import plotly.graph_objects as go
from plotly.subplots import make_subplots

# =====================================================
# 1. LOAD INPUT
# =====================================================
file = "clinker_input.xlsx"

ius = pd.read_excel(file, sheet_name="IUs")
nodes = pd.read_excel(file, sheet_name="Demand_Nodes")
demand = pd.read_excel(file, sheet_name="Demand")
modes = pd.read_excel(file, sheet_name="Transport_Modes")
tcost = pd.read_excel(file, sheet_name="Transport_Cost")
inv = pd.read_excel(file, sheet_name="Inventory")

# =====================================================
# 2. MODEL
# =====================================================
model = ConcreteModel()

model.I = Set(initialize=ius["IU_ID"].tolist())
model.J = Set(initialize=nodes["Node_ID"].tolist())
model.M = Set(initialize=modes["Mode"].tolist())
model.T = Set(initialize=sorted(demand["Period"].unique()))

prod_cap = dict(zip(ius.IU_ID, ius.Prod_Capacity))
prod_cost = dict(zip(ius.IU_ID, ius.Prod_Cost))

cap = dict(zip(modes.Mode, modes.Capacity_per_Trip))
sbq = dict(zip(modes.Mode, modes.SBQ))

inv_init = dict(zip(inv.Node_ID, inv.Initial_Inv))
inv_min = dict(zip(inv.Node_ID, inv.Min_Inv))
inv_max = dict(zip(inv.Node_ID, inv.Max_Inv))
hold_cost = dict(zip(inv.Node_ID, inv.Hold_Cost))

demand_dict = {(r.Node_ID, r.Period): r.Demand for _, r in demand.iterrows()}
tcost_dict = {(r.From, r.To, r.Mode): r.Cost_per_Trip for _, r in tcost.iterrows()}

model.x = Var(model.I, model.J, model.M, model.T, domain=NonNegativeReals)
model.y = Var(model.I, model.J, model.M, model.T, domain=NonNegativeIntegers)
model.inv = Var(model.J, model.T, domain=NonNegativeReals)
model.prod = Var(model.I, model.T, domain=NonNegativeReals)

model.OBJ = Objective(
    expr=
    sum(prod_cost[i]*model.prod[i,t] for i in model.I for t in model.T)
    + sum(tcost_dict.get((i,j,m),0)*model.y[i,j,m,t]
          for i in model.I for j in model.J for m in model.M for t in model.T)
    + sum(hold_cost[j]*model.inv[j,t] for j in model.J for t in model.T),
    sense=minimize
)

model.ProdCap = Constraint(model.I, model.T,
    rule=lambda m,i,t: m.prod[i,t] <= prod_cap[i])

model.TransCap = Constraint(model.I, model.J, model.M, model.T,
    rule=lambda m,i,j,m_,t: m.x[i,j,m_,t] <= cap[m_] * m.y[i,j,m_,t])

model.SBQ = Constraint(model.I, model.J, model.M, model.T,
    rule=lambda m,i,j,m_,t: m.x[i,j,m_,t] >= sbq[m_] * m.y[i,j,m_,t])

def inv_balance(m,j,t):
    inflow = sum(m.x[i,j,m_,t] for i in m.I for m_ in m.M)
    if t == min(m.T):
        return m.inv[j,t] == inv_init[j] + inflow - demand_dict.get((j,t),0)
    return m.inv[j,t] == m.inv[j,t-1] + inflow - demand_dict.get((j,t),0)

model.InvBal = Constraint(model.J, model.T, rule=inv_balance)

model.InvLim = Constraint(model.J, model.T,
    rule=lambda m,j,t: inequality(inv_min[j], m.inv[j,t], inv_max[j]))

# =====================================================
# 3. SOLVE
# =====================================================
if SolverFactory("gurobi").available():
    solver = SolverFactory("gurobi")
elif SolverFactory("cbc").available():
    solver = SolverFactory("cbc")
else:
    raise RuntimeError("No solver installed")

solver.solve(model)

# =====================================================
# 4. EXTRACT RESULTS → DATAFRAMES
# =====================================================
periods = list(model.T)

inv_df = pd.DataFrame({
    j: [value(model.inv[j,t]) for t in periods] for j in model.J
}, index=periods)

shipments = []
for i in model.I:
    for j in model.J:
        for m in model.M:
            for t in model.T:
                if value(model.y[i,j,m,t]) > 0:
                    shipments.append([i,j,m,t,
                                      value(model.y[i,j,m,t]),
                                      value(model.x[i,j,m,t])])

ship_df = pd.DataFrame(shipments,
    columns=["From","To","Mode","Period","Trips","Quantity"])

mode_util = ship_df.groupby("Mode")["Trips"].sum().reset_index()

cost_df = pd.DataFrame({
    "Cost Type": ["Production","Transport","Holding"],
    "Cost": [
        sum(prod_cost[i]*value(model.prod[i,t]) for i in model.I for t in model.T),
        sum(tcost_dict.get((i,j,m),0)*value(model.y[i,j,m,t])
            for i,j,m,t in ship_df[["From","To","Mode","Period"]].values),
        sum(hold_cost[j]*value(model.inv[j,t]) for j in model.J for t in model.T)
    ]
})

# =====================================================
# 5. CREATE PLOTLY GRAPHS
# =====================================================
fig1 = go.Figure()
for j in inv_df.columns:
    fig1.add_trace(go.Scatter(
        x=inv_df.index, y=inv_df[j],
        mode="lines+markers", name=j
    ))
fig1.update_layout(title="Inventory vs Period",
                   xaxis_title="Period",
                   yaxis_title="Inventory")

fig2 = go.Figure(data=[go.Pie(
    labels=cost_df["Cost Type"],
    values=cost_df["Cost"]
)])
fig2.update_layout(title="Cost Breakdown")

fig3 = go.Figure(data=[go.Bar(
    x=mode_util["Mode"],
    y=mode_util["Trips"]
)])
fig3.update_layout(title="Transport Mode Utilization",
                   xaxis_title="Mode",
                   yaxis_title="Trips")

# =====================================================
# 6. EXPORT HTML DASHBOARD
# =====================================================
with open("output_dashboard.html", "w", encoding="utf-8") as f:
    f.write("<h1>Clinker Optimization Dashboard</h1>")
    f.write("<h2>Inventory Trend</h2>")
    f.write(fig1.to_html(full_html=False, include_plotlyjs="cdn"))
    f.write("<h2>Cost Breakdown</h2>")
    f.write(fig2.to_html(full_html=False, include_plotlyjs=False))
    f.write("<h2>Transport Mode Utilization</h2>")
    f.write(fig3.to_html(full_html=False, include_plotlyjs=False))

    f.write("<h2>Shipment Plan</h2>")
    f.write(ship_df.to_html(index=False))

    f.write("<h2>Inventory Table</h2>")
    f.write(inv_df.to_html())

    f.write("<h2>Cost Summary</h2>")
    f.write(cost_df.to_html(index=False))

print("✅ Dashboard created: output_dashboard.html")
