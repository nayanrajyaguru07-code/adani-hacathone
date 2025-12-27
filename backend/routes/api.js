const express = require("express");
const router = express.Router();
const multer = require("multer");
const csv = require("csv-parser");
const fs = require("fs");
const { Dispatch, Transport, Receipt } = require("../models/Schemas");
const ValidationService = require("../services/validationService");
const { runPrediction } = require("../services/mlService");

// Multer Setup
const upload = multer({ dest: "uploads/" });

// Helper to sanitize keys (remove BOM, trim)
const sanitizeKey = (key) => key.trim().replace(/^\ufeff/, "");

// Helper to parse CSV
const parseCSV = (filePath) => {
  return new Promise((resolve, reject) => {
    const results = [];
    fs.createReadStream(filePath)
      .pipe(csv({ mapHeaders: ({ header }) => sanitizeKey(header) }))
      .on("data", (data) => results.push(data))
      .on("end", () => resolve(results))
      .on("error", (err) => reject(err));
  });
};

// --- ROUTES ---

// 1. DATA INGESTION
// Support both File Upload and Manual JSON Entry
router.post("/ingest", upload.single("file"), async (req, res) => {
  try {
    const type = req.body.type; // dispatch, transport, receipt
    let rawData = [];

    if (req.file) {
      // CSV Upload Flow
      rawData = await parseCSV(req.file.path);
      fs.unlinkSync(req.file.path);
    } else if (req.body.data) {
      // Manual Entry Flow (JSON)
      // Multer might pass it as string if using FormData
      let data = req.body.data;
      if (typeof data === "string") {
        try {
          data = JSON.parse(data);
        } catch (e) {
          // Ignore, maybe it's not JSON
        }
      }
      rawData = Array.isArray(data) ? data : [data];
    } else {
      return res.status(400).json({ error: "No file or data provided" });
    }

    let count = 0;

    // STRICT MAPPING
    if (type === "dispatch") {
      const docs = rawData.map((d) => ({
        Dispatch_ID: d.Dispatch_ID,
        IUS_Plant_Name: d.IUS_Plant_Name,
        Available_Stock_MT: Number(d.Available_Stock_MT),
        Dispatched_Quantity_MT: Number(d.Dispatched_Quantity_MT),
        Dispatch_Date: new Date(d.Dispatch_Date),
      }));
      await Dispatch.insertMany(docs);
      count = docs.length;
    } else if (type === "transport") {
      const docs = rawData.map((d) => ({
        Dispatch_ID: d.Dispatch_ID,
        Vehicle_Number: d.Vehicle_Number,
        Route_Name: d.Route_Name,
        Distance_KM: Number(d.Distance_KM),
        Start_Time: new Date(d.Start_Time),
        End_Time: new Date(d.End_Time),
      }));
      await Transport.insertMany(docs);
      count = docs.length;
    } else if (type === "receipt") {
      const docs = rawData.map((d) => ({
        Dispatch_ID: d.Dispatch_ID,
        GUS_Plant_Name: d.GUS_Plant_Name,
        Received_Quantity_MT: Number(d.Received_Quantity_MT),
        Receipt_Date: new Date(d.Receipt_Date),
      }));
      await Receipt.insertMany(docs);
      count = docs.length;
    }

    res.json({ message: `Successfully ingested ${count} records for ${type}` });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});

// 2. AGGREGATED OVERVIEW (Unified Data)
router.get("/dispatch/overview", async (req, res) => {
  try {
    const AggregationService = require("../services/aggregationService");
    const data = await AggregationService.getUnifiedData();
    res.json(data);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});

// 3. DASHBOARD STATS (Legacy / Simplified)
router.get("/dashboard-stats", async (req, res) => {
  try {
    const dispatchCount = await Dispatch.countDocuments();
    const transportCount = await Transport.countDocuments();
    const receiptCount = await Receipt.countDocuments();

    const anomalies = await ValidationService.validateChain();

    res.json({
      counts: {
        dispatch: dispatchCount,
        transport: transportCount,
        receipt: receiptCount,
      },
      anomalies,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 3. ML PREDICTION
router.get("/predict", async (req, res) => {
  try {
    const prediction = await runPrediction();
    res.json(prediction);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
