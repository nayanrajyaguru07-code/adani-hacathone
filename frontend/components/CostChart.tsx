"use client";

import { PieChart, Pie, Tooltip, ResponsiveContainer, Cell } from "recharts";

const COLORS = ["#2563eb", "#16a34a"];

export default function CostChart({ totalCost, carbonCost }: any) {
  const data = [
    { name: "Other Costs", value: totalCost - carbonCost },
    { name: "Carbon Cost", value: carbonCost },
  ];

  return (
    <div className="bg-white text-black p-6 rounded-xl shadow">
      <h2 className="text-lg font-semibold mb-4">Cost Breakdown</h2>

      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            outerRadius={100}
            label
          >
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
