const { Dispatch, Transport, Receipt } = require("../models/Schemas");

const ValidationService = {
  validateDispatch: async (data) => {
    const errors = [];
    // Strict adherence to CSV Validation Rules
    // Dispatched_Quantity_MT <= Available_Stock_MT
    if (data.Dispatched_Quantity_MT > data.Available_Stock_MT) {
      errors.push(
        `Dispatch ${data.Dispatch_ID}: Dispatched_Quantity_MT exceeds Available_Stock_MT.`
      );
    }
    const existing = await Dispatch.findOne({ Dispatch_ID: data.Dispatch_ID });
    if (existing) {
      errors.push(`Dispatch ${data.Dispatch_ID}: Dispatch_ID already exists.`);
    }
    return errors;
  },

  validateChain: async () => {
    // Cross-dataset validation using strict CSV keys
    const dispatches = await Dispatch.find().lean();
    const anomalies = [];

    for (const d of dispatches) {
      const t = await Transport.findOne({ Dispatch_ID: d.Dispatch_ID });
      const r = await Receipt.findOne({ Dispatch_ID: d.Dispatch_ID });

      if (!t) {
        anomalies.push({
          dispatch_id: d.Dispatch_ID,
          issue: "Missing Transport Record (clinker_transport_routes.csv)",
        });
        continue;
      }
      if (!r) {
        anomalies.push({
          dispatch_id: d.Dispatch_ID,
          issue: "Missing Receipt Record (clinker_gus.csv)",
        });
        continue;
      }

      // 1. Loss Mismatch: Dispatched vs Received
      const loss = d.Dispatched_Quantity_MT - r.Received_Quantity_MT;
      if (loss > d.Dispatched_Quantity_MT * 0.01) {
        // >1% loss
        anomalies.push({
          dispatch_id: d.Dispatch_ID,
          issue: `High Material Loss: ${loss.toFixed(2)} MT`,
        });
      }

      // 2. Transport Delay
      // Calculate travel time in hours
      const travelTime = (new Date(t.End_Time) - new Date(t.Start_Time)) / 36e5;
      // Expected time: Distance / 40kmph (Avg truck speed)
      const expectedTime = t.Distance_KM / 40;

      if (travelTime > expectedTime * 1.2) {
        // 20% buffer
        anomalies.push({
          dispatch_id: d.Dispatch_ID,
          issue: `Transport Delay: ${travelTime.toFixed(
            1
          )}h taken, expected ${expectedTime.toFixed(1)}h`,
        });
      }
    }
    return anomalies;
  },
};

module.exports = ValidationService;
