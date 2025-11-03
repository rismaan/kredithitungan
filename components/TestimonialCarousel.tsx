
import React, { useRef } from 'react';
import { TESTIMONIAL_DATA } from '../constants';
import { Testimonial } from '../types';

const TestimonialCard: React.FC<{ testimonial: Testimonial }> = ({ testimonial }) => (
    <div className="snap-center flex-shrink-0 w-64 sm:w-72">
        <div className="bg-gray-800 rounded-lg overflow-hidden shadow-lg transition-transform duration-300 hover:scale-105">
            <img 
                src={testimonial.imageUrl} 
                alt={`Testimonial from ${testimonial.customerName}`}
                className="w-full aspect-square object-cover"
                loading="lazy"
            />
            <div className="p-4 text-center">
                <p className="font-bold text-white text-lg truncate">{testimonial.customerName}</p>
                <p className="text-gray-400 text-sm">{testimonial.carUnit}</p>
            </div>
        </div>
    </div>
);


export const TestimonialCarousel: React.FC = () => {
    const scrollContainerRef = useRef<HTMLDivElement>(null);

    const scroll = (direction: 'left' | 'right') => {
        if (scrollContainerRef.current) {
            const scrollAmount = scrollContainerRef.current.offsetWidth * 0.8;
            scrollContainerRef.current.scrollBy({ 
                left: direction === 'left' ? -scrollAmount : scrollAmount, 
                behavior: 'smooth' 
            });
        }
    };

    return (
        <section className="py-16 sm:py-24 bg-gray-950">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12">
                    <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">Testimoni Pelanggan</h2>
                    <p className="mt-4 text-lg text-gray-400">Kepuasan mereka adalah prioritas kami.</p>
                </div>

                <div className="relative">
                    <div 
                        ref={scrollContainerRef} 
                        className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth scrollbar-hide space-x-6 sm:space-x-8 pb-4 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8"
                    >
                        {TESTIMONIAL_DATA.map((testimonial, index) => (
                           <TestimonialCard key={index} testimonial={testimonial} />
                        ))}
                    </div>

                    {/* Navigation Buttons */}
                    <div className="hidden md:block">
                        <button 
                            onClick={() => scroll('left')} 
                            className="absolute top-1/2 left-0 -translate-y-1/2 -translate-x-1/2 bg-gray-700/60 hover:bg-gray-700 text-white rounded-full w-12 h-12 flex items-center justify-center z-10 transition-colors"
                            aria-label="Previous testimonial"
                        >
                            <i className="fas fa-chevron-left"></i>
                        </button>
                        <button 
                            onClick={() => scroll('right')} 
                            className="absolute top-1/2 right-0 -translate-y-1/2 translate-x-1/2 bg-gray-700/60 hover:bg-gray-700 text-white rounded-full w-12 h-12 flex items-center justify-center z-10 transition-colors"
                            aria-label="Next testimonial"
                        >
                            <i className="fas fa-chevron-right"></i>
                        </button>
                    </div>
                </div>
            </div>
            <style>{`.scrollbar-hide::-webkit-scrollbar { display: none; } .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }`}</style>
        </section>
    );
};
