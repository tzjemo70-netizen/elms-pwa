interface Props {
  label: string;
  used: number;
  total: number;
  color?: string;
}

export default function LeaveBalanceCard({ label, used, total, color = '#3F51B5' }: Props) {
  const remaining = total - used;
  const percentage = total > 0 ? Math.round((remaining / total) * 100) : 0;

  return (
    <div className="bg-white rounded-xl p-4 border border-gray-100 hover:border-gray-200 transition-colors">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-gray-700">{label}</span>
        <span className="text-sm font-bold" style={{ color }}>
          {remaining}/{total}
        </span>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${percentage}%`,
            backgroundColor: color,
          }}
        />
      </div>
      <div className="mt-1 text-xs text-gray-400">
        {remaining} days remaining
      </div>
    </div>
  );
}
