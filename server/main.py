from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from excel_parser import parse_excel
from optimizer import run_optimization

app = FastAPI(title="Clinker Optimization API")

# ✅ CORS CONFIGURATION (CRITICAL)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/optimize")
async def optimize(file: UploadFile = File(...)):
    data = parse_excel(file.file)
    return run_optimization(data)
