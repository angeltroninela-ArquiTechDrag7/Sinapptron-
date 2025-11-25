import React from 'react';

interface PanelProps {
    title?: string;
    children: React.ReactNode;
    className?: string;
    alert?: boolean;
    color?: 'gold' | 'cyan' | 'red';
}

const Panel: React.FC<PanelProps> = ({ title, children, className = '', alert = false, color = 'gold' }) => {
    
    const borderColor = color === 'cyan' ? 'border-[#00F0FF]/30' : 
                        color === 'red' ? 'border-[#FF3333]/30' : 
                        'border-[#C5A059]/30';

    const accentColor = color === 'cyan' ? 'border-[#00F0FF]' : 
                        color === 'red' ? 'border-[#FF3333]' : 
                        'border-[#C5A059]';
    
    const textColor = color === 'cyan' ? 'text-[#00F0FF]' : 
                      color === 'red' ? 'text-[#FF3333]' : 
                      'text-[#C5A059]';

    return (
        <div className={`relative bg-[rgba(8,12,20,0.75)] backdrop-blur-md border ${borderColor} p-4 flex flex-col transition-all duration-300 shadow-[0_0_15px_rgba(0,0,0,0.5)] ${className}`}>
            {/* Corners */}
            <div className={`absolute w-3 h-3 ${accentColor} border-t-2 border-l-2 -top-[1px] -left-[1px]`}></div>
            <div className={`absolute w-3 h-3 ${accentColor} border-t-2 border-r-2 -top-[1px] -right-[1px]`}></div>
            <div className={`absolute w-3 h-3 ${accentColor} border-b-2 border-l-2 -bottom-[1px] -left-[1px]`}></div>
            <div className={`absolute w-3 h-3 ${accentColor} border-b-2 border-r-2 -bottom-[1px] -right-[1px]`}></div>

            {/* Shield/Alert Icon */}
            {alert && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-[#030508] px-2 text-[#FF3333] text-xs font-bold border border-[#FF3333]">
                    ⚠️ ALERT
                </div>
            )}

            {/* Title */}
            {title && (
                <h3 className={`text-xs uppercase tracking-widest text-center border-b ${borderColor} pb-2 mb-3 ${textColor} font-bold`}>
                    {title}
                </h3>
            )}

            <div className="flex-grow relative">
                {children}
            </div>
        </div>
    );
};

export default Panel;