"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function ModeChart({ modeTrips }: any) {
  const data = Object.entries(modeTrips).map(([mode, trips]: any) => ({
    mode,
    trips,
  }));

  return (
    <div className="bg-white text-black p-6 rounded-xl shadow">
      <h2 className="text-lg font-semibold mb-4">Transport Mode Utilization</h2>

      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <XAxis dataKey="mode" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="trips" fill="#16a34a" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
