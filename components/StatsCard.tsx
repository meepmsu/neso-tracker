import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  colorClass: string;
}

const StatsCard: React.FC<StatsCardProps> = ({ title, value, subtitle, icon: Icon, colorClass }) => {
  // Extract the color name (e.g., 'text-orange-400' -> 'orange') to build dynamic bg classes
  const baseColor = colorClass.split('-')[1] || 'gray';

  return (
    <div className="bg-white border border-gray-100 rounded-3xl p-6 flex items-start justify-between shadow-sm hover:shadow-md transition-all duration-300 group">
      <div>
        <p className="text-gray-400 font-bold text-xs uppercase tracking-wider mb-2">{title}</p>
        <h3 className="text-3xl font-black text-gray-800 tracking-tight">{value}</h3>
        {subtitle && <p className="text-sm font-semibold text-gray-500 mt-1 bg-gray-100 inline-block px-2 py-0.5 rounded-md">{subtitle}</p>}
      </div>
      <div className={`p-4 rounded-2xl bg-${baseColor}-100 group-hover:scale-110 transition-transform duration-300`}>
        <Icon className={`w-8 h-8 ${colorClass}`} />
      </div>
    </div>
  );
};

export default StatsCard;