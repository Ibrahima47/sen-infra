import React from 'react';

const StatsCard = ({ title, value, subtitle, icon: Icon, gradient, iconBg }) => {
  return (
    <div className={`card bg-gradient-to-br ${gradient} text-white shadow-lg`}>
      <div className="card-body">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-sm font-medium opacity-90">{title}</p>
            <h3 className="text-3xl font-bold mt-2">{value}</h3>
          </div>
          <div className={`${iconBg} p-3 rounded-lg`}>
            <Icon className="w-6 h-6" />
          </div>
        </div>
        <p className="text-xs opacity-80 mt-3">{subtitle}</p>
      </div>
    </div>
  );
};

export default StatsCard;