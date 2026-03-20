import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface Series {
  dataKey: string;
  name: string;
  color: string;
  unit?: string;
}

interface TrendLineChartProps {
  data: Record<string, unknown>[];
  series: Series[];
  xKey?: string;
  height?: number;
  yUnit?: string;
  formatX?: (val: string) => string;
}

export default function TrendLineChart({
  data,
  series,
  xKey = 'week',
  height = 220,
  yUnit = '',
  formatX,
}: TrendLineChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis
          dataKey={xKey}
          tick={{ fontSize: 11 }}
          tickFormatter={formatX ?? ((v) => v.slice(5))} // show MM-DD by default
        />
        <YAxis
          tick={{ fontSize: 11 }}
          unit={yUnit}
          width={40}
        />
        <Tooltip
          formatter={(value, name) => [
            `${value}${yUnit}`,
            name,
          ]}
          labelFormatter={(label) => `Week: ${label}`}
        />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        {series.map((s) => (
          <Line
            key={s.dataKey}
            type="monotone"
            dataKey={s.dataKey}
            name={s.name}
            stroke={s.color}
            strokeWidth={2}
            dot={{ r: 4 }}
            activeDot={{ r: 6 }}
            connectNulls={false}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
