# Clinker Supply Chain Monitoring & Prediction System

## 🚀 Project Overview

A comprehensive End-to-End solution for monitoring the movement of Clinker from Integrated Units (IUS) to Grinding Units (GUS). This system digitizes the supply chain, validates data integrity, detects anomalies (loss, delays), and predicts future demand using Machine Learning.

**Built for Adani Hackathon 2024**

## 🎯 Problem Statement

- **Manual Tracking**: Leads to mismatches between dispatched and received quantities.
- **Data Inconsistency**: No validation between IUS stock and Transport data.
- **Lack of Intelligence**: Inability to predict stock exhaustion or demand spikes.

## 🛠 System Architecture

### 1. Frontend (Next.js 14 + Tailwind CSS)

- **Dashboard**: Real-time KPIs (Dispatched vs Received, Anomalies).
- **Data Ingestion**: Support for CSV uploads with validation.
- **Reports**: ML-driven demand forecasting charts.

### 2. Backend (Node.js + Express)

- **API Layer**: Handles data ingestion, validation logic, and ML bridging.
- **Validation Engine**: Checks for stock availability, transport sequence, and material loss.
- **Database**: MongoDB for flexible storage of operational data.

### 3. Machine Learning (Python + Scikit-Learn)

- **Demand Prediction**: Linear Regression model to forecast future clinker requirements.
- **Anomaly Detection**: Statistical analysis of transport times.

## 📂 Project Structure

```
/backend         # Express Server & API Routes
/frontend        # Next.js Dashboard Application
/ml              # Python Machine Learning Scripts
/samples         # Sample CSV Datasets for testing
```

## ⚡ How to Run

### Prerequisites

- Node.js (v18+)
- Python (v3.8+)
- MongoDB (Running locally on default port 27017)

### Step 1: Backend Setup

```bash
cd backend
npm install
node server.js
```

_Server runs on http://localhost:5000_

### Step 2: ML Setup

```bash
pip install -r ml/requirements.txt
```

### Step 3: Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

_Dashboard accessible at http://localhost:3000_

## 📊 Workflow & Validation Rules

1.  **Ingest Data**: Upload `clinker_ius.csv` -> `clinker_transport_routes.csv` -> `clinker_gus.csv`.
2.  **Validate**: System checks:
    - `Dispatched_Quantity` <= `Available_Stock`
    - `Received_Quantity` vs `Dispatched_Quantity` (Loss Detection)
    - Transport time vs Expected time (Delay Detection)
3.  **Predict**: Click "Generate Prediction" to forecast next 7 days demand.

## 📈 Impact

- **Zero Data Loss**: Automated validation prevents entry errors.
- **Proactive Planning**: ML forecasts help in inventory management.
- **Real-time Visibility**: Instant alerts for transport delays or pilferage.
