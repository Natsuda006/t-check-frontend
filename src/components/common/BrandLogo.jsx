import React from 'react';

/**
 * BrandLogo - ส่วนเสริมโลโก้ T-Check ที่มีลูกเล่น Animation
 * 
 * คุณลักษณะ:
 * - Entrance Animation: กล่องแต่ละใบจะค่อยๆ ขยับเข้ามาด้วยความเร็วที่ต่างกัน (Staggered)
 * - Presence: ตัวโลโก้จะขยับขึ้นลงเบาๆ (Floating) และมีการกะพริบของแสงจางๆ (Pulse Glow)
 * - Interactivity: เมื่อเอาเมาส์มาวาง กล่องจะขยายตัวและเรืองแสงมากขึ้น
 */
const BrandLogo = ({ className = "" }) => {
    return (
        <div className={`relative ${className}`}>
            {/* Ambient Glow behind the logo */}
            <div className="absolute inset-0 bg-[#4034AA]/20 dark:bg-[#5B50D6]/10 blur-[60px] rounded-full animate-logo-pulse"></div>

            {/* Logo Grid */}
            <div className="grid grid-cols-2 gap-3 w-40 h-40 md:w-56 md:h-56 relative z-10 animate-logo-float">
                
                {/* บนซ้าย (น้ำเงิน) */}
                <div 
                    className="bg-[#393196] rounded-tl-[48px] rounded-tr-xl rounded-bl-xl rounded-br-xl shadow-lg shadow-indigo-900/20 hover:scale-110 hover:shadow-indigo-500/30 transition-all duration-500 animate-logo-block"
                    style={{ animationDelay: '0.1s' }}
                ></div>

                {/* บนขวา (ม่วง) */}
                <div 
                    className="bg-[#A65CE5] rounded-tl-xl rounded-tr-[48px] rounded-bl-xl rounded-br-xl shadow-lg shadow-purple-900/20 hover:scale-110 hover:shadow-purple-500/30 transition-all duration-500 animate-logo-block"
                    style={{ animationDelay: '0.3s' }}
                ></div>

                {/* ล่างซ้าย (ม่วง) */}
                <div 
                    className="bg-[#A65CE5] rounded-tl-xl rounded-tr-xl rounded-bl-[48px] rounded-br-xl shadow-lg shadow-purple-900/20 hover:scale-110 hover:shadow-purple-500/30 transition-all duration-500 animate-logo-block"
                    style={{ animationDelay: '0.2s' }}
                ></div>

                {/* ล่างขวา (น้ำเงิน) */}
                <div 
                    className="bg-[#393196] rounded-tl-xl rounded-tr-xl rounded-bl-xl rounded-br-[48px] shadow-lg shadow-indigo-900/20 hover:scale-110 hover:shadow-indigo-500/30 transition-all duration-500 animate-logo-block"
                    style={{ animationDelay: '0.4s' }}
                ></div>
            </div>
        </div>
    );
};

export default BrandLogo;
