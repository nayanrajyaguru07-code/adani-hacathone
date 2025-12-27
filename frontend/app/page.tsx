"use client";
import { useEffect, useState } from "react";
import { getDispatchOverview } from "@/lib/api";
import StatsCard from "@/components/StatsCard";
import {
  Package,
  Truck,
  AlertTriangle,
  CheckCircle,
  Clock,
  TrendingDown,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function Home() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await getDispatchOverview();
      setData(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Derive Metrics from Unified Data
  const totalDispatch = data.length;
  const totalReceived = data.filter((d) => d.Received_Quantity_MT > 0).length;
  const totalLoss = data.reduce((acc, curr) => acc + (curr.Loss_MT || 0), 0);
  const totalDelay = data.filter(
    (d) => d.Status === "DELAY" || d.Delay_Hours > 0
  ).length;

  const statusCounts = {
    OK: data.filter((d) => d.Status === "OK").length,
    DELAY: data.filter((d) => d.Status === "DELAY").length,
    LOSS: data.filter((d) => d.Status === "LOSS").length,
    CRITICAL: data.filter((d) => d.Status === "CRITICAL").length,
  };

  const chartData = [
    { name: "On Time", val: statusCounts.OK },
    { name: "Delayed", val: statusCounts.DELAY },
    { name: "Loss Detected", val: statusCounts.LOSS },
    { name: "Critical/Missing", val: statusCounts.CRITICAL },
  ];

  if (loading)
    return (
      <div className="text-white p-10 animate-pulse">
        Loading Supply Chain Intelligence...
      </div>
    );

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-white mb-2">
          Supply Chain Control Tower
        </h2>
        <p className="text-slate-400">
          End-to-End Visibility: IUS → Transport → GUS
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          label="Total Movements"
          value={totalDispatch}
          icon={Package}
          color="blue"
          trend="Active Dispatches"
        />
        <StatsCard
          label="Completed Receipts"
          value={totalReceived}
          icon={CheckCircle}
          color="emerald"
          trend={`${Math.round(
            (totalReceived / totalDispatch) * 100 || 0
          )}% Completion`}
        />
        <StatsCard
          label="Total Quantity Loss"
          value={`${totalLoss.toFixed(1)} MT`}
          icon={TrendingDown}
          color="rose"
          trend="Material Mismatch"
        />
        <StatsCard
          label="Delayed Shipments"
          value={totalDelay}
          icon={Clock}
          color="amber"
          trend="Route Inefficiency"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Unified Table */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex flex-col h-[500px]">
          <div className="p-6 border-b border-slate-800 flex justify-between items-center">
            <h3 className="text-xl font-semibold text-white flex items-center gap-2">
              <Truck size={20} className="text-blue-500" />
              Live Transport Tracking
            </h3>
            <span className="text-xs font-mono text-slate-500 bg-slate-800 px-2 py-1 rounded">
              {data.length} Records
            </span>
          </div>

          <div className="overflow-auto flex-1 custom-scrollbar">
            <table className="w-full text-left text-sm text-slate-400">
              <thead className="bg-slate-950/50 text-slate-200 sticky top-0 z-10 font-medium">
                <tr>
                  <th className="p-4">Status</th>
                  <th className="p-4">Dispatch ID</th>
                  <th className="p-4">Route / Vehicle</th>
                  <th className="p-4 text-right">Stock (MT)</th>
                  <th className="p-4 text-right">Dispatched</th>
                  <th className="p-4 text-right">Received</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {data.map((row) => (
                  <tr
                    key={row.Dispatch_ID}
                    className="hover:bg-slate-800/50 transition-colors"
                  >
                    <td className="p-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                          row.Status === "OK"
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                            : row.Status === "DELAY"
                            ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                            : row.Status === "LOSS"
                            ? "bg-rose-500/10 text-rose-400 border-rose-500/20"
                            : "bg-slate-700 text-slate-300 border-slate-600"
                        }`}
                      >
                        {row.Status}
                      </span>
                    </td>
                    <td className="p-4 font-mono text-white">
                      {row.Dispatch_ID}
                    </td>
                    <td className="p-4">
                      <div className="text-white">{row.Route_Name}</div>
                      <div className="text-xs text-slate-500">
                        {row.Vehicle_Number}
                      </div>
                    </td>
                    <td className="p-4 text-right font-mono">
                      {row.Available_Stock_MT}
                    </td>
                    <td className="p-4 text-right font-mono text-blue-300">
                      {row.Dispatched_Quantity_MT}
                    </td>
                    <td className="p-4 text-right font-mono text-emerald-300">
                      {row.Received_Quantity_MT > 0
                        ? row.Received_Quantity_MT
                        : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Analytics Chart */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 h-[500px] flex flex-col">
          <h3 className="text-xl font-semibold text-white mb-6">
            Performance Distribution
          </h3>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                layout="vertical"
                margin={{ left: 20 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#334155"
                  horizontal={false}
                />
                <XAxis type="number" stroke="#94a3b8" />
                <YAxis
                  dataKey="name"
                  type="category"
                  stroke="#94a3b8"
                  width={100}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1e293b",
                    borderColor: "#334155",
                    color: "#fff",
                  }}
                  cursor={{ fill: "#334155", opacity: 0.2 }}
                />
                <Bar
                  dataKey="val"
                  fill="#6366f1"
                  radius={[0, 4, 4, 0]}
                  barSize={40}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-6 p-4 bg-slate-950 rounded-xl border border-slate-800">
            <div className="flex items-start gap-3">
              <AlertTriangle className="text-amber-500 shrink-0" size={20} />
              <div>
                <h4 className="text-sm font-medium text-white">
                  System Insight
                </h4>
                <p className="text-xs text-slate-400 mt-1">
                  {statusCounts.LOSS > 0
                    ? `${statusCounts.LOSS} dispatches show potential material pilferage > 1%.`
                    : "No significant material loss detected in current window."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
