interface ProgressBarProps {
  label: string;
  value: number;
  max?: number;
  suffix?: string;
  color?: string;
  subLabel?: string;
}

export default function ProgressBar({
  label,
  value,
  max = 100,
  suffix = '%',
  color = '#2563eb',
  subLabel,
}: ProgressBarProps) {
  const pct = Math.min((value / max) * 100, 100);

  return (
    <div className="mb-3">
      <div className="flex justify-between items-center mb-1">
        <span className="text-sm text-gray-700 font-medium">{label}</span>
        <span className="text-sm font-bold text-gray-800">
          {value.toFixed(1)}{suffix}
          {subLabel && <span className="text-xs font-normal text-gray-400 ml-1">{subLabel}</span>}
        </span>
      </div>
      <div className="w-full bg-gray-100 rounded-full h-2">
        <div
          className="h-2 rounded-full transition-all"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}
