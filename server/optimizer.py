from pyomo.environ import *
import pandas as pd

CARBON_PRICE = 3000
EMISSION = {"Road": 2.5, "Rail": 1.2}

def run_optimization(data):
    model = ConcreteModel()

    # -------------------
    # SETS
    # -------------------
    I = data["ius"]["IU_ID"].tolist()
    J = data["inventory"]["Node_ID"].tolist()
    T = sorted(data["demand"]["Period"].unique())
    M = data["modes"]["Mode"].tolist()

    model.I = Set(initialize=I)
    model.J = Set(initialize=J)
    model.T = Set(initialize=T)
    model.M = Set(initialize=M)

    # -------------------
    # PARAMETERS
    # -------------------
    prod_cap = dict(zip(data["ius"].IU_ID, data["ius"].Prod_Capacity))
    prod_cost = dict(zip(data["ius"].IU_ID, data["ius"].Prod_Cost))

    hold_cost = dict(zip(data["inventory"].Node_ID, data["inventory"].Hold_Cost))
    inv_init = dict(zip(data["inventory"].Node_ID, data["inventory"].Initial_Inv))
    inv_min = dict(zip(data["inventory"].Node_ID, data["inventory"].Min_Inv))
    inv_max = dict(zip(data["inventory"].Node_ID, data["inventory"].Max_Inv))

    demand = {(r.Node_ID, r.Period): r.Demand for _, r in data["demand"].iterrows()}

    # Transport
    cap = dict(zip(data["modes"].Mode, data["modes"].Capacity_per_Trip))

    # -------------------
    # VARIABLES
    # -------------------
    model.prod = Var(model.I, model.T, domain=NonNegativeReals)
    model.x = Var(model.I, model.J, model.M, model.T, domain=NonNegativeReals)
    model.y = Var(model.I, model.J, model.M, model.T, domain=NonNegativeIntegers)
    model.inv = Var(model.J, model.T, domain=NonNegativeReals)

    # -------------------
    # OBJECTIVE
    # -------------------
    model.OBJ = Objective(
        expr=
        sum(prod_cost[i]*model.prod[i,t] for i in model.I for t in model.T)
        + sum(EMISSION[m]*CARBON_PRICE*model.y[i,j,m,t]
              for i in model.I for j in model.J for m in model.M for t in model.T)
        + sum(hold_cost[j]*model.inv[j,t] for j in model.J for t in model.T),
        sense=minimize
    )

    # -------------------
    # CONSTRAINTS
    # -------------------

    # 1️⃣ Production capacity
    model.ProdCap = Constraint(
        model.I, model.T,
        rule=lambda m,i,t: m.prod[i,t] <= prod_cap[i]
    )

    # 2️⃣ Transport capacity (flow from trips)
    model.TransCap = Constraint(
        model.I, model.J, model.M, model.T,
        rule=lambda m,i,j,m_,t: m.x[i,j,m_,t] <= cap[m_] * m.y[i,j,m_,t]
    )

    # 3️⃣ Production → shipment linkage
    model.ProdShip = Constraint(
        model.I, model.T,
        rule=lambda m,i,t:
            sum(m.x[i,j,m_,t] for j in m.J for m_ in m.M) <= m.prod[i,t]
    )

    # 4️⃣ Inventory balance (EQUALITY – VERY IMPORTANT)
    def inv_balance(m,j,t):
        inflow = sum(m.x[i,j,m_,t] for i in m.I for m_ in m.M)
        if t == min(m.T):
            return m.inv[j,t] == inv_init[j] + inflow - demand.get((j,t),0)
        return m.inv[j,t] == m.inv[j,t-1] + inflow - demand.get((j,t),0)

    model.InvBal = Constraint(model.J, model.T, rule=inv_balance)

    # 5️⃣ Safety stock
    model.InvLim = Constraint(
        model.J, model.T,
        rule=lambda m,j,t: inequality(inv_min[j], m.inv[j,t], inv_max[j])
    )

    # -------------------
    # SOLVE
    # -------------------
    if SolverFactory("gurobi").available():
        solver = SolverFactory("gurobi")
    elif SolverFactory("cbc").available():
        solver = SolverFactory("cbc")
    else:
        raise RuntimeError("No solver found")

    solver.solve(model)

    # -------------------
    # OUTPUT
    # -------------------
    return {
        "total_cost": float(value(model.OBJ)),
        "cost_breakdown": {
            "carbon": float(sum(
                EMISSION[m]*CARBON_PRICE*value(model.y[i,j,m,t])
                for i in model.I for j in model.J for m in model.M for t in model.T
            ))
        },
        "inventory": {
            j: [float(value(model.inv[j,t])) for t in model.T] for j in model.J
        },
        "mode_trips": {
            m: int(sum(value(model.y[i,j,m,t])
                for i in model.I for j in model.J for t in model.T))
            for m in model.M
        }
    }
