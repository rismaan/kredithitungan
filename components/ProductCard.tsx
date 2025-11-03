import React, { useState } from 'react';
import { CarModel } from '../types';
import { CarModal } from './CarModal';

interface ProductCardProps {
  car: CarModel;
}

export const ProductCard: React.FC<ProductCardProps> = ({ car }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleCardClick = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  return (
    <>
      <div 
        className="bg-gray-800 rounded-lg overflow-hidden shadow-lg hover:shadow-blue-500/30 transition-all duration-300 flex flex-col cursor-pointer hover:-translate-y-1"
        onClick={handleCardClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && handleCardClick()}
      >
        <img src={car.imageUrls[0]} alt={car.name} className="w-full h-56 object-cover" />
        <div className="p-6 flex-grow flex flex-col">
          <h3 className="text-2xl font-bold text-white mb-4">{car.name}</h3>
          
          <div className="mt-auto w-full bg-blue-500 text-white font-bold py-3 px-4 rounded-md transition-colors duration-300 text-center">
            Cek Detail
          </div>
        </div>
      </div>
      <CarModal car={car} isOpen={isModalOpen} onClose={handleCloseModal} />
    </>
  );
};