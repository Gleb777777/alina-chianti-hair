import { useState, useEffect, useRef, useCallback, createContext, useContext } from 'react';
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

// ─────────────────────────────────────────────
// CART CONTEXT
// ─────────────────────────────────────────────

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

// ─────────────────────────────────────────────
// STYLES
// ─────────────────────────────────────────────

const SlideUpStyle = () => (
  <style>{`
    @keyframes slide-up {
      from { transform: translateY(100%); opacity: 0; }
      to { transform: translateY(0); opacity: 1; }
    }
    .animate-slide-up { animation: slide-up 0.3s ease-out; }
  `}</style>
);

// ─────────────────────────────────────────────
// UTILS
// ─────────────────────────────────────────────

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
// ICONS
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

const Logo = ({ size = 38 }: { size?: number }) => (
  <img
    src="/images/photo_2026-07-02_10-28-03-Photoroom.png"
    alt="Alina Chianti"
    width={size} height={size}
    style={{ width: size, height: size, objectFit: 'contain', mixBlendMode: 'multiply' }}
  />
);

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
// TEXT COMPONENTS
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
          }}
        >
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
    </span>
  );
};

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

const SectionHeading = ({ text, className = '', noWrap = false }: { text: string; className?: string; noWrap?: boolean }) => (
  <h2 
    className={`font-serif font-semibold text-gray-800 cursor-default ${className}`}
    style={{ whiteSpace: noWrap ? 'nowrap' : 'normal' }}
  >
    <SplitHoverText text={text} noWrap={noWrap} />
  </h2>
);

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
    { src: '/images/1.jpg', label: 'Блонд' },
    { src: '/images/5.jpg', label: 'Каштан' },
    { src: '/images/4.jpg', label: 'Балаяж' },
    { src: '/images/6.jpg', label: 'Креатив' },
  ],
};

const productCategoryInfo: Record<string, { usage: string; composition: string; marketing: string }> = {
  'Аксессуары': {
    marketing: 'Элегантный аксессуар, созданный с заботой о ваших волосах.',
    usage: 'Используйте ежедневно для бережной фиксации волос.',
    composition: 'Натуральные материалы высокого качества.',
  },
  'Шампуни': {
    marketing: 'Инновационная формула для мягкого очищения.',
    usage: 'Нанесите на влажные волосы, вспеньте, смойте тёплой водой.',
    composition: 'Aqua, Sodium Laureth Sulfate, Glycerin, Panthenol, Parfum.',
  },
  'Маски и бальзамы': {
    marketing: 'Глубокое питание и восстановление волос.',
    usage: 'Нанесите на влажные волосы на 3-5 минут, смойте.',
    composition: 'Aqua, Cetearyl Alcohol, Argania Spinosa Kernel Oil, Parfum.',
  },
  'Спреи и стайлинг': {
    marketing: 'Лёгкая текстура, мощная фиксация.',
    usage: 'Распылите с расстояния 20-30 см. Не смывать.',
    composition: 'Aqua, PVP, Panthenol, Phenoxyethanol, Parfum.',
  },
  'Масла и уход': {
    marketing: 'Концентрат природных масел для преображения волос.',
    usage: 'Разотрите 2-3 капли в ладонях и нанесите на длину волос.',
    composition: 'Argania Spinosa Kernel Oil, Macadamia Ternifolia Seed Oil, Tocopherol.',
  },
  'Наборы': {
    marketing: 'Продуманная комбинация средств для комплексного ухода.',
    usage: 'Используйте средства в рекомендованной последовательности.',
    composition: 'Состав каждого средства указан на упаковке.',
  },
  'Дополнительно': {
    marketing: 'Уникальный продукт ручной работы.',
    usage: 'Способ применения указан на упаковке.',
    composition: 'Натуральные компоненты.',
  },
};

const productOverrides: Record<number, { marketing?: string; usage?: string; composition?: string }> = {
  1: { marketing: 'Миниатюрная шёлковая резинка. Не оставляет заломов.', composition: '100% натуральный шёлк (Mulberry Silk).' },
  4: { marketing: 'Полотенце-тюрбан. Впитывает влагу в 3 раза быстрее.', usage: 'Оберните волосы, закрепите. Носите 10-15 минут.', composition: 'Микрофибра (80% полиэстер, 20% полиамид).' },
};

const products = [
  { id: 1, name: 'Шёлковая резиночка (маленькая)', price: '700₽', category: 'Аксессуары', description: 'Нежная шёлковая резинка', image: '/images/mal.jpg' },
  { id: 2, name: 'Шёлковая резиночка (средняя)', price: '1200₽', category: 'Аксессуары', description: 'Средний размер', image: '/images/sred.jpg' },
  { id: 4, name: 'Полотенце-тюрбан', price: '2200₽', category: 'Аксессуары', description: 'Мягкое полотенце', image: '/images/tyrban.jpg' },
  { id: 9, name: 'Шампунь', price: '1900₽', category: 'Шампуни', description: 'Бережное очищение', image: '/images/sh.webp' },
  { id: 15, name: 'Маска (150мл)', price: '2100₽', category: 'Маски и бальзамы', description: 'Глубокое питание', image: '/images/150.jpg' },
  { id: 20, name: 'Спрей (150мл)', price: '2200₽', category: 'Спреи и стайлинг', description: 'Увлажнение', image: '/images/sprei.webp' },
  { id: 27, name: 'Масло для всех типов (100мл)', price: '3500₽', category: 'Масла и уход', description: 'Универсальное масло', image: '/images/maslo.jpg' },
];

// ─────────────────────────────────────────────
// TIMELINE
// ─────────────────────────────────────────────

const VB_H = 480;
const PATH_LEN = 560;
const ANCHORS = [
  { cx: 16, cy: 50 },
  { cx: 10, cy: 170 },
  { cx: 20, cy: 290 },
  { cx: 18, cy: 410 },
];

const CURVE = [
  `M ${ANCHORS[0].cx} ${ANCHORS[0].cy}`,
  `C ${ANCHORS[0].cx + 14} ${ANCHORS[0].cy + 55}, ${ANCHORS[1].cx + 14} ${ANCHORS[1].cy - 55}, ${ANCHORS[1].cx} ${ANCHORS[1].cy}`,
  `C ${ANCHORS[1].cx - 10} ${ANCHORS[1].cy + 55}, ${ANCHORS[2].cx + 10} ${ANCHORS[2].cy - 55}, ${ANCHORS[2].cx} ${ANCHORS[2].cy}`,
  `C ${ANCHORS[2].cx + 14} ${ANCHORS[2].cy + 55}, ${ANCHORS[3].cx + 10} ${ANCHORS[3].cy - 55}, ${ANCHORS[3].cx} ${ANCHORS[3].cy}`,
].join(' ');

const STEPS = [
  { year: '2008', title: 'Первые шаги', description: 'Начала свой путь в индустрии красоты', Icon: IconScissors },
  { year: '2012', title: 'Обучение и рост', description: 'Постоянно училась и повышала квалификацию', Icon: IconGradCap },
  { year: '2017', title: 'Опыт и признание', description: 'Создала свой стиль работы', Icon: IconStar },
  { year: '2020', title: 'Своя студия', description: 'Открыла студию', Icon: IconPin },
];

const BezierTimeline = ({ inView }: { inView: boolean }) => {
  const [drawn, setDrawn] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setIsMobile(window.innerWidth < 768);
  }, []);

  useEffect(() => {
    if (!inView) return;
    let start: number | null = null;
    const duration = isMobile ? 2000 : 3500;
    const raf = (ts: number) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      setDrawn(p);
      if (p < 1) requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
  }, [inView, isMobile]);

  const stepVisible = ANCHORS.map((_, i) => drawn >= (i * 0.22 + 0.15));

  return (
    <div className="flex gap-4 md:gap-6">
      <div className="relative flex-shrink-0" style={{ width: 80, height: VB_H }}>
        <svg viewBox={`0 0 80 ${VB_H}`} width={80} height={VB_H} aria-hidden="true" style={{ overflow: 'visible', position: 'absolute', top: 0, left: 0 }}>
          <path d={CURVE} fill="none" stroke="rgba(74,95,106,0.08)" strokeWidth="1.5" />
          <path d={CURVE} fill="none" stroke="#4A5F6A" strokeWidth="1.5" strokeDasharray={PATH_LEN} strokeDashoffset={PATH_LEN * (1 - drawn)} />
          {ANCHORS.map((a, i) => (
            <g key={i} style={{ opacity: stepVisible[i] ? 1 : 0, transition: 'opacity 0.5s ease' }}>
              <circle cx={a.cx} cy={a.cy} r={3.5} fill="#4A5F6A" />
              <circle cx={50} cy={a.cy} r={22} fill="#f4f6f8" stroke="rgba(74,95,106,0.25)" strokeWidth="1.2" />
            </g>
          ))}
        </svg>
        {ANCHORS.map((a, i) => {
          const step = STEPS[i];
          return (
            <div key={i} className="absolute flex items-center justify-center" style={{ left: 50 - 11 - 4, top: a.cy - 11 - 4, width: 30, height: 30, opacity: stepVisible[i] ? 1 : 0, transform: stepVisible[i] ? 'scale(1)' : 'scale(0.5)', transition: 'opacity 0.4s ease, transform 0.4s ease' }}>
              <step.Icon color="#4A5F6A" size={22} />
            </div>
          );
        })}
      </div>
      <div className="relative flex-1" style={{ height: VB_H }}>
        {STEPS.map((step, i) => (
          <div key={i} className="absolute" style={{ top: `${(ANCHORS[i].cy - 24) / VB_H * 100}%`, left: 0, right: 0, opacity: stepVisible[i] ? 1 : 0, transition: 'opacity 0.5s ease' }}>
            <div className="text-sm font-bold mb-0.5" style={{ color: '#4A5F6A' }}>{step.year}</div>
            <div className="font-serif text-lg font-bold text-gray-800 mb-1">{step.title}</div>
            <div className="text-gray-600 text-sm">{step.description}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────
// PRODUCT MODAL
// ─────────────────────────────────────────────

const ProductModal = ({ product, onClose, cart, addToCart, updateQuantity }: { 
  product: typeof products[0];
  onClose: () => void;
  cart: CartItem[];
  addToCart: (p: any) => void;
  updateQuantity: (id: number, qty: number) => void;
}) => {
  const [blockVisible, setBlockVisible] = useState({ usage: false, composition: false, benefits: false });
  
  useEffect(() => {
    setTimeout(() => setBlockVisible(p => ({ ...p, usage: true })), 200);
    setTimeout(() => setBlockVisible(p => ({ ...p, composition: true })), 400);
    setTimeout(() => setBlockVisible(p => ({ ...p, benefits: true })), 600);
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
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="relative bg-white rounded-t-3xl sm:rounded-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl animate-slide-up" style={{ maxWidth: '600px' }} onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/90 hover:bg-gray-100 flex items-center justify-center z-10 shadow-md">
          <X className="w-5 h-5 text-gray-600" />
        </button>
        <div className="aspect-square overflow-hidden rounded-t-3xl bg-gradient-to-br from-gray-100 to-gray-200">
          <img src={product.image || '/images/placeholder.jpg'} alt={product.name} className="w-full h-full object-cover" />
        </div>
        <div className="p-5 md:p-8 pb-32">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700 mb-4">{product.category}</span>
          <h3 className="font-serif text-2xl md:text-3xl font-bold text-gray-800 mb-3">{product.name}</h3>
          <p className="text-gray-700 text-base md:text-lg leading-relaxed mb-6 italic">{marketingText}</p>

          <div className="bg-blue-50/50 rounded-2xl p-5 mb-5 border border-blue-100 transition-all duration-500" style={{ opacity: blockVisible.usage ? 1 : 0, transform: blockVisible.usage ? 'translateY(0)' : 'translateY(20px)' }}>
            <h4 className="font-semibold text-gray-800 mb-2">Способ применения</h4>
            <p className="text-gray-600 text-sm leading-relaxed">{usageText}</p>
          </div>

          <div className="bg-gray-50 rounded-2xl p-5 mb-5 transition-all duration-500" style={{ opacity: blockVisible.composition ? 1 : 0, transform: blockVisible.composition ? 'translateY(0)' : 'translateY(20px)' }}>
            <h4 className="font-semibold text-gray-800 mb-2">Состав</h4>
            <p className="text-gray-600 text-sm leading-relaxed">{compositionText}</p>
          </div>

          <div className="mb-6 transition-all duration-500" style={{ opacity: blockVisible.benefits ? 1 : 0, transform: blockVisible.benefits ? 'translateY(0)' : 'translateY(20px)' }}>
            <h4 className="font-semibold text-gray-800 mb-3">Преимущества:</h4>
            <ul className="space-y-2">
              <li className="flex items-start gap-2 text-gray-600"><Check className="w-5 h-5 text-green-500 shrink-0 mt-0.5" /><span className="text-sm">Профессиональное качество</span></li>
              <li className="flex items-start gap-2 text-gray-600"><Check className="w-5 h-5 text-green-500 shrink-0 mt-0.5" /><span className="text-sm">Бережный уход за волосами</span></li>
              <li className="flex items-start gap-2 text-gray-600"><Check className="w-5 h-5 text-green-500 shrink-0 mt-0.5" /><span className="text-sm">Рекомендовано мастером</span></li>
            </ul>
          </div>

          <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 p-4 sm:p-6 sm:static sm:border-0 sm:bg-transparent sm:p-0">
            <div className="flex flex-col gap-4 max-w-[600px] mx-auto">
              <div>
                <p className="text-gray-500 text-sm mb-1">Цена:</p>
                <p className="font-mono text-3xl md:text-4xl font-bold" style={{ color: '#4A5F6A' }}>{product.price}</p>
              </div>
              {isInCart ? (
                <div className="flex items-center justify-center gap-4">
                  <button onClick={() => quantity > 1 ? updateQuantity(product.id, quantity - 1) : updateQuantity(product.id, 0)} className="w-12 h-12 rounded-full border-2 flex items-center justify-center" style={{ borderColor: '#4A5F6A', color: '#4A5F6A' }}>−</button>
                  <span className="text-center font-bold text-xl min-w-[3rem]" style={{ color: '#4A5F6A' }}>{quantity}</span>
                  <button onClick={() => updateQuantity(product.id, quantity + 1)} className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: '#4A5F6A', color: '#fff' }}>+</button>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <button onClick={() => addToCart({ id: product.id, name: product.name, price: product.price, image: product.image })} className="w-full inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-full border-2 font-medium" style={{ borderColor: '#4A5F6A', color: '#4A5F6A' }}>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17" /></svg>
                    Добавить в корзину
                  </button>
                  <button onClick={() => { openTelegram(`Здравствуйте! 👋\nХочу заказать: ${product.name} — ${product.price}`); onClose(); }} className="w-full inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-full text-white font-medium" style={{ backgroundColor: '#4A5F6A' }}>
                    Заказать через Telegram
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

// ─────────────────────────────────────────────
// PRODUCT CARD
// ─────────────────────────────────────────────

const ProductCard = ({ product, index, inView, onOpen }: {
  product: typeof products[0];
  index: number;
  inView: boolean;
  onOpen?: () => void;
}) => {
  const { addToCart, cart, updateQuantity } = useCart();
  const [visible, setVisible] = useState(false);
  const cartItem = cart.find(item => item.id === product.id);
  const isInCart = !!cartItem;
  const quantity = cartItem?.quantity || 0;

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), index * 120);
    return () => clearTimeout(t);
  }, [index]);

  return (
    <div onClick={onOpen} className="relative bg-white rounded-2xl overflow-hidden border-2 cursor-pointer flex flex-col transition-all duration-300" style={{ opacity: visible ? 1 : 0, transform: visible ? 'translateY(0)' : 'translateY(30px)', borderColor: '#d4dde6' }}>
      <div className="aspect-[4/3] overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200 relative">
        <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
        <div className="absolute bottom-3 right-3 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-sm shadow-md">
          <svg className="w-3.5 h-3.5" style={{ color: '#4A5F6A' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
          <span className="text-xs font-medium" style={{ color: '#4A5F6A' }}>Подробнее</span>
        </div>
      </div>
      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-serif text-lg font-semibold text-gray-800 mb-2">{product.name}</h3>
        <p className="text-gray-500 text-sm mb-4">{product.description}</p>
        <div className="flex items-center justify-between pt-4 border-t border-gray-100 mt-auto">
          <span className="font-mono text-xl font-bold" style={{ color: '#4A5F6A' }}>{product.price}</span>
          {isInCart ? (
            <div className="flex items-center gap-2">
              <button onClick={(e) => { e.stopPropagation(); quantity > 1 ? updateQuantity(product.id, quantity - 1) : updateQuantity(product.id, 0); }} className="w-8 h-8 rounded-full border-2 flex items-center justify-center" style={{ borderColor: '#4A5F6A', color: '#4A5F6A' }}>−</button>
              <span className="w-8 text-center font-bold" style={{ color: '#4A5F6A' }}>{quantity}</span>
              <button onClick={(e) => { e.stopPropagation(); updateQuantity(product.id, quantity + 1); }} className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: '#4A5F6A', color: '#fff' }}>+</button>
            </div>
          ) : (
            <button onClick={(e) => { e.stopPropagation(); addToCart({ id: product.id, name: product.name, price: product.price, image: product.image }); }} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-white text-sm font-medium" style={{ backgroundColor: '#4A5F6A' }}>В корзину</button>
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
  target: number; label: string; inView: boolean; special?: 'zero' | 'infinity'; duration?: number;
}) => {
  const count = useCounter(target, duration, inView);
  return (
    <div className="text-center flex flex-col items-center justify-between h-32">
      <div className="flex items-center justify-center flex-1">
        {special === 'zero' ? (
          <p className="font-serif text-5xl md:text-6xl font-bold animate-pulse" style={{ color: '#4A5F6A' }}>0</p>
        ) : (
          <p className="font-serif text-5xl md:text-6xl font-bold" style={{ color: '#4A5F6A' }}>{count}+</p>
        )}
      </div>
      <p className="text-gray-400 text-sm mt-2">{label}</p>
    </div>
  );
};

// ─────────────────────────────────────────────
// SECTIONS
// ─────────────────────────────────────────────

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const { cartCount, cart, removeFromCart, updateQuantity, clearCart, cartTotal } = useCart();
  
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
            <nav className="hidden lg:flex flex-1 items-center justify-center gap-8 xl:gap-12">
              {items.map(item => (
                <a key={item.label} href={item.href} className="relative text-gray-600 text-sm xl:text-base font-medium tracking-wide whitespace-nowrap group transition-colors duration-300">
                  {item.label}
                  <span className="absolute left-0 -bottom-1 w-0 h-0.5 transition-all duration-300 group-hover:w-full" style={{ backgroundColor: '#4A5F6A' }} />
                </a>
              ))}
            </nav>
            <button onClick={() => setCartOpen(true)} className="relative p-2 ml-2 hover:bg-gray-100 rounded-full transition-colors" aria-label="Корзина">
              <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17" />
              </svg>
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full text-white text-xs font-bold flex items-center justify-center" style={{ backgroundColor: '#4A5F6A' }}>{cartCount}</span>
              )}
            </button>
            <button className="lg:hidden p-2 ml-auto" onClick={() => setMenuOpen(!menuOpen)} aria-label="Меню">
              {menuOpen ? <X className="w-6 h-6 text-gray-700" /> : <Menu className="w-6 h-6 text-gray-700" />}
            </button>
          </div>
        </div>
      </header>
      
      {cartOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setCartOpen(false)}>
          <div className="relative bg-white rounded-3xl max-w-lg w-full max-h-[85vh] overflow-hidden shadow-2xl flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="font-serif text-2xl font-bold text-gray-800">Корзина ({cart.length})</h2>
              <button onClick={() => setCartOpen(false)} className="w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center">
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              {cart.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-500 text-lg mb-2">Корзина пуста</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {cart.map(item => (
                    <div key={item.id} className="flex gap-4 p-3 rounded-2xl bg-gray-50">
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-gray-800 text-sm mb-1 truncate">{item.name}</h4>
                        <p className="font-mono font-bold text-sm" style={{ color: '#4A5F6A' }}>{item.price}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="w-7 h-7 rounded-full bg-white border border-gray-200 flex items-center justify-center">−</button>
                          <span className="text-sm font-medium w-6 text-center">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="w-7 h-7 rounded-full bg-white border border-gray-200 flex items-center justify-center">+</button>
                          <button onClick={() => removeFromCart(item.id)} className="ml-auto text-gray-400 hover:text-red-500">
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {cart.length > 0 && (
              <div className="p-6 border-t border-gray-100 bg-gray-50">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-gray-600">Итого:</span>
                  <span className="font-serif text-2xl font-bold" style={{ color: '#4A5F6A' }}>{cartTotal}₽</span>
                </div>
                <div className="flex gap-2">
                  <button onClick={clearCart} className="px-4 py-3 rounded-full border border-gray-200 text-gray-600 text-sm font-medium hover:bg-white">Очистить</button>
                  <button onClick={() => {
                    const itemsList = cart.map(item => `• ${item.name} × ${item.quantity} = ${item.price}`).join('\n');
                    openTelegram(`Здравствуйте! 👋\nХочу заказать:\n\n${itemsList}\n\nИтого: ${cartTotal}₽`);
                  }} className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-white font-medium" style={{ backgroundColor: '#4A5F6A' }}>
                    Оформить заказ
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

const Hero = () => {
  const [scrollY, setScrollY] = useState(0);
  useEffect(() => {
    const fn = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);

  return (
    <section className="relative min-h-screen flex items-center pt-20 overflow-hidden">
      <div className="absolute inset-0 z-0" style={{ backgroundImage: `url('/images/photo_2026-06-30_16-02-24.jpg')`, backgroundSize: 'cover', backgroundPosition: 'center', transform: `translateY(${scrollY * 0.3}px)` }}>
        <div className="absolute inset-0 bg-gradient-to-r from-gray-50/98 via-gray-50/92 to-gray-50/50" />
      </div>
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="max-w-3xl">
          <h1 className="font-serif text-[30px] sm:text-[44px] md:text-[62px] lg:text-[82px] font-semibold text-gray-800 leading-tight">
            Слышу, что <span className="whitespace-nowrap" style={{ color: '#4A5F6A' }}><SplitText text="вы хотите" delay={300} /></span>
            <br />
            Делаю, как <span className="whitespace-nowrap" style={{ color: '#4A5F6A' }}><SplitText text="вы мечтаете" delay={1000} /></span>
          </h1>
          <div className="mt-10">
            <button onClick={() => openTelegram(MSG_GENERAL)} className="group inline-flex items-center text-white font-bold px-7 py-4 rounded-full transition-all duration-200 active:scale-95 hover:shadow-xl text-base cursor-pointer" style={{ backgroundColor: '#4A5F6A' }}>
              Записаться в Telegram
              <svg className="w-9 ml-3 transition-transform duration-300 group-hover:translate-x-1.5" viewBox="0 0 46 16" fill="none">
                <path d="M0 8H42M35 1.5L43.5 8L35 14.5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

const About = () => {
  const { ref, inView } = useInView(0.1);
  return (
    <section id="about" className="py-24 md:py-36 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div ref={ref} className="grid lg:grid-cols-2 gap-12 lg:gap-24 items-start">
          <div className="lg:hidden relative">
            <div className="aspect-[3/4] rounded-2xl overflow-hidden shadow-2xl">
              <img src="/images/1.jpg" alt="Алина" className="w-full h-full object-cover" />
            </div>
          </div>
          <div className="hidden lg:block relative">
            <div className="aspect-[4/5] rounded-3xl overflow-hidden shadow-2xl">
              <img src="/images/1.jpg" alt="Алина" className="w-full h-full object-cover" />
            </div>
          </div>
          <div className="lg:pt-4">
            <SectionHeading text="Обо мне" className="text-4xl md:text-5xl mb-8" />
            <div className="space-y-4 text-gray-500 leading-relaxed text-base md:text-lg mb-10">
              <p>Меня зовут Алина, для меня волосы — это не просто стрижка или окрашивание.</p>
              <p>Я стремлюсь сделать так, чтобы образ подходил именно вам.</p>
            </div>
            <div className="relative" style={{ height: VB_H }}>
              <BezierTimeline inView={inView} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const Services = () => {
  const { ref, inView } = useInView(0.1);
  return (
    <section id="services" className="py-24 md:py-36 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <SectionHeading text="Мои услуги" className="text-4xl md:text-5xl" />
        </div>
        <div ref={ref} className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-3xl mx-auto">
          {services.map((s, i) => (
            <div key={i} className="relative bg-white rounded-2xl p-7 border-2 transition-all duration-300" style={{ borderColor: '#d4dde6', opacity: inView ? 1 : 0, transform: inView ? 'translateY(0)' : 'translateY(20px)', transitionDelay: `${i * 0.15}s` }}>
              <s.icon className="w-8 h-8 mb-5" style={{ color: '#4A5F6A' } as any} />
              <h3 className="font-serif text-xl font-semibold text-gray-800 mb-2">{s.title}</h3>
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
                <span className="font-semibold" style={{ color: '#4A5F6A' }}>{s.price}</span>
                <button onClick={() => openTelegram(`Приветствую! 👋\nХочу записаться: ${s.title} — ${s.price}`)} className="text-sm text-gray-400 font-medium hover:text-[#4A5F6A]">Записаться →</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const WhyMe = () => {
  const { ref, inView } = useInView(0.1);
  const reasons = ['Профессиональный подход', 'Уютная атмосфера', 'Собственная линия косметики', 'Честные рекомендации'];
  return (
    <section className="py-24 md:py-36 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <SectionHeading text="Почему выбирают меня?" className="text-3xl sm:text-4xl md:text-5xl" />
        </div>
        <div className="mb-16 grid grid-cols-2 md:grid-cols-4 gap-8 max-w-3xl mx-auto">
          <AnimatedCounter target={15} label="лет опыта" inView={inView} duration={3000} />
          <AnimatedCounter target={0} label="вреда для волос" inView={inView} special="zero" />
          <AnimatedCounter target={1000} label="счастливых клиентов" inView={inView} duration={1500} />
          <AnimatedCounter target={500} label="довольных отзывов" inView={inView} duration={2000} />
        </div>
        <div ref={ref} className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {reasons.map((text, i) => (
            <div key={i} className="relative bg-white rounded-2xl p-7 border-2 transition-all duration-300" style={{ borderColor: '#c8d4dd', opacity: inView ? 1 : 0, transform: inView ? 'translateY(0)' : 'translateY(20px)', transitionDelay: `${i * 0.15}s` }}>
              <div className="w-10 h-10 rounded-full flex items-center justify-center mb-5" style={{ backgroundColor: 'rgba(74,95,106,0.08)' }}>
                <Check className="w-5 h-5" style={{ color: '#4A5F6A' }} />
              </div>
              <p className="text-gray-600 leading-relaxed">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Portfolio = () => {
  const { ref, inView } = useInView(0.1);
  const [filter, setFilter] = useState('Все');
  const filters = ['Все', 'Стрижки', 'Окрашивания'];
  return (
    <section id="portfolio" className="py-24 md:py-36 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <SectionHeading text="Портфолио" className="text-4xl md:text-5xl" />
        </div>
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {filters.map(f => (
            <button key={f} onClick={() => setFilter(f)} className="px-5 py-2 rounded-full text-sm font-medium transition-all duration-300" style={filter === f ? { backgroundColor: '#4A5F6A', color: '#fff' } : { backgroundColor: '#fff', color: '#6b7280', border: '1px solid #e5e7eb' }}>
              {f}
            </button>
          ))}
        </div>
        <div ref={ref} className="space-y-12">
          {(filter === 'Все' || filter === 'Стрижки') && (
            <div className="mb-10">
              <h3 className="font-serif text-lg font-semibold text-gray-700 mb-5 text-center">Женские стрижки</h3>
              <div className="md:hidden">
                <div className="flex gap-3 overflow-x-auto pb-4">
                  {portfolioRows.female.map((img, i) => (
                    <div key={i} className="flex-shrink-0 w-64 h-80 rounded-2xl overflow-hidden shadow-lg">
                      <img src={img.src} alt={img.label} className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

const Products = () => {
  const [filter, setFilter] = useState('Все');
  const [selectedProduct, setSelectedProduct] = useState<typeof products[0] | null>(null);
  const { cart, addToCart, updateQuantity } = useCart();
  const { ref, inView } = useInView(0.1);
  
  const categories = ['Все', 'Аксессуары', 'Шампуни', 'Маски и бальзамы', 'Спреи и стайлинг', 'Масла и уход', 'Наборы', 'Дополнительно'];
  const filteredProducts = filter === 'Все' ? products : products.filter(p => p.category === filter);

  return (
    <section id="products" className="py-24 md:py-36 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 md:mb-16">
          <SectionHeading text="Продукция" className="text-xl sm:text-2xl md:text-3xl lg:text-4xl xl:text-5xl" noWrap={true} />
          <p className="text-gray-500 mt-4 text-sm sm:text-base md:text-lg">Средства и аксессуары, которые я рекомендую</p>
        </div>
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {categories.map(cat => (
            <button key={cat} onClick={() => setFilter(cat)} className="px-4 py-2 rounded-full text-sm font-medium transition-all duration-300" style={filter === cat ? { backgroundColor: '#4A5F6A', color: '#fff' } : { backgroundColor: '#fff', color: '#6b7280', border: '1px solid #e5e7eb' }}>
              {cat}
            </button>
          ))}
        </div>
        <div ref={ref} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 md:gap-6">
          {filteredProducts.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} inView={inView} onOpen={() => setSelectedProduct(product)} />
          ))}
        </div>
      </div>

      {selectedProduct && (
        <ProductModal 
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          cart={cart}
          addToCart={addToCart}
          updateQuantity={updateQuantity}
        />
      )}
    </section>
  );
};

const Testimonials = () => {
  const { ref, inView } = useInView(0.1);
  const testimonials = [
    { text: 'Алина, стрижка последняя прям бомба!' },
    { text: 'Кстати! Цвет волос просто супер!' },
    { text: 'Словно по взмаху волшебной палочки' },
  ];
  return (
    <section id="testimonials" className="py-24 md:py-36 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <SectionHeading text="Отзывы" className="text-4xl md:text-5xl" />
        </div>
        <div ref={ref} className="grid md:grid-cols-3 gap-5">
          {testimonials.map((t, i) => (
            <div key={i} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-lg transition-all duration-300" style={{ opacity: inView ? 1 : 0, transform: inView ? 'translateY(0)' : 'translateY(20px)', transitionDelay: `${i * 0.15}s` }}>
              <div className="flex gap-1 mb-3">
                {[...Array(5)].map((_, j) => (
                  <Star key={j} className="w-5 h-5 fill-current" style={{ color: '#4A5F6A' }} />
                ))}
              </div>
              <p className="text-gray-700 leading-relaxed italic">«{t.text}»</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Contact = () => {
  const { ref, inView } = useInView(0.1);
  const items = [
    { icon: MapPin, label: 'Адрес', content: 'мкр. Сходня, ул. Овражная, вл. 22' },
    { icon: Phone, label: 'Телефон', content: '+7 (926) 436-77-79', href: 'tel:+79264367779' },
    { icon: Clock, label: 'Часы работы', content: 'Пн-Сб с 10:00 до 21:00' },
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
              <div key={label} className="flex items-center gap-5 bg-gray-50 rounded-2xl px-7 py-6 border border-gray-100" style={{ opacity: inView ? 1 : 0, transitionDelay: `${i * 0.1}s` }}>
                <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: 'rgba(74,95,106,0.08)' }}>
                  <Icon className="w-5 h-5" style={{ color: '#4A5F6A' }} />
                </div>
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-widest mb-0.5">{label}</p>
                  {href ? (
                    <a href={href} className="text-gray-800 font-medium">{content}</a>
                  ) : (
                    <p className="text-gray-800 font-medium">{content}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
          <div className="rounded-3xl overflow-hidden shadow-xl h-80 lg:h-96">
            <iframe src="https://yandex.ru/map-widget/v1/?um=constructor%3Acc67cf6bb0e5dfd1aeeffa09bb255d3e69df89a21065443cc86c7816a8a925f5&source=constructor" width="100%" height="100%" style={{ border: 0 }} title="Студия" />
          </div>
        </div>
      </div>
    </section>
  );
};

const Footer = () => (
  <footer className="bg-gray-900 text-white py-12">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col items-center gap-6">
        <a href="#" className="flex items-center gap-2">
          <Logo size={32} />
          <span className="font-serif text-2xl font-semibold">Alina Chianti</span>
        </a>
        <p className="text-gray-400 text-sm">© 2024 Алина Кьянти. Все права защищены.</p>
      </div>
    </div>
  </footer>
);

// ─────────────────────────────────────────────
// APP
// ─────────────────────────────────────────────

function App() {
  return (
    <CartProvider>
      <SlideUpStyle />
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