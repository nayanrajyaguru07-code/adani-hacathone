import pandas as pd

def parse_excel(file):
    ius = pd.read_excel(file, sheet_name="IUs")
    demand = pd.read_excel(file, sheet_name="Demand")
    modes = pd.read_excel(file, sheet_name="Transport_Modes")
    inventory = pd.read_excel(file, sheet_name="Inventory")

    return {
        "ius": ius,
        "demand": demand,
        "modes": modes,
        "inventory": inventory
    }
