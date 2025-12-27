const mongoose = require("mongoose");

// STRICTLY MATCHING CSV HEADERS
// 1) clinker_ius.csv
const DispatchSchema = new mongoose.Schema({
  Dispatch_ID: { type: String, required: true, unique: true },
  IUS_Plant_Name: String,
  Available_Stock_MT: Number,
  Dispatched_Quantity_MT: Number,
  Dispatch_Date: Date,
});

// 2) clinker_transport_routes.csv
const TransportSchema = new mongoose.Schema({
  Dispatch_ID: { type: String, required: true }, // FK
  Vehicle_Number: String,
  Route_Name: String,
  Distance_KM: Number,
  Start_Time: Date,
  End_Time: Date,
});

// 3) clinker_gus.csv
const ReceiptSchema = new mongoose.Schema({
  Dispatch_ID: { type: String, required: true }, // FK
  GUS_Plant_Name: String,
  Received_Quantity_MT: Number,
  Receipt_Date: Date,
});

module.exports = {
  Dispatch: mongoose.model("Dispatch", DispatchSchema),
  Transport: mongoose.model("Transport", TransportSchema),
  Receipt: mongoose.model("Receipt", ReceiptSchema),
};
