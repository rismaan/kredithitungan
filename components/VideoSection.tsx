import React from 'react';
import { VIDEO_DATA } from '../constants';

export const VideoSection: React.FC = () => {
  return (
    <section id="videos" className="py-16 sm:py-24 bg-gray-950">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">Video Review Suzuki</h2>
          <p className="mt-4 text-lg text-gray-400">Tonton ulasan mendalam tentang mobil Suzuki favorit Anda.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          {VIDEO_DATA.map((video) => (
            <div key={video.videoId} className="bg-gray-800 rounded-lg overflow-hidden shadow-lg transform transition-transform duration-300 hover:-translate-y-1">
              <div className="aspect-w-16 aspect-h-9">
                <iframe
                  className="w-full h-full"
                  src={`https://www.youtube.com/embed/${video.videoId}`}
                  title={video.title}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  loading="lazy"
                ></iframe>
              </div>
              <div className="p-4">
                <h3 className="text-lg font-bold text-white">{video.title}</h3>
              </div>
            </div>
          ))}
        </div>
      </div>
      <style>{`
        .aspect-w-16 { position: relative; padding-bottom: 56.25%; }
        .aspect-h-9 { height: 0; }
        .aspect-w-16 > iframe { position: absolute; top: 0; left: 0; width: 100%; height: 100%; }
      `}</style>
    </section>
  );
};
