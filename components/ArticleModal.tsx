
import React from 'react';
import { Article } from '../types';

interface ArticleModalProps {
  article: Article | null;
  isOpen: boolean;
  onClose: () => void;
}

export const ArticleModal: React.FC<ArticleModalProps> = ({ article, isOpen, onClose }) => {
  if (!isOpen || !article) return null;
  
  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 animate-fade-in"
      onClick={handleBackdropClick}
      aria-modal="true"
      role="dialog"
    >
      <div className="bg-gray-800 rounded-lg overflow-hidden shadow-2xl shadow-blue-500/20 w-full max-w-2xl max-h-[90vh] flex flex-col transform animate-scale-in">
        <header className="p-4 flex justify-between items-center border-b border-gray-700 flex-shrink-0">
          <h3 className="text-xl font-bold text-white">{article.title}</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors text-2xl leading-none"
            aria-label="Close modal"
          >
            &times;
          </button>
        </header>

        <div className="p-6 overflow-y-auto">
          <img src={article.imageUrl} alt={article.title} className="w-full h-64 object-cover rounded-md mb-4" />
          
          <div className="text-gray-300 leading-relaxed whitespace-pre-line">
            {article.content}
          </div>
        </div>
      </div>
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes scale-in {
          from { transform: scale(0.95); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        .animate-fade-in { animation: fade-in 0.2s ease-out forwards; }
        .animate-scale-in { animation: scale-in 0.2s ease-out forwards; }
      `}</style>
    </div>
  );
};
