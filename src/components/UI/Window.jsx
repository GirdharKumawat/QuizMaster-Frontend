import React from "react";
import { Star, X } from "lucide-react";

const Window = ({
  title,
  children,
  baseColor = "bg-white",
  borderColor = "border-gray-900",
  icon: Icon,
  onClose,
}) => {
  return (
    <div
      className={`
      w-full h-full flex flex-col ${baseColor}
      border-[1.5px] ${borderColor}
      shadow-[4px_4px_0px_0px_rgba(0,0,0,0.85)]
      transition-all duration-200 animate-in fade-in slide-in-from-bottom-4
    `}
    >
      {/* Header */}
      <div className="flex justify-between items-center px-5 py-3 border-b-[1.5px] border-gray-900 bg-white select-none">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 bg-black text-white">
            {Icon ? <Icon size={15} /> : <Star size={15} />}
          </div>
          <h2 className="text-base md:text-lg font-bold uppercase tracking-tight">
            {title}
          </h2>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 bg-white border border-gray-900 hover:bg-[#FF6B6B] hover:text-white transition-colors cursor-pointer"
          >
            <X size={16} strokeWidth={2.5} />
          </button>
        )}
      </div>

      {/* Content */}
      <div className="p-5 md:p-6 overflow-y-auto custom-scrollbar flex-1 relative">
        <div className="relative z-10 h-full">{children}</div>
      </div>
    </div>
  );
};

export default Window;
