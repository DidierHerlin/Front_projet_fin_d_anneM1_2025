import React from 'react';
type StatisticsCardProps = {
  label: string;
  value: number;
  variant?: 'default' | 'yellow' | 'blue' | 'green' | 'purple' | 'red' | 'indigo' | 'cyan' | 'pink';
  icon?: string;
};

const variantStyles = {
  default: 'bg-gradient-to-br from-white to-gray-50 border-gray-200',
  yellow: 'bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200',
  blue: 'bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200',
  green: 'bg-gradient-to-br from-green-50 to-green-100 border-green-200',
  purple: 'bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200',
  red: 'bg-gradient-to-br from-red-50 to-red-100 border-red-200',
  indigo: 'bg-gradient-to-br from-indigo-50 to-indigo-100 border-indigo-200',
  cyan: 'bg-gradient-to-br from-cyan-50 to-cyan-100 border-cyan-200',
  pink: 'bg-gradient-to-br from-pink-50 to-pink-100 border-pink-200',
};

const variantTextStyles = {
  default: 'text-gray-700',
  yellow: 'text-yellow-800',
  blue: 'text-blue-800',
  green: 'text-green-800',
  purple: 'text-purple-800',
  red: 'text-red-800',
  indigo: 'text-indigo-800',
  cyan: 'text-cyan-800',
  pink: 'text-pink-800',
};

const variantValueStyles = {
  default: 'text-gray-900',
  yellow: 'text-yellow-900',
  blue: 'text-blue-900',
  green: 'text-green-900',
  purple: 'text-purple-900',
  red: 'text-red-900',
  indigo: 'text-indigo-900',
  cyan: 'text-cyan-900',
  pink: 'text-pink-900',
};

const variantIconBg = {
  default: 'bg-gray-100',
  yellow: 'bg-yellow-100',
  blue: 'bg-blue-100',
  green: 'bg-green-100',
  purple: 'bg-purple-100',
  red: 'bg-red-100',
  indigo: 'bg-indigo-100',
  cyan: 'bg-cyan-100',
  pink: 'bg-pink-100',
};

export const StatisticsCard: React.FC<StatisticsCardProps> = ({ 
  label, 
  value, 
  variant = 'default',
  icon
}) => {
  return (
    <div className={`rounded-2xl border p-5 shadow-sm transition-all duration-300 hover:shadow-md hover:scale-[1.02] ${variantStyles[variant]}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className={`text-sm mb-2 font-medium ${variantTextStyles[variant]}`}>{label}</p>
          <p className={`text-3xl font-bold ${variantValueStyles[variant]}`}>{value}</p>
        </div>
        {icon && (
          <div className={`p-3 rounded-xl ${variantIconBg[variant]}`}>
            <span className="text-xl">{icon}</span>
          </div>
        )}
      </div>
    </div>
  );
};