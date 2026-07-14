import { useState, useEffect } from 'react';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const BookingModal = ({ isOpen, onClose }: BookingModalProps) => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      setIsLoading(true);
      // Блокируем скролл фона
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      {/* Модальное окно */}
      <div 
        className="relative bg-white rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl animate-slide-up"
        onClick={(e) => e.stopPropagation()}
        style={{ height: '85vh' }}
      >
        {/* Кнопка закрытия */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm hover:bg-gray-100 flex items-center justify-center transition-all duration-300 hover:scale-110 hover:rotate-90 shadow-md"
        >
          <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Заголовок */}
        <div className="bg-[#5C6B5E] text-white p-6 text-center">
          <h2 className="text-2xl font-bold font-serif">Онлайн-запись</h2>
          <p className="text-white/80 text-sm mt-1">Выберите услугу и удобное время</p>
        </div>

        {/* Индикатор загрузки */}
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-5">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#5C6B5E] border-t-transparent" />
          </div>
        )}

        {/* iframe с DIKIDI */}
        <iframe
          src="https://dikidi.net/#widget=213542"
          className="w-full h-full border-0"
          title="DIKIDI Booking"
          onLoad={() => setIsLoading(false)}
          style={{ minHeight: '600px' }}
        />
      </div>
    </div>
  );
};

export default BookingModal;