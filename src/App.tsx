import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Menu,
  X,
  Phone,
  MapPin,
  Clock,
  Star,
  ChevronDown,
  Check,
} from 'lucide-react';
const globalStyles = `
  @keyframes slide-up {
    from {
      transform: translateY(100%);
      opacity: 0;
    }
    to {
      transform: translateY(0);
      opacity: 1;
    }
  }
  
  .animate-slide-up {
    animation: slide-up 0.3s ease-out;
  }
`;
// ─────────────────────────────────────────────
// CART CONTEXT
// ─────────────────────────────────────────────
import { createContext, useContext } from 'react';

interface CartItem {
  id: number;
  name: string;
  price: string;
  image?: string;
  quantity: number;
}

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: { id: number; name: string; price: string; image?: string }) => void;
  removeFromCart: (id: number) => void;
  updateQuantity: (id: number, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartTotal: number;
}

const CartContext = createContext<CartContextType | null>(null);

const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
};

const CartProvider = ({ children }: { children: React.ReactNode }) => {
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product: { id: number; name: string; price: string; image?: string }) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (id: number) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const updateQuantity = (id: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(id);
      return;
    }
    setCart(prev => prev.map(item => item.id === id ? { ...item, quantity } : item));
  };

  const clearCart = () => setCart([]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  
  const cartTotal = cart.reduce((sum, item) => {
    const price = parseInt(item.price.replace(/[^\d]/g, '')) || 0;
    return sum + price * item.quantity;
  }, 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQuantity, clearCart, cartCount, cartTotal }}>
      {children}
    </CartContext.Provider>
  );
};
const openTelegram = (message: string) => {
  window.open(`https://t.me/ChiantiPro?text=${encodeURIComponent(message)}`, '_blank');
};


const MSG_GENERAL = 'Алина, приветствую! 👋 \nХочу записаться к вам на услугу\nПодскажите, пожалуйста, свободное время';

// ─────────────────────────────────────────────
// HOOKS
// ─────────────────────────────────────────────

function useInView(threshold = 0.1) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    
    // Fallback для мобильных
    const timer = setTimeout(() => setInView(true), 800);
    
    const obs = new IntersectionObserver(
      ([entry]) => { 
        if (entry.isIntersecting) { 
          setInView(true); 
          obs.disconnect(); 
          clearTimeout(timer);
        } 
      },
      { threshold, rootMargin: '50px' }
    );
    obs.observe(el);
    return () => {
      obs.disconnect();
      clearTimeout(timer);
    };
  }, [threshold]);
  
  return { ref, inView };
}

function useCounter(target: number, duration: number, active: boolean) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!active) return;
    let start = 0;
    const step = Math.ceil(target / (duration / 40));
    const timer = setInterval(() => {
      start = Math.min(start + step, target);
      setCount(start);
      if (start >= target) clearInterval(timer);
    }, 40);
    return () => clearInterval(timer);
  }, [active, target, duration]);
  return count;
}

// ─────────────────────────────────────────────
// SVG ICONS  (outline, strokeWidth 1.6, all identical weight)
// ─────────────────────────────────────────────

const IconScissors = ({ color = "#4A5F6A", size = 22 }: { color?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="6" cy="6" r="3" /><circle cx="6" cy="18" r="3" />
    <line x1="20" y1="4" x2="8.12" y2="15.88" />
    <line x1="14.47" y1="14.48" x2="20" y2="20" />
    <line x1="8.12" y1="8.12" x2="12" y2="12" />
  </svg>
);

const IconGradCap = ({ color = '#4A5F6A', size = 22 }: { color?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 10L12 5 2 10l10 5 10-5z" />
    <path d="M6 12v5c0 1 2.5 3 6 3s6-2 6-3v-5" />
    <line x1="22" y1="10" x2="22" y2="15" />
  </svg>
);

const IconStar = ({ color = '#4A5F6A', size = 22 }: { color?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);

const IconPin = ({ color = '#4A5F6A', size = 22 }: { color?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

// Logo (header/footer)
const Logo = ({ size = 38 }: { size?: number }) => (
  <img
    src="/images/photo_2026-07-02_10-28-03-Photoroom.png"
    alt="Alina Chianti"
    width={size} height={size}
    style={{ width: size, height: size, objectFit: 'contain', mixBlendMode: 'multiply' }}
  />
);

// Service card icons (className API)
const ScissorsIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="6" cy="6" r="3" /><circle cx="6" cy="18" r="3" />
    <line x1="20" y1="4" x2="8.12" y2="15.88" />
    <line x1="14.47" y1="14.48" x2="20" y2="20" />
    <line x1="8.12" y1="8.12" x2="12" y2="12" />
  </svg>
);

const HeartIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
);

const PaletteIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="13.5" cy="6.5" r="2.5" /><circle cx="17.5" cy="10.5" r="2.5" />
    <circle cx="8.5" cy="7.5" r="2.5" /><circle cx="6.5" cy="12.5" r="2.5" />
    <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.644-.946 1.338-1.823-.897-2.565.718-5.323 3.404-5.852.872-.17 1.458-1.018 1.258-1.888C16.605 7.5 14.5 5 12 2z" />
  </svg>
);

// ─────────────────────────────────────────────
// SPLIT HOVER TEXT  (letter-by-letter bounce)
// ─────────────────────────────────────────────

const SplitHoverText = ({ text, className = '', noWrap = false }: { text: string; className?: string; noWrap?: boolean }) => {
  const [hovered, setHovered] = useState(false);
  return (
    <span
      className={`inline-flex ${noWrap ? '' : 'flex-wrap'} ${className}`}
      style={noWrap ? { whiteSpace: 'nowrap', overflow: 'visible' } : {}}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {text.split('').map((char, i) => (
        <span
          key={i}
          className="inline-block"
          style={{
            transform: hovered ? `translateY(${i % 2 === 0 ? -4 : 4}px)` : 'translateY(0)',
            transition: `transform 0.3s cubic-bezier(0.34,1.56,0.64,1) ${i * 0.025}s`,
            whiteSpace: char === ' ' ? 'pre' : 'normal',
            textShadow: 'none',
            filter: 'none',
          }}
        >
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
    </span>
  );
};

// ─────────────────────────────────────────────
// SPLIT TEXT  (entrance animation for hero)
// ─────────────────────────────────────────────

const SplitText = ({ text, className = '', delay = 0 }: { text: string; className?: string; delay?: number }) => {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(t);
  }, [delay]);
  return (
    <span className={className} aria-label={text}>
      {text.split('').map((char, i) => (
        <span
          key={i}
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? 'translateY(0) rotate(0deg)' : 'translateY(12px) rotate(3deg)',
            transition: `opacity 0.4s ease ${i * 0.03}s, transform 0.45s cubic-bezier(0.16,1,0.3,1) ${i * 0.03}s`,
            display: char === ' ' ? 'inline' : 'inline-block',
            whiteSpace: char === ' ' ? 'pre' : 'normal',
          }}
        >
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
    </span>
  );
};

// ─────────────────────────────────────────────
// SECTION HEADING with SplitHoverText
// ─────────────────────────────────────────────

const SectionHeading = ({ text, className = '', noWrap = false }: { text: string; className?: string; noWrap?: boolean }) => (
  <h2 
    className={`font-serif font-semibold text-gray-800 cursor-default ${className}`}
    style={{ 
      textShadow: 'none',
      filter: 'none',
      whiteSpace: noWrap ? 'nowrap' : 'normal'
    }}
  >
    <SplitHoverText text={text} noWrap={noWrap} />
  </h2>
);

// ─────────────────────────────────────────────
// BORDER BEAM  (rotating glow around card border)
// ─────────────────────────────────────────────

const BorderBeam = ({ size = 80, duration = 3, colorFrom = '#4A5F6A', colorTo = '#7E9BAF' }: {
  size?: number; duration?: number; colorFrom?: string; colorTo?: string;
}) => (
  <div
    className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden"
    aria-hidden="true"
  >
    <div
      className="absolute inset-0"
      style={{
        borderRadius: 'inherit',
        padding: '1.5px',
        background: 'transparent',
      }}
    >
      <div
        className="absolute rounded-full blur-sm"
        style={{
          width: size,
          height: size,
          background: `conic-gradient(${colorFrom}, ${colorTo}, transparent)`,
          animation: `border-beam-spin ${duration}s linear infinite`,
          transformOrigin: 'center',
          top: '50%',
          left: '50%',
          translate: '-50% -50%',
          zIndex: 0,
        }}
      />
    </div>
    <div
      className="absolute inset-[1.5px] rounded-2xl bg-white"
      style={{ zIndex: 1 }}
    />
  </div>
);

// ─────────────────────────────────────────────
// SERVICE CARD  (Border Beam on hover)
// ─────────────────────────────────────────────

const ServiceCard = ({
  service, index, inView,
}: {
  service: { title: string; price: string; icon: React.ComponentType<{ className?: string }> };
  index: number;
  inView: boolean;
}) => {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className="relative bg-white rounded-2xl p-7 border-2 hover:-translate-y-1 transition-all duration-300 cursor-default overflow-hidden"
      style={{
        borderColor: hovered ? 'transparent' : '#d4dde6',
        boxShadow: hovered ? '0 12px 40px rgba(74,95,106,0.13)' : '',
        opacity: inView ? 1 : 0,
        transform: inView ? (hovered ? 'translateY(-4px)' : 'translateY(0)') : 'translateY(24px)',
        transition: `opacity 0.6s ease ${index * 0.5}s, transform 0.6s ease ${index * 0.5}s, box-shadow 0.3s ease, border-color 0.3s ease`,
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Border Beam overlay — only visible on hover */}
      {hovered && (
        <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none" style={{ zIndex: 0 }}>
          {/* Rotating beam that traces the border */}
          <div
            className="absolute"
            style={{
              inset: 0,
              borderRadius: 'inherit',
              background: `conic-gradient(from var(--beam-angle), transparent 0%, transparent 85%, ${' #4A5F6A'} 90%, ${'#7E9BAF'} 95%, transparent 100%)`,
              WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
              WebkitMaskComposite: 'xor',
              maskComposite: 'exclude',
              padding: '1.5px',
              animation: 'beam-rotate 4s linear infinite',
            }}
          />
        </div>
      )}
      <service.icon className="w-8 h-8 mb-5 relative z-10" style={{ color: '#4A5F6A' } as React.CSSProperties} />
      <h3 className="font-serif text-xl font-semibold text-gray-800 mb-2 relative z-10">{service.title}</h3>
      <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100 relative z-10">
        <span className="font-semibold" style={{ color: '#4A5F6A' }}>{service.price}</span>
        <button
          onClick={() => openTelegram(`Приветствую! 👋\nХочу записаться к вам на услугу: ${service.title} — ${service.price}\nПодскажите, пожалуйста, свободное время`)}
          className="text-sm text-gray-400 font-medium transition-colors duration-200 hover:text-[#4A5F6A]"
        >
          Записаться →
        </button>
      </div>
    </div>
  );
};
// ─────────────────────────────────────────────
// 3D TILT CARD
// ─────────────────────────────────────────────
const ProductCard = ({ product, index, inView, animKey = 0, onOpen }: {
  product: { id: number; name: string; description: string; price: string; category: string; image?: string };
  index: number;
  inView: boolean;
  animKey?: number;
  onOpen?: () => void;
}) => {
  const { addToCart, cart, updateQuantity } = useCart();
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(false);

  // Проверяем, есть ли товар в корзине
  const cartItem = cart.find(item => item.id === product.id);
  const isInCart = !!cartItem;
  const quantity = cartItem?.quantity || 0;

  useEffect(() => {
    // На мобильных показываем сразу
    const isMobile = window.innerWidth < 768;
    const delay = isMobile ? 0 : index * 120;
    
    const t = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(t);
  }, [animKey, index]);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isInCart) {
      updateQuantity(product.id, quantity + 1);
    } else {
      addToCart({ id: product.id, name: product.name, price: product.price, image: product.image });
    }
  };

  const handleRemoveFromCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (quantity > 1) {
      updateQuantity(product.id, quantity - 1);
    } else {
      updateQuantity(product.id, 0); // Удаляет при quantity <= 0
    }
  };

  const orderProduct = () => {
    const message = `Здравствуйте! 👋 \nХочу заказать товар:\n${product.name} — ${product.price}\nПодскажите, есть ли в наличии и как можно получить?`;
    openTelegram(message);
  };

  return (
    <div
      onClick={onOpen}
      className="relative bg-white rounded-2xl overflow-hidden border-2 hover:-translate-y-2 transition-all duration-300 cursor-pointer flex flex-col"
      style={{
  borderColor: hovered ? 'transparent' : '#d4dde6',
  boxShadow: hovered ? '0 20px 50px rgba(74,95,106,0.15)' : '0 4px 15px rgba(0,0,0,0.05)',
  opacity: visible ? 1 : 0,
  transform: visible ? (hovered ? 'translateY(-8px) scale(1.02)' : 'translateY(0)') : 'translateY(30px)',
  transition: `opacity 0.7s ease, transform 0.7s ease, box-shadow 0.3s ease, border-color 0.3s ease`,
}}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Фото с кнопкой "Подробнее" */}
      <div className="aspect-[4/3] overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200 relative shrink-0">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = 'none';
            const placeholder = document.createElement('div');
            placeholder.className = 'w-full h-full flex items-center justify-center';
            placeholder.innerHTML = '<span className="text-gray-400 text-5xl opacity-40">📦</span>';
            (e.target as HTMLImageElement).parentElement?.appendChild(placeholder);
          }}
        />
        
        {/* Кнопка "Подробнее" */}
        <div className="absolute bottom-3 right-3 flex items-center gap-2 z-10">
          <button
            onClick={(e) => { e.stopPropagation(); onOpen?.(); }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-sm shadow-md hover:bg-white hover:shadow-lg transition-all duration-200"
          >
            <svg className="w-3.5 h-3.5" style={{ color: '#4A5F6A' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            <span className="text-xs font-medium" style={{ color: '#4A5F6A' }}>Подробнее</span>
          </button>
        </div>
      </div>

      {/* Информация */}
      <div className="p-5 md:p-6 flex flex-col flex-1">
        <h3 className="font-serif text-lg md:text-xl font-semibold text-gray-800 mb-2 leading-tight">{product.name}</h3>
        <p className="text-gray-500 text-sm leading-relaxed mb-4">{product.description}</p>
        
        {/* Цена и кнопка/счетчик */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-100 mt-auto">
          <span className="font-mono text-xl md:text-2xl font-bold" style={{ color: '#4A5F6A' }}>{product.price}</span>
          
          {isInCart ? (
            /* Счетчик количества */
            <div className="flex items-center gap-2">
              <button
                onClick={handleRemoveFromCart}
                className="w-8 h-8 rounded-full border-2 flex items-center justify-center transition-colors hover:bg-gray-100"
                style={{ borderColor: '#4A5F6A', color: '#4A5F6A' }}
              >
                −
              </button>
              <span className="w-8 text-center font-bold text-lg" style={{ color: '#4A5F6A' }}>
                {quantity}
              </span>
              <button
                onClick={handleAddToCart}
                className="w-8 h-8 rounded-full flex items-center justify-center transition-colors"
                style={{ backgroundColor: '#4A5F6A', color: '#fff' }}
              >
                +
              </button>
            </div>
          ) : (
            /* Кнопка "В корзину" */
            <button
              onClick={handleAddToCart}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-white text-sm font-medium transition-all duration-200 hover:shadow-lg active:scale-95"
              style={{ backgroundColor: '#4A5F6A' }}
              onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#3A4F5A')}
              onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#4A5F6A')}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              В корзину
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
// ─────────────────────────────────────────────
// ANIMATED COUNTER
// ─────────────────────────────────────────────

const AnimatedCounter = ({ target, label, inView, special, duration = 1200 }: { 
  target: number; 
  label: string; 
  inView: boolean; 
  special?: 'zero' | 'infinity';
  duration?: number;
}) => {
  const count = useCounter(target, duration, inView);
  return (
    <div className="text-center flex flex-col items-center justify-between h-32">
      <div className="flex items-center justify-center flex-1">
        {special === 'zero' ? (
          <p className="font-serif text-5xl md:text-6xl font-bold animate-pulse" style={{ color: '#4A5F6A' }}>0</p>
        ) : special === 'infinity' ? (
          <svg className="w-18 h-18 md:w-24 md:h-24" style={{ transform: 'translateY(8px)' }} viewBox="0 0 100 50" fill="none">
  {/* Фоновый бледный контур */}
  <path d="M20 25 C20 15,35 15,50 25 C65 35,80 35,80 25 C80 15,65 15,50 25 C35 35,20 35,20 25"
    stroke="rgba(74,95,106,0.2)" strokeWidth="4" strokeLinecap="round" />
  {/* Анимированная яркая линия */}
  <path d="M20 25 C20 15,35 15,50 25 C65 35,80 35,80 25 C80 15,65 15,50 25 C35 35,20 35,20 25"
    stroke="#4A5F6A" strokeWidth="4" strokeLinecap="round"
    strokeDasharray="80 120"
    style={{ animation: 'infinity-flow 3.5s linear infinite' }} />
</svg>
        ) : (
          <p className="font-serif text-5xl md:text-6xl font-bold" style={{ color: '#4A5F6A' }}>{count}+</p>
        )}
      </div>
      <p className="text-gray-400 text-sm mt-2">{label}</p>
    </div>
  );
};

// ─────────────────────────────────────────────
// STACKED REVIEWS
// ─────────────────────────────────────────────

const StackedSection = ({ testimonials, inView }: { testimonials: { text: string}[]; inView: boolean }) => {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [scrollDirection, setScrollDirection] = useState<'down' | 'up'>('down');
  const lastScrollRef = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    
    const onScroll = () => {
      const rect = el.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, -rect.top / (rect.height - window.innerHeight)));
      setScrollProgress(progress);
      
      // Определяем направление скролла
      const currentY = window.scrollY;
      if (currentY > lastScrollRef.current) {
        setScrollDirection('down');
      } else if (currentY < lastScrollRef.current) {
        setScrollDirection('up');
      }
      lastScrollRef.current = currentY;
    };
    
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  
  return (
    <div ref={containerRef} className="relative min-h-[600px] md:min-h-[500px]">
      {testimonials.map((t, i) => {
        const p = Math.max(0, Math.min(1, scrollProgress - i * 0.15));
        
        // При скролле вниз: карточки наслаиваются сверху (z-index уменьшается)
        // При скролле вверх: карточки наслаиваются снизу (z-index увеличивается)
        const zIndex = scrollDirection === 'down' 
          ? testimonials.length - i 
          : i + 1;
        
        return (
          <div 
            key={i} 
            className="sticky mb-3"
            style={{ 
              top: scrollDirection === 'down' ? '6rem' : 'auto',
              bottom: scrollDirection === 'up' ? '6rem' : 'auto',
              zIndex: zIndex,
              opacity: inView ? 1 - p * 0.3 : 0, 
              transform: inView 
                ? `translateY(${p * -30}px) scale(${1 - p * 0.05}) rotate(${(i % 2 === 0 ? -1 : 1) * p * 2}deg)` 
                : 'translateY(40px)', 
              transition: `opacity 0.5s ease ${i * 0.12}s, transform 0.5s ease ${i * 0.12}s` 
            }}
          >
            <div 
              className="bg-white rounded-2xl p-5 md:p-6 border border-gray-100 shadow-lg mx-auto max-w-2xl transition-shadow duration-300"
              onMouseEnter={e => (e.currentTarget.style.boxShadow = '0 25px 50px rgba(74,95,106,0.12)')}
              onMouseLeave={e => (e.currentTarget.style.boxShadow = '')}
            >
              <div className="flex gap-1 mb-3">
                {[...Array(5)].map((_, j) => (
                  <Star key={j} className="w-5 h-5 fill-current" style={{ color: '#4A5F6A' }} />
                ))}
              </div>
              <p className="text-gray-700 leading-relaxed mb-3 italic text-sm md:text-base font-medium whitespace-pre-line">
                «{t.text}»
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ─────────────────────────────────────────────
// SOCIAL BUTTON
// ─────────────────────────────────────────────

const SocialBtn = ({ href, icon, label, bgColor }: { href: string; icon: React.ReactNode; label: string; bgColor: string }) => (
  <a href={href} target="_blank" rel="noopener noreferrer"
    className="group relative flex items-center gap-3 px-4 py-2.5 bg-gray-700 rounded-full overflow-hidden transition-all duration-300 hover:scale-105" aria-label={label}>
    <span className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{ background: bgColor }} />
    <span className="relative z-10 w-5 h-5 flex items-center justify-center">{icon}</span>
    <span className="relative z-10 text-sm font-medium text-white/90">{label}</span>
  </a>
);

// ─────────────────────────────────────────────
// IMAGE ROW  (no SplitHoverText on title)
// ─────────────────────────────────────────────

const ImageRow = ({ images, title, inView, groupDelay = 0 }: { images: { src: string; label: string }[]; title: string; inView: boolean; groupDelay?: number }) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  
  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 500 + groupDelay * 1000);
    return () => clearTimeout(timer);
  }, [groupDelay]);
  
  const showContent = inView || isVisible;
  
  return (
    <div className="mb-10">
      <h3 className="font-serif text-lg font-semibold text-gray-700 mb-5 text-center">{title}</h3>
      
      {/* Мобильная версия — горизонтальный скролл */}
      <div className="md:hidden">
  <div className="flex gap-3 overflow-x-auto pb-4 snap-x snap-mandatory px-4" 
       style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
    {images.map((img, i) => (
      <div 
        key={img.src}
        className="flex-shrink-0 w-64 h-80 rounded-2xl overflow-hidden shadow-lg snap-start"
        style={{ 
          opacity: showContent ? 1 : 0, 
          transform: showContent ? 'translateY(0)' : 'translateY(20px)', 
          transition: `opacity 0.6s ease ${groupDelay + i * 0.15}s, transform 0.6s ease ${groupDelay + i * 0.15}s`
        }}
      >
        <img 
          src={img.src} 
          alt={img.label} 
          className="w-full h-full object-cover" 
        />
        <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/70 to-transparent">
          <p className="text-white font-semibold text-sm">{img.label}</p>
        </div>
      </div>
    ))}
  </div>
</div>

      {/* Десктопная версия — карусель (старая) */}
      <div className="hidden md:block relative h-72 w-full">
        {images.map((img, i) => {
          const isHovered = hoveredIndex === i;
          const offset = (i - (images.length - 1) / 2) * 115;
          return (
            <div 
              key={img.src}
              className="absolute w-52 h-72 rounded-2xl overflow-hidden shadow-xl cursor-pointer transition-all duration-500 ease-out"
              style={{ 
  left: '50%', 
  top: 0, 
  transform: `translateX(calc(-50% + ${offset}px)) translateY(${isHovered ? -14 : 0}px) scale(${isHovered ? 1.12 : 1}) rotate(${isHovered ? 0 : (i % 2 === 0 ? -4 : 4)}deg)`, 
  zIndex: isHovered ? 20 : i + 1, 
  opacity: showContent ? 1 : 0, 
  transition: `opacity 0.6s ease ${groupDelay + i * 0.15}s`,
  transitionDelay: showContent ? `${groupDelay + i * 0.15}s` : '0s' 
}}
              onMouseEnter={() => setHoveredIndex(i)} 
              onMouseLeave={() => setHoveredIndex(null)}
            >
              <img 
                src={img.src} 
                alt={img.label} 
                className="w-full h-full object-cover transition-transform duration-500" 
                style={{ transform: isHovered ? 'scale(1.08)' : 'scale(1)' }} 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent transition-opacity duration-300" style={{ opacity: isHovered ? 1 : 0 }}>
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <p className="text-white font-semibold text-sm">{img.label}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────
// RIPPLE BUTTON
// ─────────────────────────────────────────────

const RippleButton = ({ children, href, className = '', ...props }: { children: React.ReactNode; href: string; className?: string; [key: string]: unknown }) => {
  const ref = useRef<HTMLAnchorElement>(null);
  const [ripples, setRipples] = useState<{ x: number; y: number; id: number }[]>([]);
  const handleClick = useCallback((e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const id = Date.now();
    setRipples(p => [...p, { x: e.clientX - rect.left, y: e.clientY - rect.top, id }]);
    setTimeout(() => setRipples(p => p.filter(r => r.id !== id)), 600);
  }, []);
  return (
    <a ref={ref} href={href} onClick={handleClick} className={`relative overflow-hidden ${className}`} {...props}>
      {ripples.map(r => <span key={r.id} className="absolute rounded-full bg-white/40 pointer-events-none" style={{ left: r.x - 50, top: r.y - 50, width: 100, height: 100, transform: 'scale(0)', animation: 'ripple 0.6s ease-out forwards' }} />)}
      {children}
    </a>
  );
};

// ─────────────────────────────────────────────
// DATA
// ─────────────────────────────────────────────

const services = [
  { title: 'Женская стрижка', price: '1500₽', icon: ScissorsIcon },
  { title: 'Мужская стрижка', price: '1500₽', icon: ScissorsIcon },
  { title: 'Детская стрижка', price: '1000₽', icon: HeartIcon },
  { title: 'Окрашивание',     price: '4000₽', icon: PaletteIcon },
];

const portfolioRows = {
  female: [
    { src: '/images/5555.jpg', label: 'Текстурное каре' },
    { src: '/images/6666.jpg', label: 'Кудри' },
    { src: '/images/7777.jpg', label: 'Гладкое каре' },
    { src: '/images/8888.jpg', label: 'Градуированный боб' },
  ],
  male: [
    { src: '/images/photo_2026-07-02_23-24-36.jpg', label: 'Фейд' },
    { src: '/images/photo_2026-07-02_23-24-40.jpg', label: 'Классика' },
    { src: '/images/g.jpg', label: 'Андеркат' },
    { src: '/images/h.jpg', label: 'Кроп' },
  ],
  kids: [
    { src: '/images/dk.jpg', label: 'Длинное каре' },
    { src: '/images/d.jpg', label: 'Кородкое каре' },
    { src: '/images/hghghgh.jpg', label: 'Текстурный кроп' },
    { src: '/images/ff.jpg', label: 'Детский фейд' },
  ],
  color: [
    { src: '/б.jpg', label: 'Блонд' },
    { src: '/5.jpg', label: 'Каштан' },
    { src: '/images/4.jpg', label: 'Балаяж' },
    { src: '/images/6.jpg', label: 'Креатив' },
  ],
};
// Данные о продуктах по категориям
const productCategoryInfo: Record<string, { usage: string; composition: string; marketing: string }> = {
  'Аксессуары': {
    marketing: 'Элегантный аксессуар, созданный с заботой о ваших волосах. Сочетает эстетику и функциональность — идеальное дополнение к ежедневному уходу.',
    usage: 'Используйте ежедневно для бережной фиксации волос. Храните в сухом месте, стирайте при необходимости вручную в прохладной воде.',
    composition: 'Натуральные материалы высокого качества. Точный состав уточняйте у мастера.',
  },
  'Шампуни': {
    marketing: 'Инновационная формула, разработанная профессионалами. Мягко очищает, не нарушая естественный баланс кожи головы, и подготавливает волосы к дальнейшему уходу.',
    usage: 'Нанесите небольшое количество на влажные волосы, вспеньте массажными движениями, смойте тёплой водой. При необходимости повторите.',
    composition: 'Aqua, Sodium Laureth Sulfate, Cocamidopropyl Betaine, Glycerin, Panthenol, Parfum, Citric Acid.',
  },
  'Маски и бальзамы': {
    marketing: 'Глубокое питание и восстановление в одном продукте. Возвращает волосам силу, блеск и шелковистость уже после первого применения.',
    usage: 'Нанесите на вымытые влажные волосы, избегая корней. Оставьте на 3-5 минут, затем тщательно смойте тёплой водой.',
    composition: 'Aqua, Cetearyl Alcohol, Behentrimonium Chloride, Argania Spinosa Kernel Oil, Hydrolyzed Keratin, Tocopherol, Parfum.',
  },
  'Спреи и стайлинг': {
    marketing: 'Лёгкая текстура, мощная фиксация. Создаёт идеальную основу для укладки, защищая волосы от термического воздействия и внешних факторов.',
    usage: 'Распылите на влажные или сухие волосы с расстояния 20-30 см. Не смывать. При необходимости уложите феном или оставьте сохнуть естественно.',
    composition: 'Aqua, PVP, VP/VA Copolymer, Panthenol, Hydrolyzed Wheat Protein, Phenoxyethanol, Parfum.',
  },
  'Масла и уход': {
    marketing: 'Концентрат природных масел для преображения волос. Мгновенно впитывается, не утяжеляя, придаёт зеркальный блеск и устраняет пушистость.',
    usage: 'Разотрите 2-3 капли в ладонях и нанесите на длину волос, избегая корней. Можно использовать на влажные волосы перед сушкой или на сухие для финиша.',
    composition: 'Cyclopentasiloxane, Dimethiconol, Argania Spinosa Kernel Oil, Macadamia Ternifolia Seed Oil, Tocopherol, Parfum.',
  },
  'Наборы': {
    marketing: 'Продуманная комбинация средств для комплексного ухода. Выгоднее, чем покупать по отдельности, и гарантирует синергию всех компонентов.',
    usage: 'Используйте средства в рекомендованной последовательности: шампунь → маска/бальзам → спрей/масло. Подробная инструкция вложена в набор.',
    composition: 'Состав каждого средства указан на индивидуальной упаковке.',
  },
  'Дополнительно': {
    marketing: 'Уникальный продукт ручной работы, созданный с душой. Дополнит ваш уход и подарит новые приятные ощущения.',
    usage: 'Способ применения указан на упаковке продукта.',
    composition: 'Натуральные компоненты. Точный состав уточняйте у мастера.',
  },
};

// Индивидуальные переопределения для конкретных товаров (по id)
const productOverrides: Record<number, { marketing?: string; usage?: string; composition?: string }> = {
  1: {
    marketing: 'Миниатюрная шёлковая резинка для тонких и средних волос. Не оставляет заломов и бережно фиксирует хвост или пучок.',
    composition: '100% натуральный шёлк высшего сорта (Mulberry Silk), эластичная нить.',
  },
  4: {
    marketing: 'Мягкое махровое полотенце в форме тюрбана. Впитывает влагу в 3 раза быстрее обычного полотенца, сокращая время сушки.',
    usage: 'После мытья оберните волосы полотенцем, закрепите резинкой или пуговицей. Носите 10-15 минут, затем досушите естественным путём.',
    composition: 'Микрофибра премиум-класса (80% полиэстер, 20% полиамид), мягкая резинка.',
  },
  9: {
    marketing: 'Базовый шампунь для ежедневного применения. Деликатно очищает, сохраняя естественную защиту волос и кожи головы.',
    composition: 'Aqua, Sodium Cocoyl Isethionate, Cocamidopropyl Betaine, Glycerin, Aloe Barbadensis Leaf Juice, Panthenol, Parfum.',
  },
  11: {
    marketing: 'Сухой шампунь для блондинок — спасение между окрашиваниями. Освежает корни, убирает жирность и не оставляет белого налёта.',
    usage: 'Встряхните баллон. Распылите на корни с расстояния 20 см. Подождите 1-2 минуты, затем тщательно вычешите остатки щёткой.',
    composition: 'Butane, Isobutane, Propane, Oryza Sativa Starch, Silica, CI 77891 (для нейтрализации жёлтого оттенка), Parfum.',
  },
  27: {
    marketing: 'Универсальное масло для всех типов волос. Мгновенно преображает даже самые повреждённые волосы, придавая им здоровый вид.',
    composition: 'Cyclopentasiloxane, Dimethiconol, Argania Spinosa Kernel Oil, Macadamia Ternifolia Seed Oil, Linum Usitatissimum Seed Oil, Tocopherol, Parfum.',
  },
};
const products = [
  // АКСЕССУАРЫ
  { id: 1, name: 'Шёлковая резиночка (маленькая)', price: '700₽', category: 'Аксессуары', description: 'Нежная шёлковая резинка для бережной фиксации волос', image: '/images/mal.jpg' },
  { id: 2, name: 'Шёлковая резиночка (средняя)', price: '1200₽', category: 'Аксессуары', description: 'Средний размер для хвостов и пучков', image: '/images/sred.jpg' },
  { id: 3, name: 'Шёлковая резиночка (большая)', price: '2500₽', category: 'Аксессуары', description: 'Большой размер для густых волос', image: '/images/bolsh.jpg' },
  { id: 4, name: 'Полотенце-тюрбан', price: '2200₽', category: 'Аксессуары', description: 'Мягкое полотенце для быстрой сушки волос', image: '/images/tyrban.jpg' },
  { id: 5, name: 'Полотенце-тюрбан с резинкой', price: '2800₽', category: 'Аксессуары', description: 'Удобная фиксация без дополнительных зажимов', image: '/images/tyrbanrez.jpg' },
  { id: 6, name: 'Лента для тюрбана', price: '800₽', category: 'Аксессуары', description: 'Декоративная лента для украшения тюрбана', image: '/images/lenta.webp' },
  { id: 7, name: 'Косметичка', price: '2200₽', category: 'Аксессуары', description: 'Стильная косметичка для хранения средств',image: '/images/kosm.jpg'}, 
  { id: 8, name: 'Браслетик ручной работы', price: '2200₽', category: 'Аксессуары', description: 'Натуральные камни для энергии и гармонии',image: '/images/brasletik.jpg' },
  
  // ШАМПУНИ
  { id: 9, name: 'Шампунь', price: '1900₽', category: 'Шампуни', description: 'Бережное очищение для ежедневного использования', image: '/images/sh.webp' },
  { id: 10, name: 'Шампунь для объёма', price: '1800₽', category: 'Шампуни', description: 'Придаёт волосам лёгкость и прикорневой объём', image: '/images/morocan.jpg' },
  { id: 11, name: 'Сухой шампунь для блонд (200мл)', price: '2500₽', category: 'Шампуни', description: 'Освежает волосы без воды, идеален для блонда', image: '/images/43.webp' },
  { id: 12, name: 'Сухой шампунь для блонд (65мл)', price: '1500₽', category: 'Шампуни', description: 'Компактный формат для сумочки', image: '/images/blond.webp' },
  { id: 13, name: 'Терапевтический шампунь', price: '3500₽', category: 'Шампуни', description: 'Лечебный уход для проблемных волос', image: '/images/terap.jpg' },
  { id: 14, name: 'Оттеночный шампунь + маска (шоколад)', price: '7000₽', category: 'Шампуни', description: 'Придаёт волосам глубокий шоколадный оттенок', image: '/images/maska.jpg'},
  
  // МАСКИ И БАЛЬЗАМЫ
  { id: 15, name: 'Маска (150мл)', price: '2100₽', category: 'Маски и бальзамы', description: 'Глубокое питание и восстановление волос' , image: '/images/150.jpg'},
  { id: 16, name: 'Маска (250мл)', price: '3300₽', category: 'Маски и бальзамы', description: 'Увеличенный объём для длительного использования', image: '/images/mask.jpg' },
  { id: 17, name: 'Маска для объёма (150мл)', price: '1950₽', category: 'Маски и бальзамы', description: 'Придаёт волосам пышность и лёгкость', image: '/images/obem.webp' },
  { id: 18, name: 'Бальзам (200мл)', price: '2200₽', category: 'Маски и бальзамы', description: 'Кондиционирование и мягкость после мытья', image: '/images/balzam.jpg'},
  { id: 19, name: 'Бальзам (250мл)', price: '2800₽', category: 'Маски и бальзамы', description: 'Увеличенный объём для длительного использования', image: '/images/balzam1.jpg'},
  
  // СПРЕИ И СТАЙЛИНГ
  { id: 20, name: 'Спрей (150мл)', price: '2200₽', category: 'Спреи и стайлинг', description: 'Увлажнение и лёгкое расчёсывание', image: '/images/sprei.webp' },
  { id: 21, name: 'Несмываемый кондиционер-спрей (50мл)', price: '1600₽', category: 'Спреи и стайлинг', description: 'Компактный формат для увлажнения в течение дня', image: '/images/kondic.jpg'},
  { id: 22, name: 'Спрей для локонов', price: '4900₽', category: 'Спреи и стайлинг', description: 'Подчёркивает и фиксирует естественные локоны', image: '/images/lokonii.jpg' },
  { id: 23, name: 'Лак для волос', price: '2500₽', category: 'Спреи и стайлинг', description: 'Надёжная фиксация укладки', image: '/images/lll.webp' },
  { id: 24, name: 'Лосьон', price: '2200₽', category: 'Спреи и стайлинг', description: 'Уход за кожей головы и волосами', image: '/images/l.jpg'},
  
  // МАСЛА И УХОД
  { id: 27, name: 'Масло для всех типов (100мл)', price: '3500₽', category: 'Масла и уход', description: 'Универсальное масло для блеска и питания', image: '/images/maslo.jpg'},
  { id: 28, name: 'Масло для всех типов (25мл)', price: '1900₽', category: 'Масла и уход', description: 'Мини-формат для знакомства с продуктом', image: '/images/25.webp'},
  { id: 29, name: 'Мист-масло (25мл)', price: '2500₽', category: 'Масла и уход', description: 'Лёгкое масло-спрей для мгновенного блеска' , image: '/images/mist.jpg'},
  { id: 30, name: 'Крем (50мл)', price: '1700₽', category: 'Масла и уход', description: 'Питательный крем для волос' , image: '/images/krem1.jpg' },
  { id: 31, name: 'Крем (100мл)', price: '3200₽', category: 'Масла и уход', description: 'Увеличенный объём для длительного использования' , image: '/images/krem.jpg' },
  
  // НАБОРЫ
  { id: 32, name: 'Шампунь + кондиционер для объёма', price: '4900₽', category: 'Наборы', description: 'Готовый набор для прикорневого объёма', image: '/images/shkond.webp'},
  { id: 33, name: 'Набор с косметичкой', price: '4000₽', category: 'Наборы', description: 'Уходовые средства в стильной косметичке', image: '/images/nabor.jpg' },
  { id: 34, name: 'Travel формат', price: '750₽', category: 'Наборы', description: 'Мини-версия средства для путешествий' , image: '/images/travel.webp' },
  
  // ДОПОЛНИТЕЛЬНО
  { id: 35, name: 'Мыло', price: '3600₽', category: 'Дополнительно', description: 'Натуральное мыло ручной работы', image: '/images/milo.jpg' },
  { id: 36, name: 'Духи', price: '850₽', category: 'Дополнительно', description: 'Лёгкий аромат для завершения образа', image: '/images/dyxi.jpg' },
];

// ─────────────────────────────────────────────
// BEZIER TIMELINE  — matches reference photo exactly:
//   left narrow column = SVG curve + icon circles
//   right wider column = year (green), title, description
//   All 4 steps stacked vertically, curve weaves left–right
// ─────────────────────────────────────────────

interface TLStep {
  year: string; title: string; description: string;
  Icon: React.ComponentType<{ color?: string; size?: number }>;
}

const STEPS: TLStep[] = [
  { year: '2008', title: 'Первые шаги',      description: 'Начала свой путь в индустрии красоты и влюбилась в профессию',     Icon: IconScissors },
  { year: '2012', title: 'Обучение и рост',  description: 'Постоянно училась, посещала мастер-классы и повышала квалификацию', Icon: IconGradCap },
  { year: '2017', title: 'Опыт и признание',  description: 'Создала свой стиль работы и обрела доверие постоянных клиентов',    Icon: IconStar },
  { year: '2020', title: 'Своя студия',      description: 'Открыла студию, где каждая деталь про комфорт и красоту',           Icon: IconPin },
];

// ── Timeline geometry ──────────────────────────
// SVG viewBox: 80 wide × 480 tall.
// The curve runs through the LEFT portion (x ≈ 18–28), weaving gently.
// Icon circles sit at x = 50 (well to the right of the curve, no overlap).
// Text blocks sit further right (HTML layer, absolute positioning).

const VB_W = 80;
const VB_H = 480;

// Curve anchor points — gentle S-wave on the left side (x 18–28)
const ANCHORS = [
  { cx: 16, cy: 50  },
  { cx: 10, cy: 170 },
  { cx: 20, cy: 290 },
  { cx: 18, cy: 410 },
];

// Icon circle centres — fixed at x=50, same cy as anchors
const ICON_CX = 50;
const ICON_R  = 22; // SVG-unit radius

// Smooth cubic Bezier path through all 4 anchors with generous control-point
// offsets for a flowing, organic wave — never crosses x=35 (no overlap with circles at x=50)
const CURVE = [
  `M ${ANCHORS[0].cx} ${ANCHORS[0].cy}`,
  `C ${ANCHORS[0].cx + 14} ${ANCHORS[0].cy + 55}, ${ANCHORS[1].cx + 14} ${ANCHORS[1].cy - 55}, ${ANCHORS[1].cx} ${ANCHORS[1].cy}`,
  `C ${ANCHORS[1].cx - 10} ${ANCHORS[1].cy + 55}, ${ANCHORS[2].cx + 10} ${ANCHORS[2].cy - 55}, ${ANCHORS[2].cx} ${ANCHORS[2].cy}`,
  `C ${ANCHORS[2].cx + 14} ${ANCHORS[2].cy + 55}, ${ANCHORS[3].cx + 10} ${ANCHORS[3].cy - 55}, ${ANCHORS[3].cx} ${ANCHORS[3].cy}`,
].join(' ');

const PATH_LEN = 560;

const BezierTimeline = ({ inView }: { inView: boolean }) => {
  const [drawn, setDrawn] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    if (!inView) return;
    let start: number | null = null;
    const duration = isMobile ? 2000 : 3500; // Быстрее на мобильном
    const raf = (ts: number) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      setDrawn(p);
      if (p < 1) requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
  }, [inView, isMobile]);

  // Each step reveals when the draw progress passes its section
  const stepVisible = ANCHORS.map((_, i) => drawn >= (i * 0.22 + 0.15));

  // Pixel dimensions for the HTML overlay layer (1:1 with SVG viewBox)
  const pxW = 80;
  const pxH = VB_H;

  return (
    <div className="flex gap-4 md:gap-6">
      {/* ── Left column: SVG curve + icon circles ── */}
      <div className="relative flex-shrink-0" style={{ width: pxW, height: pxH }}>
        <svg
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          width={pxW}
          height={pxH}
          aria-hidden="true"
          style={{ overflow: 'visible', position: 'absolute', top: 0, left: 0 }}
        >
          {/* Faint full-path background (always visible, very light) */}
          <path d={CURVE} fill="none" stroke="rgba(74,95,106,0.08)" strokeWidth="1.5" strokeLinecap="round" />
          {/* Animated draw path */}
          <path
            d={CURVE}
            fill="none"
            stroke="#4A5F6A"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeDasharray={PATH_LEN}
            strokeDashoffset={PATH_LEN * (1 - drawn)}
          />
          {/* Connector dots on the curve + icon circles */}
          {ANCHORS.map((a, i) => (
            <g key={i} style={{ opacity: stepVisible[i] ? 1 : 0, transition: 'opacity 0.5s ease' }}>
              {/* Small dot on the curve */}
              <circle cx={a.cx} cy={a.cy} r={3.5} fill="#4A5F6A" />
              {/* Faint dashed connector from curve dot to icon circle */}
              <line
                x1={a.cx + 4} y1={a.cy}
                x2={ICON_CX - ICON_R + 2} y2={a.cy}
                stroke="rgba(74,95,106,0.18)"
                strokeWidth="1"
                strokeDasharray="2 3"
              />
              {/* Icon circle background */}
              <circle
                cx={ICON_CX} cy={a.cy} r={ICON_R}
                fill="#f4f6f8"
stroke="rgba(74,95,106,0.25)"
                strokeWidth="1.2"
              />
            </g>
          ))}
        </svg>

        {/* Icon images centred on each circle (HTML overlay) */}
        {ANCHORS.map((a, i) => {
          const step = STEPS[i];
          const iconSize = 22;
          return (
            <div
  key={`ic-${i}`}
  className="absolute flex items-center justify-center group/icon"
  style={{
    left: ICON_CX - iconSize / 2 - 4,
    top: a.cy - iconSize / 2 - 4,
    width: iconSize + 8,
    height: iconSize + 8,
    opacity: stepVisible[i] ? 1 : 0,
    transform: stepVisible[i] ? 'scale(1)' : 'scale(0.5)',
    transition: 'opacity 0.4s ease 0.15s, transform 0.4s cubic-bezier(0.34,1.56,0.64,1) 0.15s',
    cursor: 'default',
  }}
>
  <div
    className="flex items-center justify-center rounded-full transition-all duration-300 group-hover/icon:scale-125"
    style={{
      width: iconSize,
      height: iconSize,
    }}
  >
    <step.Icon 
  color="#4A5F6A" 
  size={iconSize} 
      className="w-full h-full transition-all duration-300"
    />
  </div>
</div>
          );
        })}
      </div>

      {/* ── Right column: text entries ── */}
      <div className="relative flex-1" style={{ height: pxH }}>
        {STEPS.map((step, i) => (
          <div
            key={i}
            className="absolute"
            style={{
              top: `${(ANCHORS[i].cy - 24) / pxH * 100}%`,
              left: 0,
              right: 0,
              opacity: stepVisible[i] ? 1 : 0,
              transform: stepVisible[i] ? 'translateY(0)' : 'translateY(10px)',
              transition: 'opacity 0.5s ease, transform 0.5s ease',
            }}
          >
            <div className="text-sm font-bold tracking-wider mb-0.5" style={{ color: '#4A5F6A' }}>
              {step.year}
            </div>
            <div className="font-serif text-lg font-bold text-gray-800 leading-tight mb-1">
              {step.title}
            </div>
            <div className="text-gray-600 text-sm leading-relaxed">
              {step.description}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
const CartModal = ({ onClose }: { onClose: () => void }) => {
  const { cart, removeFromCart, updateQuantity, clearCart, cartTotal } = useCart();
  
  const handleOrder = () => {
    if (cart.length === 0) return;
    const itemsList = cart.map(item => `• ${item.name} × ${item.quantity} = ${item.price}`).join('\n');
    const message = `Здравствуйте! 👋\nХочу заказать:\n\n${itemsList}\n\nИтого: ${cartTotal}₽\nПодскажите, пожалуйста, как можно получить?`;
    openTelegram(message);
  };
  
  return (
    <div 
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div 
        className="relative bg-white rounded-3xl max-w-lg w-full max-h-[85vh] overflow-hidden shadow-2xl flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* Заголовок */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="font-serif text-2xl font-bold text-gray-800">
            Корзина {cart.length > 0 && <span className="text-gray-400 text-lg">({cart.length})</span>}
          </h2>
          <button 
            onClick={onClose}
            className="w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>
        
        {/* Содержимое */}
        <div className="flex-1 overflow-y-auto p-6">
          {cart.length === 0 ? (
            <div className="text-center py-12">
              <svg className="w-20 h-20 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <p className="text-gray-500 text-lg mb-2">Корзина пуста</p>
              <p className="text-gray-400 text-sm">Добавьте товары, чтобы оформить заказ</p>
            </div>
          ) : (
            <div className="space-y-4">
              {cart.map(item => (
                <div key={item.id} className="flex gap-4 p-3 rounded-2xl bg-gray-50 hover:bg-gray-100 transition-colors">
                  {item.image && (
                    <img src={item.image} alt={item.name} className="w-20 h-20 rounded-xl object-cover shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-gray-800 text-sm mb-1 truncate">{item.name}</h4>
                    <p className="font-mono font-bold text-sm" style={{ color: '#4A5F6A' }}>{item.price}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <button 
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="w-7 h-7 rounded-full bg-white border border-gray-200 hover:bg-gray-50 flex items-center justify-center text-gray-600"
                      >
                        −
                      </button>
                      <span className="text-sm font-medium w-6 text-center">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="w-7 h-7 rounded-full bg-white border border-gray-200 hover:bg-gray-50 flex items-center justify-center text-gray-600"
                      >
                        +
                      </button>
                      <button 
                        onClick={() => removeFromCart(item.id)}
                        className="ml-auto text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        {/* Футер с итогом */}
        {cart.length > 0 && (
          <div className="p-6 border-t border-gray-100 bg-gray-50">
            <div className="flex items-center justify-between mb-4">
              <span className="text-gray-600">Итого:</span>
              <span className="font-serif text-2xl font-bold" style={{ color: '#4A5F6A' }}>{cartTotal}₽</span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={clearCart}
                className="px-4 py-3 rounded-full border border-gray-200 text-gray-600 text-sm font-medium hover:bg-white transition-colors"
              >
                Очистить
              </button>
              <button
                onClick={handleOrder}
                className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-white font-medium transition-all duration-200 hover:shadow-lg active:scale-95"
                style={{ backgroundColor: '#4A5F6A' }}
              >
                Оформить заказ
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
                </svg>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
// ─────────────────────────────────────────────
// HEADER
// ─────────────────────────────────────────────

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const { cartCount } = useCart();
  
  useEffect(() => {
    const fn = () => setIsScrolled(window.scrollY > 30);
    window.addEventListener('scroll', fn);
    return () => window.removeEventListener('scroll', fn);
  }, []);
  
  const items = [
    { label: 'Обо мне', href: '#about' },
    { label: 'Мои услуги', href: '#services' },
    { label: 'Портфолио', href: '#portfolio' },
    { label: 'Продукция', href: '#products' },
    { label: 'Отзывы', href: '#testimonials' },
    { label: 'Как добраться?', href: '#contact' },
  ];
  
  return (
    <>
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-400 ${isScrolled ? 'bg-white/96 backdrop-blur-md shadow-sm border-b border-gray-100' : 'bg-transparent'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center h-16 md:h-20">
            <a href="#" className="flex items-center gap-2 shrink-0">
              <Logo size={36} />
              <SplitHoverText text="Alina Chianti" className="font-serif text-2xl md:text-3xl font-semibold text-gray-800" />
            </a>
            <nav className="hidden lg:flex flex-1 items-center justify-center gap-8 xl:gap-12 mt-1 ml-10">
              {items.map(item => (
                <a key={item.label} href={item.href}
                  className="relative text-gray-600 text-sm xl:text-base font-medium tracking-wide whitespace-nowrap group transition-colors duration-300"
                  onMouseEnter={e => (e.currentTarget.style.color = '#4A5F6A')}
                  onMouseLeave={e => (e.currentTarget.style.color = '')}>
                  {item.label}
                  <span className="absolute left-0 -bottom-1 w-0 h-0.5 transition-all duration-300 group-hover:w-full" style={{ backgroundColor: '#4A5F6A' }} />
                </a>
              ))}
            </nav>
            
            {/* Иконка корзины */}
            <button
              onClick={() => setCartOpen(true)}
              className="relative p-2 ml-2 hover:bg-gray-100 rounded-full transition-colors"
              aria-label="Корзина"
            >
              <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full text-white text-xs font-bold flex items-center justify-center" style={{ backgroundColor: '#4A5F6A' }}>
                  {cartCount}
                </span>
              )}
            </button>
            
            <button className="lg:hidden p-2 ml-auto" onClick={() => setMenuOpen(!menuOpen)} aria-label="Меню">
              {menuOpen ? <X className="w-6 h-6 text-gray-700" /> : <Menu className="w-6 h-6 text-gray-700" />}
            </button>
          </div>
          {menuOpen && (
            <div className="lg:hidden bg-white border-t border-gray-100 rounded-b-2xl shadow-xl">
              <nav className="py-4 px-2">
                {items.map(item => (
                  <a key={item.label} href={item.href}
                    className="block py-3 px-4 text-gray-700 hover:bg-gray-50 rounded-xl transition-colors duration-200 font-medium"
                    onMouseEnter={e => (e.currentTarget.style.color = '#4A5F6A')}
                    onMouseLeave={e => (e.currentTarget.style.color = '')}
                    onClick={() => setMenuOpen(false)}>{item.label}</a>
                ))}
              </nav>
            </div>
          )}
        </div>
      </header>
      
      {/* Модалка корзины */}
      {cartOpen && <CartModal onClose={() => setCartOpen(false)} />}
    </>
  );
};

// ─────────────────────────────────────────────
// HERO
// ─────────────────────────────────────────────

const Hero = () => {
  const [scrollY, setScrollY] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Определяем мобильное устройство
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768); // md breakpoint в Tailwind
    };
    
    checkMobile(); // Проверяем при загрузке
    window.addEventListener('resize', checkMobile);
    
    const fn = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', fn, { passive: true });
    
    return () => {
      window.removeEventListener('scroll', fn);
      window.removeEventListener('resize', checkMobile);
    };
  }, []);

  // Разные изображения для мобильной и десктоп версий
  const backgroundImage = isMobile 
    ? '/images/photo_2026-06-30_16-02-24_(2).jpg'  // 📱 МОБИЛЬНОЕ ФОТО (замени на своё)
    : '/images/photo_2026-06-30_16-02-24.jpg';  //  ДЕСКТОП ФОТО

  return (
    <section className="relative min-h-screen flex items-center pt-20 overflow-hidden">
      <div className="absolute inset-0 z-0 will-change-transform"
        style={{ 
          backgroundImage: `url('${backgroundImage}')`,
          backgroundSize: 'cover', 
          backgroundPosition: 'center', 
          transform: `translateY(${scrollY * 0.3}px)` 
        }}>
        <div className="absolute inset-0 bg-gradient-to-r from-gray-50/98 via-gray-50/92 to-gray-50/50" />
      </div>
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="max-w-3xl">
          <h1 className="font-serif text-[30px] sm:text-[44px] md:text-[62px] lg:text-[82px] font-semibold text-gray-800 leading-tight">
  Слышу, что{' '}<span className="whitespace-nowrap" style={{ color: '#4A5F6A' }}><SplitText text="вы хотите" delay={300} /></span>
  <br />
  Делаю, как{' '}<span className="whitespace-nowrap" style={{ color: '#4A5F6A' }}><SplitText text="вы мечтаете" delay={1000} /></span>
</h1>
          <div className="mt-10 flex justify-center sm:justify-start">
  <div className="relative inline-block">
            <span
              className="absolute inset-0 rounded-full pointer-events-none"
              style={{ backgroundColor: '#4A5F6A', animation: 'pulse-ring 2.7s cubic-bezier(0.4,0,0.6,1) infinite' }}
              aria-hidden="true"
            />
            <button
  onClick={() => openTelegram(MSG_GENERAL)}
  className="group inline-flex items-center text-white font-bold px-7 py-4 rounded-full transition-all duration-200 active:scale-95 hover:shadow-xl text-base cursor-pointer"
  style={{ backgroundColor: '#4A5F6A' }}
  onMouseEnter={(e: React.MouseEvent<HTMLButtonElement>) => (e.currentTarget.style.backgroundColor = '#3A4F5A')}
  onMouseLeave={(e: React.MouseEvent<HTMLButtonElement>) => (e.currentTarget.style.backgroundColor = '#4A5F6A')}>
  Записаться в Telegram
  <svg className="w-9 ml-3 transition-transform duration-300 group-hover:translate-x-1.5" viewBox="0 0 46 16" fill="none">
    <path d="M0 8H42M35 1.5L43.5 8L35 14.5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
</button>
          </div>
          </div>
        </div>
      </div>
      <a href="#about" className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce text-gray-400 transition-colors"
        onMouseEnter={e => (e.currentTarget.style.color = '#4A5F6A')} onMouseLeave={e => (e.currentTarget.style.color = '')}>
        <ChevronDown className="w-7 h-7" />
      </a>
    </section>
  );
};

// ─────────────────────────────────────────────
// ABOUT
// ─────────────────────────────────────────────
const TiltCard = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [tf, setTf] = useState('perspective(1000px) rotateX(0deg) rotateY(0deg)');
  return (
    <div
      ref={ref}
      className={className}
      style={{ transform: tf, transition: 'transform 0.3s ease-out', transformStyle: 'preserve-3d' }}
      onMouseMove={e => {
        if (!ref.current) return;
        const r = ref.current.getBoundingClientRect();
        const rx = (e.clientY - r.top - r.height / 2) / 20;
        const ry = (r.width / 2 - (e.clientX - r.left)) / 20;
        setTf(`perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) scale3d(1.02,1.02,1.02)`);
      }}
      onMouseLeave={() => setTf('perspective(1000px) rotateX(0deg) rotateY(0deg)')}
    >
      {children}
    </div>
  );
};
// ─────────────────────────────────────────────
// ABOUT
// ─────────────────────────────────────────────

const About = () => {
  const { ref, inView } = useInView(0.1);
  const [isVisible, setIsVisible] = useState(false);
  
  // Показываем через 600ms независимо от inView
  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 600);
    return () => clearTimeout(timer);
  }, []);
  
  const showContent = inView || isVisible;
  
  return (
    <section id="about" className="py-24 md:py-36 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div ref={ref} className="grid lg:grid-cols-2 gap-12 lg:gap-24 items-start">

          {/* Мобильная версия фото */}
          <div 
  className="lg:hidden relative transition-all duration-1000"
  style={{ 
    opacity: showContent ? 1 : 0, 
    transform: showContent ? 'translateY(0) scale(1)' : 'translateY(30px) scale(0.95)',
    animation: showContent ? 'float 6s ease-in-out infinite' : 'none'
  }}
>
  <div className="aspect-[3/4] rounded-2xl overflow-hidden shadow-2xl">
    <img 
      src="/images/1.jpg" 
      alt="Алина Кьянти — парикмахер-стилист" 
      className="w-full h-full object-cover transition-transform duration-700 hover:scale-105" 
    />
  </div>
  <div 
  className="absolute bottom-4 right-4 text-white px-4 py-3 rounded-xl shadow-lg transition-all duration-500 hover:scale-110" 
  style={{ 
    backgroundColor: '#4A5F6A',
    animation: showContent ? 'pulse-badge 2s ease-in-out infinite' : 'none'
  }}
>
    <p className="font-serif text-2xl font-bold leading-none">15+</p>
    <p className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.9)' }}>лет опыта</p>
  </div>
</div>

          {/* Десктопная версия фото */}
          <TiltCard className={`relative hidden lg:block transition-all duration-700 ${showContent ? 'opacity-100' : 'opacity-0'}`}>
            <div className="aspect-[4/5] rounded-3xl overflow-hidden shadow-2xl group/photo">
              <img 
                src="/images/1.jpg" 
                alt="Алина Кьянти — парикмахер-стилист" 
                className="w-full h-full object-cover transition-transform duration-500 group-hover/photo:scale-105" 
              />
            </div>
            <div 
              className="absolute -bottom-6 -right-6 text-white px-6 py-5 rounded-2xl shadow-xl transition-all duration-300 hover:scale-110 cursor-default" 
              style={{ backgroundColor: '#4A5F6A' }}
            >
              <p className="font-serif text-3xl font-bold leading-none">15+</p>
              <p className="text-sm mt-1" style={{ color: 'rgba(255,255,255,0.8)' }}>лет опыта</p>
            </div>
          </TiltCard>

          {/* Правая колонка с текстом */}
          <div className="lg:pt-4" style={{ opacity: showContent ? 1 : 0, transform: showContent ? 'translateY(0)' : 'translateY(24px)', transition: 'opacity 0.7s ease 0.2s, transform 0.7s ease 0.2s' }}>
            <SectionHeading text="Обо мне" className="text-4xl md:text-5xl mb-8" />
            <div className="space-y-4 text-gray-500 leading-relaxed text-base md:text-lg mb-10">
              <p>Меня зовут Алина, для меня волосы — это не просто стрижка или окрашивание. Это часть образа, уверенности и отношения к себе.</p>
              <p>Я стремлюсь сделать так, чтобы образ подходил именно вам, а волосы оставались здоровыми.</p>
              <p>Моя задача — чтобы результат радовал не только сегодня, но и спустя месяцы.</p>
            </div>

            {/* Timeline */}
            <div className="relative" style={{ height: VB_H }}>
              <BezierTimeline inView={showContent} />
            </div>

            <div className="mt-4 text-right pr-2" style={{ opacity: showContent ? 1 : 0, transform: showContent ? 'translateY(0)' : 'translateY(12px)', transition: 'opacity 0.7s ease 1.9s, transform 0.7s ease 1.9s' }}>
              <span style={{ color: '#4A5F6A', fontFamily: "'Playfair Display',Georgia,serif", fontStyle: 'italic', fontSize: '1rem', opacity: 0.75 }}>
                И это только начало &#x2661;
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
// ─────────────────────────────────────────────
// SERVICES
// ─────────────────────────────────────────────

const Services = () => {
  const { ref, inView } = useInView(0.1);
  const [isVisible, setIsVisible] = useState(false);
  
  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 600);
    return () => clearTimeout(timer);
  }, []);
  
  const showContent = inView || isVisible;
  
  return (
    <section id="services" className="py-24 md:py-36 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <SectionHeading text="Мои услуги" className="text-4xl md:text-5xl" />
        </div>
        <div ref={ref} className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-3xl mx-auto">
          {services.map((s, i) => (
            <div 
              key={i}
              style={{
                opacity: showContent ? 1 : 0,
                transform: showContent ? 'translateY(0)' : 'translateY(20px)',
                transition: `opacity 0.6s ease ${i * 0.15}s, transform 0.6s ease ${i * 0.15}s`
              }}
            >
              <ServiceCard service={s} index={i} inView={showContent} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
const ReasonCard = ({ text, index, inView }: { text: string; index: number; inView: boolean }) => {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      className="relative bg-white rounded-2xl p-7 border-2 hover:-translate-y-1 transition-all duration-300 cursor-default overflow-hidden"
      style={{
        borderColor: hovered ? 'transparent' : '#c8d4dd',
        boxShadow: hovered ? '0 12px 40px rgba(74,95,106,0.13)' : '',
        opacity: inView ? 1 : 0,
        transform: inView ? (hovered ? 'translateY(-4px)' : 'translateY(0)') : 'translateY(20px)',
        transition: `opacity 0.6s ease ${index * 0.5}s, transform 0.6s ease ${index * 0.5}s, box-shadow 0.3s ease, border-color 0.3s ease`,
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {hovered && (
        <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none" style={{ zIndex: 0 }}>
          <div
            className="absolute"
            style={{
              inset: 0,
              borderRadius: 'inherit',
              background: `conic-gradient(from var(--beam-angle), transparent 0%, transparent 85%, #4A5F6A 90%, #7E9BAF 95%, transparent 100%)`,
              WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
              WebkitMaskComposite: 'xor',
              maskComposite: 'exclude',
              padding: '1.5px',
              animation: 'beam-rotate 4s linear infinite',
            }}
          />
        </div>
      )}
      <div className="w-10 h-10 rounded-full flex items-center justify-center mb-5 relative z-10" style={{ backgroundColor: 'rgba(74,95,106,0.08)' }}>
        <Check className="w-5 h-5" style={{ color: '#4A5F6A' }} />
      </div>
      <p className="text-gray-600 leading-relaxed relative z-10">{text}</p>
    </div>
  );
};
// ─────────────────────────────────────────────
// WHY ME
// ─────────────────────────────────────────────

const WhyMe = () => {
  const { ref, inView } = useInView(0.1);
  const [isVisible, setIsVisible] = useState(false);
  const reasons = ['Профессиональный подход к делу', 'Уютная атмосфера в студии', 'Собственная линия косметики', 'Честные рекомендации без навязанных услуг'];
  
  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 600);
    return () => clearTimeout(timer);
  }, []);
  
  const showContent = inView || isVisible;
  
  return (
    <section className="py-24 md:py-36 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <SectionHeading text="Почему выбирают меня?" className="text-3xl sm:text-4xl md:text-5xl" />
        </div>
        
        <div className="mb-16 grid grid-cols-2 md:grid-cols-4 gap-8 max-w-3xl mx-auto">
          {showContent && (
            <>
              <AnimatedCounter target={15} label="лет опыта" inView={showContent} duration={3000} />
              <AnimatedCounter target={0} label="вреда для волос" inView={showContent} special="zero" />
              <AnimatedCounter target={0} label="заботы" inView={showContent} special="infinity" />
              <AnimatedCounter target={1000} label="счастливых клиентов" inView={showContent} duration={1500} />
            </>
          )}
        </div>
        
        <div ref={ref} className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {reasons.map((text, i) => (
            <div
              key={i}
              style={{
                opacity: showContent ? 1 : 0,
                transform: showContent ? 'translateY(0)' : 'translateY(20px)',
                transition: `opacity 0.6s ease ${i * 0.15}s, transform 0.6s ease ${i * 0.15}s`
              }}
            >
              <ReasonCard text={text} index={i} inView={showContent} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
// ─────────────────────────────────────────────
// PORTFOLIO
// ─────────────────────────────────────────────

const Portfolio = () => {
  const [filter, setFilter] = useState('Все');
  const { ref, inView } = useInView(0.1);
  const filters = ['Все', 'Стрижки', 'Окрашивания'];
  return (
    <section id="portfolio" className="py-24 md:py-36 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <SectionHeading text="Портфолио" className="text-4xl md:text-5xl" />
        </div>
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {filters.map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className="px-5 py-2 rounded-full text-sm font-medium transition-all duration-300"
              style={filter === f ? { backgroundColor: '#4A5F6A', color: '#fff', boxShadow: '0 4px 14px rgba(74,95,106,0.3)' } : { backgroundColor: '#fff', color: '#6b7280', border: '1px solid #e5e7eb' }}
             onMouseEnter={e => { if (filter !== f) { (e.currentTarget as HTMLButtonElement).style.borderColor = '#4A5F6A'; (e.currentTarget as HTMLButtonElement).style.color = '#4A5F6A'; } }}
onMouseLeave={e => { if (filter !== f) { (e.currentTarget as HTMLButtonElement).style.borderColor = '#e5e7eb'; (e.currentTarget as HTMLButtonElement).style.color = '#6b7280'; } }}>
              {f}
            </button>
          ))}
        </div>
        <div ref={ref} className="space-y-12">
  {(filter === 'Все' || filter === 'Стрижки') && <ImageRow images={portfolioRows.female} title="Женские стрижки" inView={inView} groupDelay={0} />}
  {(filter === 'Все' || filter === 'Стрижки') && <ImageRow images={portfolioRows.male} title="Мужские стрижки" inView={inView} groupDelay={0.4} />}
  {(filter === 'Все' || filter === 'Стрижки') && <ImageRow images={portfolioRows.kids} title="Детские стрижки" inView={inView} groupDelay={0.8} />}
  {(filter === 'Все' || filter === 'Окрашивания') && <ImageRow images={portfolioRows.color} title="Окрашивания" inView={inView} groupDelay={1.2} />}
</div>
        <p className="text-center mt-10 text-gray-400 text-sm">
          Больше работ в Instagram{' '}
          <a href="https://instagram.com/alina_chianti" target="_blank" rel="noopener noreferrer"
            className="font-medium transition-colors duration-200" style={{ color: '#4A5F6A' }}
onMouseEnter={e => (e.currentTarget.style.color = '#3A4F5A')} onMouseLeave={e => (e.currentTarget.style.color = '#4A5F6A')}>
            @alina_chianti
          </a>
        </p>
      </div>
    </section>
  );
};
// ─────────────────────────────────────────────
// PRODUCT MODAL COMPONENT
// ─────────────────────────────────────────────

const ProductModal = ({ 
  product, 
  onClose, 
  cart, 
  addToCart, 
  updateQuantity 
}: { 
  product: typeof products[0];
  onClose: () => void;
  cart: CartItem[];
  addToCart: (p: { id: number; name: string; price: string; image?: string }) => void;
  updateQuantity: (id: number, qty: number) => void;
}) => {
  const [blockVisible, setBlockVisible] = useState({
    usage: false,
    composition: false,
    benefits: false
  });
  
  useEffect(() => {
    const timers = [
      setTimeout(() => setBlockVisible(p => ({ ...p, usage: true })), 200),
      setTimeout(() => setBlockVisible(p => ({ ...p, composition: true })), 400),
      setTimeout(() => setBlockVisible(p => ({ ...p, benefits: true })), 600)
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  const categoryInfo = productCategoryInfo[product.category] || productCategoryInfo['Аксессуары'];
  const overrides = productOverrides[product.id] || {};
  const marketingText = overrides.marketing || categoryInfo.marketing;
  const usageText = overrides.usage || categoryInfo.usage;
  const compositionText = overrides.composition || categoryInfo.composition;
  
  const cartItem = cart.find(item => item.id === product.id);
  const isInCart = !!cartItem;
  const quantity = cartItem?.quantity || 0;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div 
        className="relative bg-white rounded-t-3xl sm:rounded-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl animate-slide-up"
        style={{ maxWidth: '600px', paddingBottom: 'env(safe-area-inset-bottom)' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Кнопка закрытия */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm hover:bg-gray-100 flex items-center justify-center transition-colors z-10 shadow-md"
        >
          <X className="w-5 h-5 text-gray-600" />
        </button>

        {/* Увеличенное фото */}
        <div className="aspect-square overflow-hidden rounded-t-3xl bg-gradient-to-br from-gray-100 to-gray-200">
          <img 
            src={product.image || '/images/placeholder.jpg'} 
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Информация */}
        <div className="p-5 md:p-8 pb-32">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700 mb-4">
            {product.category}
          </span>
          
          <h3 className="font-serif text-2xl md:text-3xl font-bold text-gray-800 mb-3">
            {product.name}
          </h3>
          
          <p className="text-gray-700 text-base md:text-lg leading-relaxed mb-6 italic">
            {marketingText}
          </p>

          {/* Способ применения */}
          <div 
            className="bg-blue-50/50 rounded-2xl p-5 mb-5 border border-blue-100 transition-all duration-500"
            style={{ 
              opacity: blockVisible.usage ? 1 : 0,
              transform: blockVisible.usage ? 'translateY(0)' : 'translateY(20px)'
            }}
          >
            <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
              <svg className="w-5 h-5" style={{ color: '#4A5F6A' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              Способ применения
            </h4>
            <p className="text-gray-600 text-sm leading-relaxed">
              {usageText}
            </p>
          </div>

          {/* Состав */}
          <div 
            className="bg-gray-50 rounded-2xl p-5 mb-5 transition-all duration-500"
            style={{ 
              opacity: blockVisible.composition ? 1 : 0,
              transform: blockVisible.composition ? 'translateY(0)' : 'translateY(20px)',
              transitionDelay: '100ms'
            }}
          >
            <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
              <svg className="w-5 h-5" style={{ color: '#4A5F6A' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
              </svg>
              Состав
            </h4>
            <p className="text-gray-600 text-sm leading-relaxed">
              {compositionText}
            </p>
          </div>

          {/* Преимущества */}
          <div 
            className="mb-6 transition-all duration-500"
            style={{ 
              opacity: blockVisible.benefits ? 1 : 0,
              transform: blockVisible.benefits ? 'translateY(0)' : 'translateY(20px)',
              transitionDelay: '200ms'
            }}
          >
            <h4 className="font-semibold text-gray-800 mb-3">Преимущества:</h4>
            <ul className="space-y-2">
              <li className="flex items-start gap-2 text-gray-600">
                <Check className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                <span className="text-sm">Профессиональное качество</span>
              </li>
              <li className="flex items-start gap-2 text-gray-600">
                <Check className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                <span className="text-sm">Бережный уход за волосами</span>
              </li>
              <li className="flex items-start gap-2 text-gray-600">
                <Check className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                <span className="text-sm">Рекомендовано мастером</span>
              </li>
            </ul>
          </div>

          {/* Цена и кнопки - фиксированы внизу */}
          <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 p-4 sm:p-6 sm:static sm:border-0 sm:bg-transparent sm:p-0">
            <div className="flex flex-col gap-4 max-w-[600px] mx-auto">
              <div>
                <p className="text-gray-500 text-sm mb-1">Цена:</p>
                <p className="font-mono text-3xl md:text-4xl font-bold" style={{ color: '#4A5F6A' }}>
                  {product.price}
                </p>
              </div>
              
              {isInCart ? (
                <div className="flex items-center justify-center gap-4">
                  <button
                    onClick={() => {
                      if (quantity > 1) {
                        updateQuantity(product.id, quantity - 1);
                      } else {
                        updateQuantity(product.id, 0);
                      }
                    }}
                    className="w-12 h-12 rounded-full border-2 flex items-center justify-center transition-colors hover:bg-gray-100"
                    style={{ borderColor: '#4A5F6A', color: '#4A5F6A' }}
                  >
                    −
                  </button>
                  <span className="text-center font-bold text-xl min-w-[3rem]" style={{ color: '#4A5F6A' }}>
                    {quantity}
                  </span>
                  <button
                    onClick={() => updateQuantity(product.id, quantity + 1)}
                    className="w-12 h-12 rounded-full flex items-center justify-center transition-colors"
                    style={{ backgroundColor: '#4A5F6A', color: '#fff' }}
                  >
                    +
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => {
                      addToCart({ 
                        id: product.id, 
                        name: product.name, 
                        price: product.price, 
                        image: product.image 
                      });
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-full border-2 font-medium transition-all duration-200 hover:shadow-lg active:scale-95"
                    style={{ borderColor: '#4A5F6A', color: '#4A5F6A' }}
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    Добавить в корзину
                  </button>
                  <button
                    onClick={() => {
                      openTelegram(`Здравствуйте! 👋 
Хочу заказать товар:
${product.name} — ${product.price}
Подскажите, есть ли в наличии и как можно получить?`);
                      onClose();
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-full text-white font-medium transition-all duration-200 hover:shadow-lg active:scale-95"
                    style={{ backgroundColor: '#4A5F6A' }}
                  >
                    Заказать через Telegram
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
                    </svg>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
const Products = () => {
  const [filter, setFilter] = useState('Все');
  const { ref, inView } = useInView(0.1);
  const [animKey, setAnimKey] = useState(0);
  const [hasScrolled, setHasScrolled] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<typeof products[0] | null>(null);
  const { cart, addToCart, updateQuantity } = useCart();
  
  // Принудительно показываем через 500ms
  useEffect(() => {
    const timer = setTimeout(() => {
      setHasScrolled(true);
      setAnimKey(k => k + 1);
    }, 500);
    return () => clearTimeout(timer);
  }, []);
  
  useEffect(() => {
    if (inView && !hasScrolled) {
      setHasScrolled(true);
      setAnimKey(k => k + 1);
    }
  }, [inView, hasScrolled]);
  
  const categories = ['Все', 'Аксессуары', 'Шампуни', 'Маски и бальзамы', 'Спреи и стайлинг', 'Масла и уход', 'Наборы', 'Дополнительно'];
  
  const filteredProducts = filter === 'Все' 
    ? products 
    : products.filter(p => p.category === filter);

  const handleFilterChange = (cat: string) => {
    setFilter(cat);
    setAnimKey(k => k + 1);
  };

  return (
    <section id="products" className="py-24 md:py-36 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Заголовок */}
        <div className="text-center mb-12 md:mb-16 px-2">
  <SectionHeading 
    text="Продукция" 
    className="text-xl sm:text-2xl md:text-3xl lg:text-4xl xl:text-5xl"
    noWrap={true}
  />
  <p className="text-gray-500 mt-4 text-sm sm:text-base md:text-lg max-w-2xl mx-auto px-2">
    Средства и аксессуары, которые я использую в работе и рекомендую своим клиентам
  </p>
</div>

        {/* Фильтры */}
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {categories.map(cat => (
            <button 
              key={cat} 
              onClick={() => handleFilterChange(cat)}
              className="px-4 py-2 rounded-full text-sm font-medium transition-all duration-300"
              style={filter === cat 
                ? { backgroundColor: '#4A5F6A', color: '#fff', boxShadow: '0 4px 14px rgba(74,95,106,0.3)' } 
                : { backgroundColor: '#fff', color: '#6b7280', border: '1px solid #e5e7eb' }}
              onMouseEnter={e => { 
                if (filter !== cat) { 
                  (e.currentTarget as HTMLButtonElement).style.borderColor = '#4A5F6A'; 
                  (e.currentTarget as HTMLButtonElement).style.color = '#4A5F6A'; 
                } 
              }}
              onMouseLeave={e => { 
                if (filter !== cat) { 
                  (e.currentTarget as HTMLButtonElement).style.borderColor = '#e5e7eb'; 
                  (e.currentTarget as HTMLButtonElement).style.color = '#6b7280'; 
                } 
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Сетка товаров */}
        <div ref={ref} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 md:gap-6">
          {filteredProducts.map((product, index) => (
  <ProductCard 
    key={`${product.id}-${animKey}`} 
    product={product} 
    index={index} 
    inView={inView} 
    animKey={animKey}
    onOpen={() => setSelectedProduct(product)}
  />
))}
        </div>

        {/* Подвал секции */}
        <div className="text-center mt-12 md:mt-16">
          <p className="text-gray-500 text-sm md:text-base mb-6">
            Не нашли нужное? Напишите мне — помогу подобрать!
          </p>
          <button
            onClick={() => openTelegram('Здравствуйте! 👋\nИнтересует консультация по подбору продукции.\nРасскажите, пожалуйста, подробнее.')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full border-2 font-medium transition-all duration-200 hover:shadow-lg active:scale-95"
            style={{ borderColor: '#4A5F6A', color: '#4A5F6A' }}
            onMouseEnter={e => { e.currentTarget.style.backgroundColor = '#4A5F6A'; e.currentTarget.style.color = '#fff'; }}
            onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = '#4A5F6A'; }}
          >
            Получить консультацию
          </button>
                </div>
      </div>

      {/* МОДАЛЬНОЕ ОКНО ТОВАРА */}
            {/* МОДАЛЬНОЕ ОКНО ТОВАРА */}
     {selectedProduct && (() => {
  const categoryInfo = productCategoryInfo[selectedProduct.category] || productCategoryInfo['Аксессуары'];
  const overrides = productOverrides[selectedProduct.id] || {};
  const marketingText = overrides.marketing || categoryInfo.marketing;
  const usageText = overrides.usage || categoryInfo.usage;
  const compositionText = overrides.composition || categoryInfo.composition;
  
  // Анимация появления блоков
  const [blockVisible, setBlockVisible] = useState({
    usage: false,
    composition: false,
    benefits: false
  });
  
  useEffect(() => {
    const timers = [
      setTimeout(() => setBlockVisible(p => ({ ...p, usage: true })), 200),
      setTimeout(() => setBlockVisible(p => ({ ...p, composition: true })), 400),
      setTimeout(() => setBlockVisible(p => ({ ...p, benefits: true })), 600)
    ];
    return () => timers.forEach(clearTimeout);
  }, []);
  
  return (
    <div 
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm"
      onClick={() => setSelectedProduct(null)}
    >
      <div 
        className="relative bg-white rounded-t-3xl sm:rounded-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl animate-slide-up"
        style={{ maxWidth: '600px', paddingBottom: 'env(safe-area-inset-bottom)' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Кнопка закрытия */}
        <button 
          onClick={() => setSelectedProduct(null)}
          className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm hover:bg-gray-100 flex items-center justify-center transition-colors z-10 shadow-md"
        >
          <X className="w-5 h-5 text-gray-600" />
        </button>

        {/* Увеличенное фото */}
        <div className="aspect-square overflow-hidden rounded-t-3xl bg-gradient-to-br from-gray-100 to-gray-200">
          <img 
            src={selectedProduct.image || '/images/placeholder.jpg'} 
            alt={selectedProduct.name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Информация */}
        <div className="p-5 md:p-8 pb-32">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700 mb-4">
            {selectedProduct.category}
          </span>
          
          <h3 className="font-serif text-2xl md:text-3xl font-bold text-gray-800 mb-3">
            {selectedProduct.name}
          </h3>
          
          <p className="text-gray-700 text-base md:text-lg leading-relaxed mb-6 italic">
            {marketingText}
          </p>

          {/* Способ применения */}
          <div 
            className="bg-blue-50/50 rounded-2xl p-5 mb-5 border border-blue-100 transition-all duration-500"
            style={{ 
              opacity: blockVisible.usage ? 1 : 0,
              transform: blockVisible.usage ? 'translateY(0)' : 'translateY(20px)'
            }}
          >
            <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
              <svg className="w-5 h-5" style={{ color: '#4A5F6A' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              Способ применения
            </h4>
            <p className="text-gray-600 text-sm leading-relaxed">
              {usageText}
            </p>
          </div>

          {/* Состав */}
          <div 
            className="bg-gray-50 rounded-2xl p-5 mb-5 transition-all duration-500"
            style={{ 
              opacity: blockVisible.composition ? 1 : 0,
              transform: blockVisible.composition ? 'translateY(0)' : 'translateY(20px)',
              transitionDelay: '100ms'
            }}
          >
            <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
              <svg className="w-5 h-5" style={{ color: '#4A5F6A' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
              </svg>
              Состав
            </h4>
            <p className="text-gray-600 text-sm leading-relaxed">
              {compositionText}
            </p>
          </div>

          {/* Преимущества */}
          <div 
            className="mb-6 transition-all duration-500"
            style={{ 
              opacity: blockVisible.benefits ? 1 : 0,
              transform: blockVisible.benefits ? 'translateY(0)' : 'translateY(20px)',
              transitionDelay: '200ms'
            }}
          >
            <h4 className="font-semibold text-gray-800 mb-3">Преимущества:</h4>
            <ul className="space-y-2">
              <li className="flex items-start gap-2 text-gray-600">
                <Check className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                <span className="text-sm">Профессиональное качество</span>
              </li>
              <li className="flex items-start gap-2 text-gray-600">
                <Check className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                <span className="text-sm">Бережный уход за волосами</span>
              </li>
              <li className="flex items-start gap-2 text-gray-600">
                <Check className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                <span className="text-sm">Рекомендовано мастером</span>
              </li>
            </ul>
          </div>

          {/* Цена и кнопки - фиксированы внизу */}
          <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 p-4 sm:p-6 sm:static sm:border-0 sm:bg-transparent sm:p-0">
            <div className="flex flex-col gap-4 max-w-[600px] mx-auto">
              <div>
                <p className="text-gray-500 text-sm mb-1">Цена:</p>
                <p className="font-mono text-3xl md:text-4xl font-bold" style={{ color: '#4A5F6A' }}>
                  {selectedProduct.price}
                </p>
              </div>
              
              {(() => {
                const cartItem = cart.find(item => item.id === selectedProduct.id);
                const isInCart = !!cartItem;
                const quantity = cartItem?.quantity || 0;
                
                return isInCart ? (
                  <div className="flex items-center justify-center gap-4">
                    <button
                      onClick={() => {
                        if (quantity > 1) {
                          updateQuantity(selectedProduct.id, quantity - 1);
                        } else {
                          updateQuantity(selectedProduct.id, 0);
                        }
                      }}
                      className="w-12 h-12 rounded-full border-2 flex items-center justify-center transition-colors hover:bg-gray-100"
                      style={{ borderColor: '#4A5F6A', color: '#4A5F6A' }}
                    >
                      −
                    </button>
                    <span className="text-center font-bold text-xl min-w-[3rem]" style={{ color: '#4A5F6A' }}>
                      {quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(selectedProduct.id, quantity + 1)}
                      className="w-12 h-12 rounded-full flex items-center justify-center transition-colors"
                      style={{ backgroundColor: '#4A5F6A', color: '#fff' }}
                    >
                      +
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => {
                        addToCart({ 
                          id: selectedProduct.id, 
                          name: selectedProduct.name, 
                          price: selectedProduct.price, 
                          image: selectedProduct.image 
                        });
                      }}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-full border-2 font-medium transition-all duration-200 hover:shadow-lg active:scale-95"
                      style={{ borderColor: '#4A5F6A', color: '#4A5F6A' }}
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                      Добавить в корзину
                    </button>
                    <button
                      onClick={() => {
                        openTelegram(`Здравствуйте! 👋 
Хочу заказать товар:
${selectedProduct.name} — ${selectedProduct.price}
Подскажите, есть ли в наличии и как можно получить?`);
                        setSelectedProduct(null);
                      }}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-full text-white font-medium transition-all duration-200 hover:shadow-lg active:scale-95"
                      style={{ backgroundColor: '#4A5F6A' }}
                    >
                      Заказать через Telegram
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
                      </svg>
                    </button>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
})()}
    </section>
  );
};

// ─────────────────────────────────────────────
// TESTIMONIALS
// ─────────────────────────────────────────────

const Testimonials = () => {
  const { ref, inView } = useInView(0.1);
  const testimonials = [
    { text: 'Алина, стрижка последняя прям бомба! Мне очень нравится, и в уходе просто и выглядит отлично. Прям то, что я долго хотела. Так что спасибо и теперь это мой стиль на ближайшее время!'},
    { text: 'Кстати! Цвет волос просто супер! Мне делают комплименты — всем очень нравится 😍\nНекоторые спрашивают где крашусь, что за мастер и т.д 😉'},
    { text: 'Словно по взмаху волшебной палочки мои волосы стали как шёлк'},
    { text: 'Сегодня помыл волосы! Укладываются очень легко, лежат отлично!\nСпасибо 👍😁'},
    { text: 'Ношу браслетик с часами, классно сочетается по цвету ✨'},
    { text: 'Алина, фея 🌹\nОт души благодарю тебя за браслетик, ношу с удовольствием 😍'},
    { text: 'Тюрбан прям тема сейчас! Помыла голову, завернула, побежала кормить и переодевать, и ничего с головы не падает 💖'},
    { text: 'Алина, тюрбанчик — это кайф! 🔥 Волосы сушит бережно, не спадает, на ощупь супер!'},
    { text: 'Хочу выразить огромную благодарность за шампунь и бальзам! Много разных перепробовала, но от вашего эффект просто огонь ❣️\nБальзам тоже мега крутой. Всего лишь чуть-чуть и получается сказка!'},
    { text: 'Крем для волос просто чудо! Как появится ещё, напишите, я возьму) 😉'},
  ];
  return (
    <section id="testimonials" className="py-24 md:py-36 bg-gray-50">
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    <div className="text-center mb-16">
      <SectionHeading text="Отзывы" className="text-4xl md:text-5xl" />
    </div>
    <div ref={ref}><StackedSection testimonials={testimonials} inView={inView} /></div>
    
    <div className="mt-12 text-center">
      <p className="text-gray-400 text-sm italic max-w-xl mx-auto">{'Ваши отзывы — это то, что вдохновляет меня становиться лучше каждый день. Спасибо за доверие!'}</p>
    </div>
  </div>
</section>
  );
};

// ─────────────────────────────────────────────
// CONTACT
// ─────────────────────────────────────────────


const Contact = () => {
  const { ref, inView } = useInView(0.1);
  const items = [
    { icon: MapPin, label: 'Адрес', content: 'мкр. Сходня, ул. Овражная, вл. 22, 2-ой этаж' },
    { icon: Phone,  label: 'Телефон', content: '+7 (926) 436-77-79', href: 'tel:+79264367779' },
    { icon: Clock,  label: 'Часы работы', content: 'Понедельник — Суббота с 10:00 до 21:00, по записи' },
  ];
  return (
    <section id="contact" className="py-24 md:py-36 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <SectionHeading text="Как добраться?" className="text-4xl md:text-5xl" />
        </div>
        <div className="grid lg:grid-cols-2 gap-8 items-center">
          <div ref={ref} className="flex flex-col gap-4">
            {items.map(({ icon: Icon, label, content, href }, i) => (
              <div key={label}
                className="flex items-center gap-5 bg-gray-50 rounded-2xl px-7 py-6 border border-gray-100 hover:-translate-y-1 transition-all duration-300 cursor-default"
                style={{ opacity: inView ? 1 : 0, transform: inView ? undefined : 'translateY(20px)', transitionDelay: `${i * 0.1}s` }}
                onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.borderColor = '#c8d4dd'; (e.currentTarget as HTMLDivElement).style.boxShadow = '0 8px 24px rgba(74,95,106,0.08)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.borderColor = ''; (e.currentTarget as HTMLDivElement).style.boxShadow = ''; }}>
                <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: 'rgba(74,95,106,0.08)' }}>
                  <Icon className="w-5 h-5" style={{ color: '#4A5F6A' }} />
                </div>
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-widest mb-0.5">{label}</p>
                  {href ? (
                    <a href={href} className="text-gray-800 font-medium transition-colors duration-200"
                      onMouseEnter={e => (e.currentTarget.style.color = '#4A5F6A')} onMouseLeave={e => (e.currentTarget.style.color = '')}>{content}</a>
                  ) : (
                    <p className="text-gray-800 font-medium">{content}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
          <div className="rounded-3xl overflow-hidden shadow-xl h-80 lg:h-96"
            style={{ opacity: inView ? 1 : 0, transform: inView ? 'translateX(0)' : 'translateX(30px)', transition: 'opacity 0.6s ease 0.3s, transform 0.6s ease 0.3s' }}>
            <iframe src="https://yandex.ru/map-widget/v1/?um=constructor%3Acc67cf6bb0e5dfd1aeeffa09bb255d3e69df89a21065443cc86c7816a8a925f5&source=constructor"
              width="100%" height="100%" style={{ border: 0 }} title="Студия на карте" allowFullScreen />
          </div>
        </div>
      </div>
    </section>
  );
};

// ─────────────────────────────────────────────
// FOOTER
// ─────────────────────────────────────────────

const Footer = () => (
  <footer className="bg-gray-900 text-white py-12">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col items-center gap-6">
        <a href="#" className="flex items-center gap-2">
          <Logo size={32} />
          <span className="font-serif text-2xl font-semibold">Alina Chianti</span>
        </a>
        <div className="flex flex-wrap justify-center gap-3">
          <SocialBtn href="https://t.me/ChiantiPro" label="Telegram" bgColor="#24a1de"
            icon={<svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-white"><path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.562 8.161c-.18 1.897-.962 6.502-1.359 8.627-.168.9-.5 1.201-.82 1.23-.697.064-1.226-.461-1.901-.903-1.056-.692-1.653-1.123-2.678-1.799-1.185-.781-.417-1.21.258-1.911.177-.184 3.247-2.977 3.307-3.23.007-.032.015-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.139-5.062 3.345-.479.329-.913.489-1.302.481-.428-.009-1.252-.242-1.865-.442-.751-.244-1.349-.374-1.297-.789.027-.216.322-.437.886-.663 3.468-1.51 5.783-2.506 6.945-2.987 3.307-1.376 4-1.613 4.453-1.622.099-.002.321.023.465.141.121.1.155.231.172.34.017.108.039.352.022.543z"/></svg>} />
          <SocialBtn href="https://wa.me/79264367779" label="WhatsApp" bgColor="#075e54"
            icon={<svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.89c-.001 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>} />
          <SocialBtn href="https://instagram.com/alina_chianti" label="Instagram" bgColor="linear-gradient(45deg,#f09433 0%,#e6683c 25%,#dc2743 50%,#cc2366 75%,#bc1888 100%)"
            icon={<svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-white"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>} />
        </div>
        <p className="text-gray-400 text-sm">© 2024 Алина Кьянти. Все права защищены.</p>
      </div>
    </div>
  </footer>
);

// ─────────────────────────────────────────────
// APP
// ─────────────────────────────────────────────
const PulsatingButton = ({ 
  text, 
  href, 
  pulseColor = '#4A5F6A',
backgroundColor = '#4A5F6A',
  children 
}: {
  text?: string;
  href: string;
  pulseColor?: string;
  backgroundColor?: string;
  children?: React.ReactNode;
}) => {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="relative flex items-center justify-center gap-3 px-8 py-4 text-white font-bold rounded-full cursor-pointer transition-all duration-200 hover:scale-105 active:scale-95"
      style={{ 
        backgroundColor,
        boxShadow: `0 0 0 0 ${pulseColor}`,
        animation: 'pulse-ring 2s cubic-bezier(0.455, 0.03, 0.51, 0.955) infinite'
      }}
    >
      {children || text}
    </a>
  );
};
function App() {
  return (
    <CartProvider>
      <div className="bg-white min-h-screen font-sans">
        <Header />
        <main>
          <Hero />
          <About />
          <Services />
          <WhyMe />
          <Portfolio />
          <Products />
          <Testimonials />
          <Contact />
        </main>
        <Footer />
      </div>
    </CartProvider>
  );
}

export default App;
