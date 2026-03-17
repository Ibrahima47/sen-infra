import React from "react";

const StatsCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  gradient,
  iconBg,
}) => {
  return (
    <div className="group relative">
      {/* Glow effect on hover */}
      <div
        className={`absolute -inset-0.5 bg-gradient-to-r ${gradient} rounded-2xl blur opacity-30 group-hover:opacity-100 transition duration-1000 group-hover:duration-200`}
      ></div>

      <div
        className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${gradient} 
                    p-4 sm:p-5 md:p-6 shadow-xl transition-all duration-300 hover:shadow-2xl hover:-translate-y-1`}
      >
        {/* Animated background pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 -left-4 w-56 h-56 sm:w-64 sm:h-64 bg-white rounded-full mix-blend-overlay filter blur-3xl animate-pulse"></div>
          <div
            className="absolute bottom-0 -right-4 w-56 h-56 sm:w-64 sm:h-64 bg-white rounded-full mix-blend-overlay filter blur-3xl animate-pulse"
            style={{ animationDelay: "1s" }}
          ></div>
        </div>

        {/* Decorative shapes */}
        <div className="absolute top-0 right-0 w-28 h-28 sm:w-32 sm:h-32 bg-white/5 rounded-full -mr-16 -mt-16 blur-2xl"></div>
        <div className="absolute bottom-0 left-0 w-20 h-20 sm:w-24 sm:h-24 bg-black/5 rounded-full -ml-12 -mb-12 blur-xl"></div>

        <div className="relative z-10">
          {/* Header with icon and trend */}
          <div className="flex justify-between items-start mb-4 sm:mb-5 md:mb-6">
            <div
              className={`${iconBg} p-2 sm:p-3 md:p-3.5 rounded-xl backdrop-blur-sm shadow-lg group-hover:scale-110 transition-transform duration-300`}
            >
              <Icon
                className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 text-white drop-shadow-lg"
                strokeWidth={2.5}
              />
            </div>

            {/* Trend indicator */}
            <div className="flex flex-col items-end gap-1 text-[9px] sm:text-[10px] md:text-xs">
              <div className="bg-white/20 backdrop-blur-md px-2 py-1 rounded-lg border border-white/30 shadow-lg">
                <span className="text-[9px] sm:text-[10px] md:text-xs font-bold text-white flex items-center gap-1">
                  <svg
                    className="w-2 h-2 sm:w-3 sm:h-3 md:w-3 md:h-3"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M5.293 9.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 7.414V15a1 1 0 11-2 0V7.414L6.707 9.707a1 1 0 01-1.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                  12%
                </span>
              </div>
              <span className="text-[8px] sm:text-[9px] md:text-xs text-white/80 font-medium">
                vs mois dernier
              </span>
            </div>
          </div>

          {/* Content */}
          <div className="space-y-2 sm:space-y-2.5 md:space-y-3">
            <p className="text-xs sm:text-sm md:text-sm font-semibold text-white/90 uppercase tracking-wider">
              {title}
            </p>
            <h3 className="text-2xl sm:text-3xl md:text-4xl font-black text-white tracking-tight drop-shadow-lg">
              {value}
            </h3>
            <div className="flex items-center gap-2 pt-2 border-t border-white/20">
              <div className="w-1.5 h-1.5 rounded-full bg-white/80 animate-pulse"></div>
              <p className="text-[9px] sm:text-xs md:text-xs text-white/90 font-medium leading-relaxed">
                {subtitle}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent pointer-events-none"></div>

        {/* Shine effect on hover */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12 translate-x-full group-hover:-translate-x-full transition-transform duration-1000"></div>
        </div>
      </div>
    </div>
  );
};

export default StatsCard;