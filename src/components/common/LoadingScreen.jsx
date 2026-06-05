import React from 'react';
import BrandLogo from './BrandLogo';

const LoadingScreen = () => {
    return (
        <div className="fixed inset-0 z-[9999] bg-white/95 dark:bg-gray-950/95 backdrop-blur-md flex flex-col items-center justify-center transition-all duration-500 animate-fade-in">
            <div className="relative flex flex-col items-center">
                
                {/* ใช้ BrandLogo ที่มี Animation สวยงามอยู่แล้ว มาย่อขนาดลง */}
                <div className="mb-8 scale-[0.6] sm:scale-75">
                    <BrandLogo />
                </div>
                
                {/* Text Loading แบบลอยขึ้นมาและกระพริบ */}
                <div className="flex flex-col items-center animate-fade-in-up delay-300">
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-gray-200 mb-4 tracking-widest font-prompt uppercase">
                        T-Check
                    </h2>
                    
                    {/* Bouncing dots */}
                    <div className="flex gap-2">
                        <div className="w-2.5 h-2.5 rounded-full bg-[#393196] dark:bg-[#5B50D6] animate-bounce" style={{ animationDelay: '0ms' }}></div>
                        <div className="w-2.5 h-2.5 rounded-full bg-[#5B50D6] dark:bg-[#8A84E2] animate-bounce" style={{ animationDelay: '150ms' }}></div>
                        <div className="w-2.5 h-2.5 rounded-full bg-[#A65CE5] dark:bg-[#C084FC] animate-bounce" style={{ animationDelay: '300ms' }}></div>
                    </div>
                </div>
                
            </div>
        </div>
    );
};

export default LoadingScreen;
