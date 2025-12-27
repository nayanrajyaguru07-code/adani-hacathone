const { Dispatch, Transport, Receipt } = require("../models/Schemas");

const AggregationService = {
  getUnifiedData: async () => {
    // 1. Fetch all datasets
    const dispatches = await Dispatch.find().lean();
    const transports = await Transport.find().lean();
    const receipts = await Receipt.find().lean();

    // 2. Index for O(1) lookup
    const transportMap = new Map(transports.map((t) => [t.Dispatch_ID, t]));
    const receiptMap = new Map(receipts.map((r) => [r.Dispatch_ID, r]));

    // 3. Aggregate & Calculate Status
    const unifiedData = dispatches.map((d) => {
      const t = transportMap.get(d.Dispatch_ID);
      const r = receiptMap.get(d.Dispatch_ID);

      let status = "OK";
      let issues = [];

      // Logic: Missing Data
      if (!t) {
        status = "CRITICAL";
        issues.push("Missing Transport Info");
      }
      if (!r && t) {
        // If transport exists but no receipt yet
        // Check if it should have arrived? For now just say 'In Transit' or 'Missing Receipt'
        // User asked to join. If missing, maybe it's just not arrived.
        status = "IN_TRANSIT";
      }

      // Logic: Loss
      let loss = 0;
      if (r) {
        loss = d.Dispatched_Quantity_MT - r.Received_Quantity_MT;
        if (loss > d.Dispatched_Quantity_MT * 0.01) {
          status = "LOSS";
          issues.push(`High Loss: ${loss.toFixed(2)} MT`);
        }
      }

      // Logic: Delay
      let delayHours = 0;
      if (t) {
        const actualTime =
          (new Date(t.End_Time) - new Date(t.Start_Time)) / 36e5;
        const expectedTime = t.Distance_KM / 40; // 40km/h avg
        if (actualTime > expectedTime * 1.2) {
          if (status !== "CRITICAL") status = "DELAY";
          issues.push(`Delayed by ${(actualTime - expectedTime).toFixed(1)}h`);
          delayHours = actualTime - expectedTime;
        }
      }

      return {
        Dispatch_ID: d.Dispatch_ID,
        IUS_Plant_Name: d.IUS_Plant_Name,
        Available_Stock_MT: d.Available_Stock_MT,
        Dispatched_Quantity_MT: d.Dispatched_Quantity_MT,
        Dispatch_Date: d.Dispatch_Date,

        // Transport Fields
        Route_Name: t?.Route_Name || "N/A",
        Vehicle_Number: t?.Vehicle_Number || "N/A",
        Distance_KM: t?.Distance_KM || 0,
        Start_Time: t?.Start_Time || null,
        End_Time: t?.End_Time || null,

        // Receipt Fields
        GUS_Plant_Name: r?.GUS_Plant_Name || "N/A",
        Received_Quantity_MT: r?.Received_Quantity_MT || 0,

        // Calculated
        Status: status,
        Issues: issues,
        Loss_MT: loss > 0 ? loss : 0,
        Delay_Hours: delayHours > 0 ? delayHours : 0,
      };
    });

    return unifiedData;
  },
};

module.exports = AggregationService;
