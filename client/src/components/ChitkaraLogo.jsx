import React from 'react';

const ChitkaraLogo = ({ size = 'md', light = false, showTagline = true }) => {
  const iconSize = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-14 h-14' : 'w-11 h-11';
  const titleSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-xl';
  const subSize = size === 'sm' ? 'text-[9px]' : size === 'lg' ? 'text-xs' : 'text-[11px]';

  return (
    <div className="flex items-center gap-3 select-none">
      {/* Official Chitkara University Stylized Icon */}
      <div className={`${iconSize} rounded-lg bg-[#C4161C] p-2 flex flex-col justify-between shadow-md flex-shrink-0`}>
        <div className="w-full h-1.5 bg-white rounded-sm"></div>
        <div className="w-3/4 h-1.5 bg-white rounded-sm"></div>
        <div className="w-1/2 h-1.5 bg-white rounded-sm"></div>
      </div>

      <div className="flex flex-col">
        <div className={`font-black tracking-tight leading-none ${titleSize} ${light ? 'text-white' : 'text-slate-900'}`}>
          CHITKARA
        </div>
        <div className={`font-bold tracking-widest leading-tight ${subSize} ${light ? 'text-red-200' : 'text-[#C4161C]'}`}>
          UNIVERSITY
        </div>
        {showTagline && (
          <span className={`text-[10px] tracking-normal font-medium ${light ? 'text-slate-300' : 'text-slate-500'}`}>
            Punjab Campus • Rajpura
          </span>
        )}
      </div>
    </div>
  );
};

export default ChitkaraLogo;
