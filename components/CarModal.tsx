import React, { useState, useEffect } from 'react';
import { CarModel } from '../types';
import { SALES_NAME, WHATSAPP_NUMBER } from '../constants';

interface CarModalProps {
  car: CarModel;
  isOpen: boolean;
  onClose: () => void;
}

const formatCurrency = (price: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
};

const CREDIT_PARAMS = [
  { years: 1, tenorMonths: 12, interest: 2.68, insurance: 6200100 },
  { years: 2, tenorMonths: 24, interest: 2.88, insurance: 12089395 },
  { years: 3, tenorMonths: 36, interest: 5.48, insurance: 17681885 },
  { years: 4, tenorMonths: 48, interest: 6.38, insurance: 22977570 },
  { years: 5, tenorMonths: 60, interest: 7.37, insurance: 27976450 },
];
const ADMIN_FEE = 1500000;
const FIDUCIA_FEE = 500000;

export const CarModal: React.FC<CarModalProps> = ({ car, isOpen, onClose }) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [activeTab, setActiveTab] = useState('details');
  const [selectedVariantIndex, setSelectedVariantIndex] = useState(0);
  
  // State for credit calculation mode
  const [creditCalcMode, setCreditCalcMode] = useState<'byDp' | 'byInstallment'>('byDp');

  // State for "Calculate by DP" - now represents Total DP Awal
  const [totalDpAmount, setTotalDpAmount] = useState<number | ''>('');
  const [creditResultsByDp, setCreditResultsByDp] = useState<any[]>([]);

  // State for "Calculate by Installment"
  const [desiredInstallment, setDesiredInstallment] = useState<number | ''>('');
  const [creditResultsByInstallment, setCreditResultsByInstallment] = useState<any[]>([]);


  useEffect(() => {
    if (isOpen) {
      setCurrentImageIndex(0);
      setActiveTab('details');
      setSelectedVariantIndex(0);
      setCreditCalcMode('byDp');
      setDesiredInstallment('');
      setTotalDpAmount('');
    }
  }, [isOpen]);

  // Initialize/reset Total DP amount when variant or mode changes
  useEffect(() => {
      if (isOpen && creditCalcMode === 'byDp') {
          const variantPrice = car.variants[selectedVariantIndex]?.price || 0;
          if (variantPrice > 0) {
              const defaultNetDP = variantPrice * 0.25;
              const loanPrincipal = variantPrice - defaultNetDP;
              const params = CREDIT_PARAMS[0]; // Use 1 year tenor for default calculation
              
              const totalInterest = loanPrincipal * (params.interest / 100) * params.years;
              const totalLoan = loanPrincipal + totalInterest;
              const monthlyInstallment = totalLoan / params.tenorMonths;
              const defaultTotalDP = defaultNetDP + ADMIN_FEE + FIDUCIA_FEE + params.insurance + monthlyInstallment;
              
              setTotalDpAmount(Math.ceil(defaultTotalDP / 1000) * 1000); // Round up to nearest thousand
          } else {
            setTotalDpAmount('');
          }
      }
  }, [isOpen, selectedVariantIndex, creditCalcMode, car.variants]);
  
  // "Calculate by DP" logic - Reversed calculation from Total DP
  useEffect(() => {
    const selectedVariant = car.variants[selectedVariantIndex];
    if (!selectedVariant || creditCalcMode !== 'byDp' || !totalDpAmount || Number(totalDpAmount) <= 0) {
        setCreditResultsByDp([]);
        return;
    }

    const calculateCredit = () => {
      const carPrice = selectedVariant.price;
      const totalDPAwal = Number(totalDpAmount);

      if (totalDPAwal < carPrice * 0.20) {
           setCreditResultsByDp([{ status: 'dp_too_low' }]);
           return;
      }
      
      const results = CREDIT_PARAMS.map(params => {
        const K1 = ADMIN_FEE + FIDUCIA_FEE + params.insurance;
        const K2 = (1 + (params.interest / 100) * params.years) / params.tenorMonths;
        
        if (1 - K2 === 0) { // Avoid division by zero
            return { tenor: `${params.tenorMonths} Bulan`, installment: 0, status: 'invalid_calc' };
        }
        
        const netDP = (totalDPAwal - K1 - carPrice * K2) / (1 - K2);

        if (netDP <= 0 || netDP >= carPrice) {
            return { tenor: `${params.tenorMonths} Bulan`, installment: 0, status: 'invalid_dp_range' };
        }

        const loanPrincipal = carPrice - netDP;
        const totalInterest = loanPrincipal * (params.interest / 100) * params.years;
        const totalLoan = loanPrincipal + totalInterest;
        const monthlyInstallment = totalLoan / params.tenorMonths;
        
        return {
          tenor: `${params.tenorMonths} Bulan`,
          totalDP: totalDPAwal,
          installment: monthlyInstallment,
          status: 'valid'
        };
      });
      setCreditResultsByDp(results);
    };

    calculateCredit();
  }, [car, selectedVariantIndex, totalDpAmount, creditCalcMode]);

  // "Calculate by Installment" logic
  useEffect(() => {
    if (creditCalcMode !== 'byInstallment' || !desiredInstallment || desiredInstallment < 100000) {
        setCreditResultsByInstallment([]);
        return;
    }
    const calculate = () => {
        const selectedVariant = car.variants[selectedVariantIndex];
        const carPrice = selectedVariant.price;
        const monthlyInstallment = Number(desiredInstallment);

        const results = CREDIT_PARAMS.map(params => {
            const totalLoan = monthlyInstallment * params.tenorMonths;
            const loanPrincipal = totalLoan / (1 + (params.interest / 100) * params.years);
            
            if (loanPrincipal > carPrice || loanPrincipal <= 0) {
                return {
                    tenor: `${params.tenorMonths} Bulan`, dpPercentage: 0, totalDP: 0, status: 'invalid_installment',
                };
            }

            const netDP = carPrice - loanPrincipal;
            const dpPercentage = (netDP / carPrice) * 100;
            const totalDPPaid = netDP + ADMIN_FEE + FIDUCIA_FEE + params.insurance + monthlyInstallment;
            
            let status = 'valid';
            if (dpPercentage < 20) status = 'dp_too_low';
            if (dpPercentage > 80) status = 'dp_too_high';

            return {
                tenor: `${params.tenorMonths} Bulan`, dpPercentage: dpPercentage, totalDP: totalDPPaid, status: status,
            };
        });
        setCreditResultsByInstallment(results);
    };
    calculate();
}, [car, selectedVariantIndex, desiredInstallment, creditCalcMode]);


  if (!isOpen) return null;

  const nextImage = () => setCurrentImageIndex((prev) => (prev + 1) % car.imageUrls.length);
  const prevImage = () => setCurrentImageIndex((prev) => (prev - 1 + car.imageUrls.length) % car.imageUrls.length);

  const createWhatsAppLink = (variantName: string) => {
    const message = `Halo ${SALES_NAME}, saya tertarik dengan promo ${car.name} ${variantName}. Mohon informasinya.`;
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  };
  
  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose();
  };

  const activeTabClass = "border-b-2 border-blue-400 text-white";
  const inactiveTabClass = "border-b-2 border-transparent text-gray-400 hover:text-gray-200";

  return (
    <div
      className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 animate-fade-in"
      onClick={handleBackdropClick} aria-modal="true" role="dialog"
    >
      <div className="bg-gray-800 rounded-lg overflow-hidden shadow-2xl shadow-blue-500/20 w-full max-w-2xl max-h-[90vh] flex flex-col transform animate-scale-in">
        <header className="px-6 pt-4 flex justify-between items-center flex-shrink-0">
          <h3 className="text-2xl font-bold text-white">{car.name}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors text-2xl leading-none" aria-label="Close modal">&times;</button>
        </header>
        
        <div className="flex border-b border-gray-700 px-6 mt-2">
            <button onClick={() => setActiveTab('details')} className={`py-3 px-4 text-sm font-medium transition-colors ${activeTab === 'details' ? activeTabClass : inactiveTabClass}`}>Detail & Harga</button>
            <button onClick={() => setActiveTab('credit')} className={`py-3 px-4 text-sm font-medium transition-colors ${activeTab === 'credit' ? activeTabClass : inactiveTabClass}`}>Simulasi Kredit</button>
        </div>

        <div className="p-6 overflow-y-auto">
          {activeTab === 'details' && (
            <>
              <div className="relative w-full h-64 mb-4 group rounded-md overflow-hidden">
                {car.imageUrls.map((url, index) => (
                  <img key={index} src={url} alt={`${car.name} image ${index + 1}`} className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ease-in-out ${index === currentImageIndex ? 'opacity-100' : 'opacity-0'}`} aria-hidden={index !== currentImageIndex} />
                ))}
                {car.imageUrls.length > 1 && (
                  <>
                    <button onClick={prevImage} className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/40 text-white rounded-full w-9 h-9 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity focus:opacity-100 z-10" aria-label="Previous Image"><i className="fas fa-chevron-left text-sm"></i></button>
                    <button onClick={nextImage} className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/40 text-white rounded-full w-9 h-9 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity focus:opacity-100 z-10" aria-label="Next Image"><i className="fas fa-chevron-right text-sm"></i></button>
                    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex space-x-2 z-10">
                      {car.imageUrls.map((_, index) => (<button key={index} onClick={() => setCurrentImageIndex(index)} className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${index === currentImageIndex ? 'bg-blue-500 scale-125' : 'bg-white/50 hover:bg-white/80'}`} aria-label={`Go to image ${index + 1}`} />))}
                    </div>
                  </>
                )}
              </div>
              <p className="text-gray-300 mb-6">{car.description}</p>
              <h4 className="text-xl font-semibold text-white mb-4">Daftar Varian & Harga</h4>
              <div className="space-y-3">
                {car.variants.map((variant) => (
                  <div key={variant.name} className="flex justify-between items-center bg-gray-700/50 p-3 rounded-md">
                    <div>
                      <p className="text-base font-semibold text-gray-200">{variant.name}</p>
                      <p className="text-sm text-blue-400 font-bold">{formatCurrency(variant.price)}</p>
                    </div>
                    <a href={createWhatsAppLink(variant.name)} target="_blank" rel="noopener noreferrer" className="bg-green-500 hover:bg-green-600 text-white text-xs font-bold py-2 px-3 rounded-full flex items-center space-x-1.5 transition-transform transform hover:scale-105 whitespace-nowrap"><i className="fab fa-whatsapp"></i><span>Tanya Promo</span></a>
                  </div>
                ))}
              </div>
            </>
          )}

          {activeTab === 'credit' && (
             <div className="space-y-6">
                <div>
                    <label htmlFor="carVariant" className="block text-sm font-medium text-gray-300 mb-1">Pilih Varian</label>
                    <select id="carVariant" value={selectedVariantIndex} onChange={(e) => setSelectedVariantIndex(Number(e.target.value))} className="w-full bg-gray-700 border border-gray-600 text-white rounded-md p-2 focus:ring-blue-500 focus:border-blue-500">
                        {car.variants.map((variant, index) => (<option key={variant.name} value={index}>{variant.name} - {formatCurrency(variant.price)}</option>))}
                    </select>
                </div>
                
                <div className="flex border-b border-gray-700 text-sm">
                    <button onClick={() => setCreditCalcMode('byDp')} className={`py-2 px-4 transition-colors ${creditCalcMode === 'byDp' ? 'border-b-2 border-blue-400 text-white' : 'text-gray-400 hover:text-gray-200'}`}>Hitung dari DP</button>
                    <button onClick={() => setCreditCalcMode('byInstallment')} className={`py-2 px-4 transition-colors ${creditCalcMode === 'byInstallment' ? 'border-b-2 border-blue-400 text-white' : 'text-gray-400 hover:text-gray-200'}`}>Hitung dari Angsuran</button>
                </div>

                {creditCalcMode === 'byDp' && (
                    <div className="animate-fade-in-fast space-y-6">
                        <div>
                            <label htmlFor="totalDpAmount" className="block text-sm font-medium text-gray-300 mb-1">Total DP Awal (Min. 20%)</label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">Rp</span>
                                <input 
                                    type="text"
                                    inputMode="numeric"
                                    id="totalDpAmount" 
                                    value={totalDpAmount === '' ? '' : new Intl.NumberFormat('id-ID').format(totalDpAmount)} 
                                    onChange={(e) => {
                                      const val = e.target.value.replace(/\./g, '');
                                      setTotalDpAmount(val === '' ? '' : parseInt(val, 10));
                                    }}
                                    className="w-full bg-gray-700 border border-gray-600 text-white rounded-md p-2 pl-8 focus:ring-blue-500 focus:border-blue-500" 
                                    placeholder="Contoh: 80.000.000"
                                />
                            </div>
                        </div>
                        <div>
                            <h4 className="text-lg font-semibold text-white mb-2">Hasil Simulasi</h4>
                            <div className="overflow-x-auto rounded-lg border border-gray-700">
                                <table className="w-full text-sm text-left text-gray-300">
                                    <thead className="text-xs text-gray-400 uppercase bg-gray-700/50">
                                        <tr>
                                            <th scope="col" className="px-4 py-3">Tenor</th><th scope="col" className="px-4 py-3">Total DP Awal</th><th scope="col" className="px-4 py-3">Angsuran / Bulan</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                      {creditResultsByDp.length > 0 ? (
                                        creditResultsByDp[0].status === 'dp_too_low' ? (
                                          <tr><td colSpan={3} className="text-center py-4 text-yellow-400">Total DP minimal 20% dari harga mobil.</td></tr>
                                        ) : (
                                          creditResultsByDp.map((result, index) => (
                                            <tr key={index} className="border-b border-gray-700 hover:bg-gray-700/40">
                                                <td className="px-4 py-3 font-medium text-gray-200">{result.tenor}</td>
                                                {result.status === 'valid' ? (
                                                  <>
                                                    <td className="px-4 py-3">{formatCurrency(result.totalDP)}</td>
                                                    <td className="px-4 py-3 font-bold text-blue-400">{formatCurrency(result.installment)}</td>
                                                  </>
                                                ) : (
                                                  <td colSpan={2} className="px-4 py-3 text-red-400">Total DP tidak valid untuk tenor ini.</td>
                                                )}
                                            </tr>
                                          ))
                                        )
                                      ) : (<tr><td colSpan={3} className="text-center py-4 text-gray-500">Masukkan Total DP yang valid.</td></tr>)}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}
                
                {creditCalcMode === 'byInstallment' && (
                    <div className="animate-fade-in-fast space-y-6">
                        <div>
                            <label htmlFor="desiredInstallment" className="block text-sm font-medium text-gray-300 mb-1">Angsuran per Bulan</label>
                             <div className="relative">
                                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">Rp</span>
                                <input 
                                  type="text"
                                  inputMode="numeric"
                                  id="desiredInstallment" 
                                  value={desiredInstallment === '' ? '' : new Intl.NumberFormat('id-ID').format(desiredInstallment)} 
                                  onChange={(e) => {
                                      const val = e.target.value.replace(/\./g, '');
                                      setDesiredInstallment(val === '' ? '' : parseInt(val, 10));
                                  }}
                                  className="w-full bg-gray-700 border border-gray-600 text-white rounded-md p-2 pl-8 focus:ring-blue-500 focus:border-blue-500" 
                                  placeholder="Contoh: 5.000.000"
                                />
                            </div>
                        </div>
                         <div>
                            <h4 className="text-lg font-semibold text-white mb-2">Hasil Simulasi</h4>
                             <div className="overflow-x-auto rounded-lg border border-gray-700">
                                <table className="w-full text-sm text-left text-gray-300">
                                    <thead className="text-xs text-gray-400 uppercase bg-gray-700/50">
                                        <tr><th scope="col" className="px-4 py-3">Tenor</th><th scope="col" className="px-4 py-3">DP (%)</th><th scope="col" className="px-4 py-3">Total DP Awal</th></tr>
                                    </thead>
                                    <tbody>
                                        {creditResultsByInstallment.length > 0 ? creditResultsByInstallment.map((result, index) => (
                                            <tr key={index} className="border-b border-gray-700 hover:bg-gray-700/40">
                                                <td className="px-4 py-3 font-medium text-gray-200">{result.tenor}</td>
                                                {result.status === 'valid' ? (<><td className="px-4 py-3">{result.dpPercentage.toFixed(1)}%</td><td className="px-4 py-3">{formatCurrency(result.totalDP)}</td></>) 
                                                : (<td colSpan={2} className={`px-4 py-3 ${result.status === 'dp_too_low' ? 'text-yellow-400' : 'text-red-400'}`}>
                                                    {result.status === 'dp_too_low' && `DP di bawah 20%`}
                                                    {result.status === 'dp_too_high' && `DP di atas 80%`}
                                                    {result.status === 'invalid_installment' && `Angsuran tidak valid`}
                                                </td>)}
                                            </tr>
                                        )) : (<tr><td colSpan={3} className="text-center py-4 text-gray-500">Masukkan angsuran yang diinginkan.</td></tr>)}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                </div>
                )}
                 <p className="text-xs text-gray-500 mt-3">*Perhitungan ini adalah estimasi. Total DP sudah termasuk DP Murni, Admin, Fidusia, Asuransi, dan Angsuran Pertama. Hubungi kami untuk penawaran final.</p>
             </div>
          )}
        </div>
      </div>
      <style>{`
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes scale-in { from { transform: scale(0.95); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        .animate-fade-in { animation: fade-in 0.2s ease-out forwards; }
        .animate-scale-in { animation: scale-in 0.2s ease-out forwards; }
        .animate-fade-in-fast { animation: fade-in 0.3s ease-out forwards; }
        input[type="number"]::-webkit-inner-spin-button, 
        input[type="number"]::-webkit-outer-spin-button { 
          -webkit-appearance: none; 
          margin: 0; 
        }
        input[type="number"] { -moz-appearance: textfield; }
        input[type="text"][inputMode="numeric"] { -moz-appearance: textfield; }
      `}</style>
    </div>
  );
};