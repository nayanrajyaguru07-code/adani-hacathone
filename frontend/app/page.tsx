"use client";

import { useState } from "react";
import { runOptimization } from "./api/api";

import InventoryChart from "../components/InventoryChart";
import ModeChart from "../components/ModeChart";
import CostChart from "../components/CostChart";

export default function Dashboard() {
  const [file, setFile] = useState<File | null>(null);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const run = async () => {
    if (!file) return alert("Upload Excel file");
    setLoading(true);
    const res = await runOptimization(file);
    setData(res);
    setLoading(false);
  };

  return (
    <main className="min-h-screen px-6 py-10">
      <div className="max-w-7xl mx-auto">
        {/* HEADER */}
        <header className="flex flex-col md:flex-row md:items-center md:justify-between mb-10">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight">
              Clinker Optimization
            </h1>
            <p className="text-gray-400 mt-1">
              Multi-period • Carbon-aware • Cost optimized
            </p>
          </div>

          {/* Upload */}
          <div className="mt-6 md:mt-0 flex gap-3">
            <input
              type="file"
              accept=".xlsx"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="bg-white text-black rounded-lg px-3 py-2 text-sm"
            />
            <button
              onClick={run}
              className="bg-blue-600 hover:bg-blue-700 transition px-5 py-2 rounded-lg font-medium"
            >
              {loading ? "Optimizing..." : "Run Optimization"}
            </button>
          </div>
        </header>

        {/* KPI CARDS */}
        {data && (
          <>
            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
              <div className="glass p-6">
                <p className="text-gray-600 text-sm">Total Cost</p>
                <p className="text-3xl font-bold text-blue-700 mt-2">
                  ₹ {data.total_cost.toLocaleString()}
                </p>
              </div>

              <div className="glass p-6">
                <p className="text-gray-600 text-sm">Carbon Cost</p>
                <p className="text-3xl font-bold text-emerald-600 mt-2">
                  ₹ {data.cost_breakdown.carbon.toLocaleString()}
                </p>
              </div>

              <div className="glass p-6">
                <p className="text-gray-600 text-sm">Rail Trips</p>
                <p className="text-3xl font-bold mt-2">
                  {data.mode_trips.Rail}
                </p>
              </div>

              <div className="glass p-6">
                <p className="text-gray-600 text-sm">Road Trips</p>
                <p className="text-3xl font-bold mt-2">
                  {data.mode_trips.Road}
                </p>
              </div>
            </section>

            {/* CHART SECTION */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
              <InventoryChart inventory={data.inventory} />
              <ModeChart modeTrips={data.mode_trips} />
            </section>

            <section className="grid grid-cols-1">
              <CostChart
                totalCost={data.total_cost}
                carbonCost={data.cost_breakdown.carbon}
              />
            </section>
          </>
        )}

        {/* FOOTER */}
        <footer className="mt-16 text-center text-gray-500 text-sm">
          © 2025 Clinker Optimization Platform • Built for Adani Hackathon
        </footer>
      </div>
    </main>
  );
}
