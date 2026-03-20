type Pillar = 'utilization' | 'productivity' | 'business';

interface MetricCardProps {
  pillar: Pillar;
  title: string;
  value: string | number;
  subtitle?: string;
  valueColor?: string;
}

const pillarBorder: Record<Pillar, string> = {
  utilization: 'border-blue-500',
  productivity: 'border-orange-500',
  business: 'border-green-500',
};

const pillarValueColor: Record<Pillar, string> = {
  utilization: 'text-blue-700',
  productivity: 'text-orange-600',
  business: 'text-green-700',
};

export default function MetricCard({
  pillar,
  title,
  value,
  subtitle,
  valueColor,
}: MetricCardProps) {
  return (
    <div
      className={`bg-white rounded-lg shadow-sm border-t-4 ${pillarBorder[pillar]} p-4`}
    >
      <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
        {title}
      </p>
      <p
        className={`text-2xl font-bold ${valueColor ?? pillarValueColor[pillar]}`}
      >
        {value}
      </p>
      {subtitle && (
        <p className="text-xs text-gray-400 mt-1">{subtitle}</p>
      )}
    </div>
  );
}
