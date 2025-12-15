import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Line } from 'recharts';
import { GlucoseDataPoint } from '../types';

interface GlucoseChartProps {
  data: GlucoseDataPoint[];
  showHeartRate?: boolean;
}

const GlucoseChart: React.FC<GlucoseChartProps> = ({ data, showHeartRate = false }) => {
  const mainColor = '#0d9488'; // Teal-600
  const gradientId = 'colorGlucoseMain';

  const minValue = Math.min(...data.map(d => d.value));
  const maxValue = Math.max(...data.map(d => d.value));
  const yMin = Math.max(0, minValue - 20);
  const yMax = maxValue + 20;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart
        data={data}
        margin={{ top: 10, right: 0, left: -20, bottom: 0 }}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={mainColor} stopOpacity={0.2} />
            <stop offset="95%" stopColor={mainColor} stopOpacity={0} />
          </linearGradient>
        </defs>
        
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
        
        <XAxis 
          dataKey="time" 
          tick={{ fontSize: 10, fill: '#64748b', fontWeight: 600 }} 
          axisLine={false}
          tickLine={false}
        />
        <YAxis 
          domain={[yMin, yMax]} 
          tick={{ fontSize: 10, fill: '#94a3b8' }} 
          axisLine={false}
          tickLine={false}
        />
        
        <Tooltip 
          contentStyle={{ 
            backgroundColor: '#fff', 
            borderRadius: '12px', 
            border: '1px solid #e2e8f0', 
            color: '#0f172a',
            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' 
          }}
          itemStyle={{ color: '#0f172a' }}
          labelStyle={{ color: '#64748b' }}
        />
        
        <Area 
          type="monotone" 
          dataKey="value" 
          stroke={mainColor} 
          strokeWidth={3}
          fillOpacity={1} 
          fill={`url(#${gradientId})`} 
        />
        
        {showHeartRate && (
           <Line
             type="monotone"
             dataKey="heartRate"
             stroke="#f59e0b" // Amber-500
             strokeWidth={2}
             dot={false}
           />
        )}
      </AreaChart>
    </ResponsiveContainer>
  );
};

export default GlucoseChart;