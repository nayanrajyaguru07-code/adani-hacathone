import { LucideIcon } from "lucide-react";

interface StatsCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  color?: string;
}

const StatsCard = ({
  label,
  value,
  icon: Icon,
  trend,
  color = "blue",
}: StatsCardProps) => {
  const colorStyles =
    {
      blue: "from-blue-500 to-blue-700",
      emerald: "from-emerald-500 to-emerald-700",
      amber: "from-amber-500 to-amber-700",
      rose: "from-rose-500 to-rose-700",
      purple: "from-purple-500 to-purple-700",
    }[color] || "from-slate-700 to-slate-800";

  return (
    <div
      className={`relative overflow-hidden rounded-2xl p-6 bg-gradient-to-br ${colorStyles} shadow-lg text-white`}
    >
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm font-medium opacity-80">{label}</p>
          <h3 className="text-3xl font-bold mt-2">{value}</h3>
          {trend && <p className="text-xs mt-1 opacity-75">{trend}</p>}
        </div>
        <div className="p-3 bg-white/10 rounded-xl backdrop-blur-sm">
          <Icon size={24} className="text-white" />
        </div>
      </div>
      <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-white/10 rounded-full blur-2xl" />
    </div>
  );
};

export default StatsCard;
