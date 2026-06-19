import { type LucideIcon } from "lucide-react";

interface SummaryCardProps {
  title: string;
  amount: number;
  icon: LucideIcon;
  color: string;
  bg: string;
}

export default function SummaryCard({ title, amount, icon: Icon, color, bg }: SummaryCardProps) {
  return (
    <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-center gap-3">
      <div
        className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
        style={{ backgroundColor: bg, color }}
      >
        <Icon className="w-5 h-5" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-gray-500 font-medium truncate">{title}</p>
        <p className="text-lg font-bold text-gray-800" style={{ color: amount < 0 ? "#ef4444" : undefined }}>
          ${Math.abs(amount).toFixed(2)}
        </p>
      </div>
    </div>
  );
}
