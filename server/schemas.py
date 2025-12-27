from pydantic import BaseModel
from typing import List, Dict

class OptimizationResponse(BaseModel):
    total_cost: float
    cost_breakdown: Dict[str, float]
    inventory: Dict[str, List[float]]
    mode_trips: Dict[str, int]
