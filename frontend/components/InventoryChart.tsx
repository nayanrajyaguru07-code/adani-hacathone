"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function InventoryChart({ inventory }: any) {
  const data = Object.entries(inventory).map(([node, values]: any) => ({
    node,
    inventory: values[0],
  }));

  return (
    <div className="bg-white text-black p-6 rounded-xl shadow">
      <h2 className="text-lg font-semibold mb-4">Inventory Levels (tons)</h2>

      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <XAxis dataKey="node" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="inventory" fill="#2563eb" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
