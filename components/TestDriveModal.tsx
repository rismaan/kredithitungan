import React, { useState } from 'react';
import { CAR_DATA, SALES_NAME, WHATSAPP_NUMBER } from '../constants';

interface TestDriveModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TestDriveModal: React.FC<TestDriveModalProps> = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState({
    name: '',
    carModel: CAR_DATA[0]?.name || '',
    address: '',
    phone: '',
    date: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.carModel || !formData.address || !formData.phone || !formData.date) {
        alert('Mohon lengkapi semua field.');
        return;
    }
    
    setIsSubmitting(true);
    
    const message = `Halo ${SALES_NAME}, saya ingin mengajukan permohonan Test Drive.

Berikut data saya:
- Nama: ${formData.name}
- Mobil: ${formData.carModel}
- Alamat: ${formData.address}
- No. Telepon: ${formData.phone}
- Tanggal Test Drive: ${new Date(formData.date).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}

Mohon konfirmasinya. Terima kasih.`;
    
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    
    window.open(whatsappUrl, '_blank');
    
    setIsSubmitting(false);
    onClose();
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/70 z-[60] flex items-center justify-center p-4 animate-fade-in"
      onClick={handleBackdropClick}
      aria-modal="true"
      role="dialog"
    >
      <div className="bg-gray-800 rounded-lg overflow-hidden shadow-2xl shadow-blue-500/20 w-full max-w-lg max-h-[90vh] flex flex-col transform animate-scale-in">
        <header className="p-4 flex justify-between items-center border-b border-gray-700 flex-shrink-0">
          <h3 className="text-2xl font-bold text-white">Formulir Test Drive</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors text-2xl leading-none"
            aria-label="Close modal"
          >
            &times;
          </button>
        </header>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-1">Nama Pemesan</label>
            <input 
              type="text" 
              name="name" 
              id="name" 
              value={formData.name}
              onChange={handleInputChange}
              className="w-full bg-gray-700 border border-gray-600 text-white rounded-md p-2 focus:ring-blue-500 focus:border-blue-500" 
              required 
            />
          </div>
          <div>
            <label htmlFor="carModel" className="block text-sm font-medium text-gray-300 mb-1">Mobil yang Diinginkan</label>
            <select 
              name="carModel" 
              id="carModel"
              value={formData.carModel}
              onChange={handleInputChange}
              className="w-full bg-gray-700 border border-gray-600 text-white rounded-md p-2 focus:ring-blue-500 focus:border-blue-500" 
              required
            >
              {CAR_DATA.map(car => (
                <option key={car.name} value={car.name}>{car.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="address" className="block text-sm font-medium text-gray-300 mb-1">Alamat Lengkap</label>
            <textarea 
              name="address" 
              id="address" 
              rows={3}
              value={formData.address}
              onChange={handleInputChange}
              className="w-full bg-gray-700 border border-gray-600 text-white rounded-md p-2 focus:ring-blue-500 focus:border-blue-500" 
              required 
            />
          </div>
          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-300 mb-1">Nomor Telepon (WhatsApp)</label>
            <input 
              type="tel" 
              name="phone" 
              id="phone" 
              value={formData.phone}
              onChange={handleInputChange}
              className="w-full bg-gray-700 border border-gray-600 text-white rounded-md p-2 focus:ring-blue-500 focus:border-blue-500" 
              required 
            />
          </div>
          <div>
            <label htmlFor="date" className="block text-sm font-medium text-gray-300 mb-1">Tanggal Test Drive</label>
            <input 
              type="date" 
              name="date" 
              id="date" 
              value={formData.date}
              onChange={handleInputChange}
              min={new Date().toISOString().split('T')[0]} // Set min date to today
              className="w-full bg-gray-700 border border-gray-600 text-white rounded-md p-2 focus:ring-blue-500 focus:border-blue-500" 
              required 
            />
          </div>
          <div className="pt-2">
            <button 
              type="submit" 
              disabled={isSubmitting}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md transition-colors disabled:bg-gray-500 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              <i className="fab fa-whatsapp"></i>
              <span>Kirim Permohonan via WhatsApp</span>
            </button>
          </div>
        </form>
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
        input[type="date"]::-webkit-calendar-picker-indicator {
          filter: invert(1);
        }
      `}</style>
    </div>
  );
};
