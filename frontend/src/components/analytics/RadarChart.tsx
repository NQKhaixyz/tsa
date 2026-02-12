'use client';

import {
  Radar,
  RadarChart as RechartsRadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import type { RadarPoint } from '@/types/analytics';

interface RadarChartProps {
  data: RadarPoint[];
}

export function RadarChart({ data }: RadarChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-[300px] text-gray-400 text-sm">
        Chưa có dữ liệu
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={320}>
      <RechartsRadarChart cx="50%" cy="50%" outerRadius="75%" data={data}>
        <PolarGrid stroke="#e5e7eb" />
        <PolarAngleAxis
          dataKey="subject"
          tick={{ fontSize: 11, fill: '#6b7280' }}
          tickLine={false}
        />
        <PolarRadiusAxis
          angle={90}
          domain={[0, 100]}
          tick={{ fontSize: 9, fill: '#9ca3af' }}
          tickCount={5}
          axisLine={false}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: 'white',
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
            fontSize: '13px',
          }}
          formatter={(value: number) => [`${value.toFixed(1)}%`, 'Điểm']}
        />
        <Radar
          name="Điểm"
          dataKey="score"
          stroke="#4f46e5"
          strokeWidth={2}
          fill="#6366f1"
          fillOpacity={0.2}
          dot={{ r: 4, fill: '#4f46e5', strokeWidth: 0 }}
        />
      </RechartsRadarChart>
    </ResponsiveContainer>
  );
}
