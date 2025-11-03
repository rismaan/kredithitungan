
import React, { useState, useEffect } from 'react';
import { SALES_NAME, HERO_BANNERS } from '../constants';

export const Hero: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % HERO_BANNERS.length);
    }, 5000); // Change slide every 5 seconds

    return () => clearTimeout(timer);
  }, [currentIndex]);

  const scrollToProducts = () => {
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section 
      className="relative h-[60vh] overflow-hidden bg-gray-900"
      aria-roledescription="carousel"
    >
      <div className="h-full">
        {HERO_BANNERS.map((banner, index) => (
          <div
            key={index}
            className="absolute top-0 left-0 h-full w-full bg-cover bg-center transition-opacity duration-1000 ease-in-out"
            style={{ 
              backgroundImage: `url('${banner.imageUrl}')`,
              opacity: index === currentIndex ? 1 : 0,
              zIndex: index === currentIndex ? 10 : 0
            }}
            aria-hidden={index !== currentIndex}
          >
            <div className="absolute inset-0 bg-black/60"></div>
            <div className="relative z-10 h-full flex flex-col items-center justify-center text-center px-4">
              <div className={`transition-all duration-700 ease-out ${index === currentIndex ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
                <h1 className="text-4xl md:text-6xl font-extrabold text-white drop-shadow-lg">
                  {banner.title}
                </h1>
                <p className="mt-4 text-lg md:text-xl text-gray-200 drop-shadow-md">
                  {banner.subtitle}
                  {index === 0 && (
                    <> - <span className="font-bold text-blue-300">{SALES_NAME}</span></>
                  )}
                </p>
                <button
                  onClick={scrollToProducts}
                  className="mt-8 bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-8 rounded-full text-lg transition-transform transform hover:scale-105 shadow-xl"
                >
                  Lihat Daftar Harga
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Navigation Dots */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex space-x-3">
        {HERO_BANNERS.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            className={`h-2.5 w-2.5 rounded-full transition-all duration-300 ${currentIndex === index ? 'bg-blue-500 scale-125' : 'bg-white/50 hover:bg-white/80'}`}
            aria-label={`Go to slide ${index + 1}`}
            aria-current={index === currentIndex}
          />
        ))}
      </div>
    </section>
  );
};