"use client";
import { useState } from "react";
import { getPrediction } from "@/lib/api";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Sparkles, TrendingUp, Calendar, AlertTriangle } from "lucide-react";

export default function ReportsPage() {
  const [prediction, setPrediction] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handlePredict = async () => {
    setLoading(true);
    try {
      const data = await getPrediction();
      setPrediction(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">
            Predictive Intelligence
          </h2>
          <p className="text-slate-400">
            ML-driven demand forecasting and anomaly detection
          </p>
        </div>
        <button
          onClick={handlePredict}
          disabled={loading}
          className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 rounded-xl text-white font-medium shadow-lg shadow-purple-900/20 transition-all flex items-center gap-2"
        >
          {loading ? (
            "Running Model..."
          ) : (
            <>
              <Sparkles size={18} />
              Generate Prediction
            </>
          )}
        </button>
      </div>

      {prediction && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 lg:col-span-2">
              <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                <TrendingUp size={20} className="text-purple-500" />
                Demand Forecast (Next 7 Days)
              </h3>
              <div className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={[
                      ...prediction.historical.slice(-10),
                      ...prediction.forecast,
                    ]}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis
                      dataKey="day"
                      stroke="#94a3b8"
                      label={{
                        value: "Day",
                        position: "insideBottom",
                        offset: -5,
                      }}
                    />
                    <YAxis stroke="#94a3b8" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#1e293b",
                        borderColor: "#334155",
                        color: "#fff",
                      }}
                      itemStyle={{ color: "#fff" }}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="demand"
                      stroke="#8b5cf6"
                      strokeWidth={3}
                      dot={{ r: 4 }}
                      name="Demand Trend"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-gradient-to-br from-purple-900/50 to-slate-900 border border-purple-500/20 rounded-2xl p-6">
                <h4 className="text-purple-300 font-medium mb-2">
                  Model Status
                </h4>
                <p className="text-2xl font-bold text-white mb-1">Active</p>
                <p className="text-sm text-slate-400">{prediction.message}</p>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <h4 className="text-slate-300 font-medium mb-4 flex items-center gap-2">
                  <Calendar size={18} />
                  Forecast Summary
                </h4>
                <div className="space-y-3">
                  {prediction.forecast
                    .slice(0, 3)
                    .map((item: any, idx: number) => (
                      <div
                        key={idx}
                        className="flex justify-between items-center py-2 border-b border-slate-800 last:border-0"
                      >
                        <span className="text-slate-400">Day {item.day}</span>
                        <span className="text-white font-mono">
                          {item.demand.toFixed(1)} MT
                        </span>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {!prediction && (
        <div className="flex flex-col items-center justify-center py-20 bg-slate-900/50 border border-dashed border-slate-800 rounded-2xl">
          <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mb-4">
            <TrendingUp size={32} className="text-slate-600" />
          </div>
          <h3 className="text-xl font-medium text-slate-300 mb-2">
            No Prediction Data
          </h3>
          <p className="text-slate-500 max-w-md text-center">
            Click "Generate Prediction" to run the regression model on current
            datasets and visualize future demand trends.
          </p>
        </div>
      )}
    </div>
  );
}
