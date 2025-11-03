
import React, { useRef } from 'react';
import { ARTICLE_DATA } from '../constants';
import { Article } from '../types';

const ArticleCard: React.FC<{ article: Article }> = ({ article }) => (
    <a
        href={article.sourceUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="snap-center flex-shrink-0 w-80 sm:w-96 group block"
    >
        <div className="bg-gray-800 rounded-lg overflow-hidden shadow-lg transition-all duration-300 hover:shadow-blue-500/30 hover:-translate-y-1 h-full flex flex-col">
            <img
                src={article.imageUrl}
                alt={article.title}
                className="w-full h-48 object-cover"
                loading="lazy"
            />
            <div className="p-5 flex flex-col flex-grow">
                <h3 className="font-bold text-white text-xl mb-2 group-hover:text-blue-400 transition-colors">{article.title}</h3>
                <p className="text-gray-400 text-sm flex-grow">{article.excerpt}</p>
                <div className="mt-4 text-blue-400 font-semibold group-hover:text-blue-300">
                    Baca Selengkapnya &rarr;
                </div>
            </div>
        </div>
    </a>
);


export const ArticleCarousel: React.FC = () => {
    const scrollContainerRef = useRef<HTMLDivElement>(null);

    const scroll = (direction: 'left' | 'right') => {
        if (scrollContainerRef.current) {
            const scrollAmount = scrollContainerRef.current.offsetWidth * 0.9;
            scrollContainerRef.current.scrollBy({
                left: direction === 'left' ? -scrollAmount : scrollAmount,
                behavior: 'smooth'
            });
        }
    };

    return (
        <section className="py-16 sm:py-24 bg-gray-900">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12">
                    <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">Artikel & Tips</h2>
                    <p className="mt-4 text-lg text-gray-400">Informasi terbaru seputar dunia Suzuki.</p>
                </div>

                <div className="relative">
                    <div
                        ref={scrollContainerRef}
                        className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth scrollbar-hide space-x-6 sm:space-x-8 pb-4 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8"
                    >
                        {ARTICLE_DATA.map((article, index) => (
                           <ArticleCard key={index} article={article} />
                        ))}
                    </div>

                    {/* Navigation Buttons */}
                    <div className="hidden md:block">
                        <button
                            onClick={() => scroll('left')}
                            className="absolute top-1/2 left-0 -translate-y-1/2 -translate-x-1/2 bg-gray-700/60 hover:bg-gray-700 text-white rounded-full w-12 h-12 flex items-center justify-center z-10 transition-colors"
                            aria-label="Previous article"
                        >
                            <i className="fas fa-chevron-left"></i>
                        </button>
                        <button
                            onClick={() => scroll('right')}
                            className="absolute top-1/2 right-0 -translate-y-1/2 translate-x-1/2 bg-gray-700/60 hover:bg-gray-700 text-white rounded-full w-12 h-12 flex items-center justify-center z-10 transition-colors"
                            aria-label="Next article"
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