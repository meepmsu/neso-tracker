import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  TooltipProps
} from 'recharts';
import { AggregatedData, TimeFrame } from '../types';

interface MintChartProps {
  data: AggregatedData[];
  timeFrame: TimeFrame;
}

const CustomTooltip = ({ active, payload, label }: TooltipProps<number, string>) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border-2 border-orange-100 p-4 rounded-xl shadow-lg">
        <p className="text-gray-500 text-xs font-bold uppercase mb-1">{label}</p>
        <p className="text-orange-500 font-black text-xl">
          {payload[0].value} NESO
        </p>
        <p className="text-gray-400 text-xs font-medium">
           {(payload[0].payload as AggregatedData).count} Transações
        </p>
      </div>
    );
  }
  return null;
};

const MintChart: React.FC<MintChartProps> = ({ data, timeFrame }) => {
  const chartData = [...data].reverse(); 

  return (
    <div className="w-full h-[400px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          margin={{
            top: 20,
            right: 30,
            left: 20,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
          <XAxis 
            dataKey="date" 
            stroke="#94a3b8" 
            fontSize={12}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => {
               if (timeFrame === TimeFrame.WEEKLY) return value.split(' - ')[0]; 
               return value.substring(5); 
            }}
            fontWeight={600}
          />
          <YAxis 
            stroke="#94a3b8" 
            fontSize={12} 
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => `${value}`}
            fontWeight={600}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: '#fff7ed', opacity: 0.8 }} />
          <Bar 
            dataKey="amount" 
            fill="#f97316" 
            radius={[6, 6, 6, 6]} 
            maxBarSize={50}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default MintChart;