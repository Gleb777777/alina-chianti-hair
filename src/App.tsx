import { useState, useEffect, useRef, useCallback, createContext, useContext, createElement } from 'react';
import {
  Menu,
  X,
  Phone,
  MapPin,
  Clock,
  Star,
  ChevronDown,
  Check,
  Droplet,
  FlaskConical,
    Tag,

  Sparkles,

  Gem,

  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Images
} from 'lucide-react';
import { supabase } from './lib/supabase';
import AdminPage from './Admin';
import Checkout from './checkout/Checkout';
import DemoOrders, { CustomerDemoOrder, DemoBanner } from './checkout/DemoOrders';
import { demoCheckoutEnabled } from './checkout/demo';

const globalStyles = `
  @keyframes slide-up {
    from { transform: translateY(100%); opacity: 0; }
    to { transform: translateY(0); opacity: 1; }
  }
  .animate-slide-up { animation: slide-up 0.3s ease-out; }

  @keyframes soft-pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.35; }
  }
  .animate-soft-pulse { animation: soft-pulse 2.5s ease-in-out infinite; }
  
  @keyframes modal-slide-up {
    from { opacity: 0; transform: translateY(30px) scale(0.95); }
    to { opacity: 1; transform: translateY(0) scale(1); }
  }
  .animate-modal-slide-up { animation: modal-slide-up 0.3s ease-out; }

  @keyframes marquee {
    0% { transform: translateX(0); }
    100% { transform: translateX(-50%); }
  }
    .animate-marquee { animation: marquee 30s linear infinite; }

  @keyframes photo-crossfade {
    from { opacity: 0.4; transform: scale(1.04); }
    to { opacity: 1; transform: scale(1); }
  }
  .animate-photo-crossfade { animation: photo-crossfade 0.5s ease; }

  /* ── ПРЕЛОАДЕР: кольцо роста ── */
  @keyframes preloader-draw {
    0% { stroke-dashoffset: 220; }
    60% { stroke-dashoffset: 0; }
    100% { stroke-dashoffset: 0; }
  }
  @keyframes preloader-fade-logo {
    0% { opacity: 0; transform: scale(0.85); }
    30% { opacity: 1; transform: scale(1); }
    100% { opacity: 1; transform: scale(1); }
  }
  @keyframes preloader-text-fade {
    0%, 20% { opacity: 0; transform: translateY(6px); }
    45% { opacity: 1; transform: translateY(0); }
    100% { opacity: 1; transform: translateY(0); }
  }
  @keyframes preloader-exit {
    0% { opacity: 1; }
    100% { opacity: 0; visibility: hidden; }
  }
  .preloader-exit { animation: preloader-exit 0.6s ease forwards; }
  @keyframes icon-pulse-glow {
    0%   { box-shadow: 0 0 0 0 rgba(92,107,94,0.45); }
    70%  { box-shadow: 0 0 0 10px rgba(92,107,94,0); }
    100% { box-shadow: 0 0 0 0 rgba(92,107,94,0); }
  }
  @keyframes box-pop {
    0% { opacity: 0; transform: scale(0.3); }
    60% { opacity: 1; transform: scale(1.25); }
    100% { opacity: 1; transform: scale(1); }
  }
  @keyframes cart-bounce {
    0%   { transform: scale(1) rotate(0deg); }
    30%  { transform: scale(1.3) rotate(-8deg); }
    55%  { transform: scale(0.95) rotate(5deg); }
    75%  { transform: scale(1.1) rotate(-2deg); }
    100% { transform: scale(1) rotate(0deg); }
  }
  @keyframes fade-up { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes soft-ring-pulse {
    0%   { box-shadow: 0 0 0 0 rgba(92,107,94,0.35); }
    70%  { box-shadow: 0 0 0 12px rgba(92,107,94,0); }
    100% { box-shadow: 0 0 0 0 rgba(92,107,94,0); }
  }
  .btn-soft-pulse { animation: soft-ring-pulse 2.6s ease-out infinite; }
  .btn-soft-pulse:hover { animation: none; }
  @media (prefers-reduced-motion: reduce) {
    .btn-soft-pulse { animation: none; }
  }
  html, body {
  overflow-x: clip;
  max-width: 100%;
  position: relative;
  overscroll-behavior-x: none;
}

#root {
  overflow-x: clip;
  max-width: 100%;
}

* {
  touch-action: pan-y;
}

.hscroll-carousel {
  touch-action: pan-x pan-y;
}
`;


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
      const saved = localStorage.getItem(demoCheckoutEnabled ? 'cart:demo' : 'cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(demoCheckoutEnabled ? 'cart:demo' : 'cart', JSON.stringify(cart));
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

function useInView(threshold = 0.1, deps: any[] = []) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    
    const obs = new IntersectionObserver(
      ([entry]) => { 
        if (entry.isIntersecting) { 
          setInView(true); 
          obs.disconnect(); 
        } 
      },
      { threshold, rootMargin: '50px' }
    );
    obs.observe(el);
    return () => {
      obs.disconnect();
    };
  }, [threshold, ...deps]);
  
  return { ref, inView };
}

function useModalScrollLock(
  overlayRef: React.RefObject<HTMLElement>,
  panelRef: React.RefObject<HTMLElement>
) {
  useEffect(() => {
    const scrollY = window.scrollY;
    const body = document.body;
    const prev = {
      position: body.style.position,
      top: body.style.top,
      width: body.style.width,
      overflow: body.style.overflow,
    };

    body.style.position = 'fixed';
    body.style.top = `-${scrollY}px`;
    body.style.width = '100%';
    body.style.overflow = 'hidden';

    const overlay = overlayRef.current;
    const panel = panelRef.current;

    const onWheel = (e: WheelEvent) => {
      const inner = panel;                 // колонка с текстом (компьютер)
      const outer = panel?.parentElement;  // всё окно поста (телефон)
      const target = e.target as Node;

      // Колесо над текстом — обычная прокрутка
      if (inner && inner.contains(target)) return;
      // Телефон: окно прокручивается целиком, пусть браузер делает это сам
      if (outer && outer.contains(target) && outer.scrollHeight > outer.clientHeight + 1) return;

      // Колесо над затемнением или над фото на компьютере — крутим пост
      e.preventDefault();
      const scroller =
        inner && inner.scrollHeight > inner.clientHeight + 1 ? inner : outer;
      if (scroller) {
        const k = e.deltaMode === 1 ? 16 : 1;
        scroller.scrollTop += e.deltaY * k;
      }
    };
    overlay?.addEventListener('wheel', onWheel, { passive: false });

    return () => {
      overlay?.removeEventListener('wheel', onWheel);
      body.style.position = prev.position;
      body.style.top = prev.top;
      body.style.width = prev.width;
      body.style.overflow = prev.overflow;
      window.scrollTo({ top: scrollY, behavior: 'instant' as ScrollBehavior });
    };
  }, []);
}

function useCounter(target: number, duration: number, active: boolean) {
  const [count, setCount] = useState(0);
  const [hasAnimated, setHasAnimated] = useState(false);
  
  useEffect(() => {
    if (!active || hasAnimated) return;
    setHasAnimated(true);
    
    let startTime: number | null = null;
    
    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const currentCount = Math.floor(progress * target);
      setCount(currentCount);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setCount(target);
      }
    };
    
    requestAnimationFrame(animate);
  }, [active, target, duration, hasAnimated]);
  
  return count;
}

// ─────────────────────────────────────────────
// SVG ICONS  (outline, strokeWidth 1.6, all identical weight)
// ─────────────────────────────────────────────

const IconScissors = ({ color = "#5C6B5E", size = 22 }: { color?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="6" cy="6" r="3" /><circle cx="6" cy="18" r="3" />
    <line x1="20" y1="4" x2="8.12" y2="15.88" />
    <line x1="14.47" y1="14.48" x2="20" y2="20" />
    <line x1="8.12" y1="8.12" x2="12" y2="12" />
  </svg>
);

const IconGradCap = ({ color = '#5C6B5E', size = 22 }: { color?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 10L12 5 2 10l10 5 10-5z" />
    <path d="M6 12v5c0 1 2.5 3 6 3s6-2 6-3v-5" />
    <line x1="22" y1="10" x2="22" y2="15" />
  </svg>
);

const IconStar = ({ color = '#5C6B5E', size = 22 }: { color?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);

const IconPin = ({ color = '#5C6B5E', size = 22 }: { color?: string; size?: number }) => (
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

const CombIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" stroke="none">
    {/* Ручка — вытянутая капсула снизу */}
    <rect x="9" y="15" width="6" height="8" rx="3" />
    {/* Спинка — широкая плашка, соединяет ручку и зубцы */}
    <rect x="4" y="10.5" width="16" height="4" rx="2" />
    {/* Зубцы — отдельные капсулы с закруглёнными кончиками */}
    <rect x="4.5"  y="2" width="2.2" height="9.5" rx="1.1" />
    <rect x="7.9"  y="2" width="2.2" height="9.5" rx="1.1" />
    <rect x="11.3" y="2" width="2.2" height="9.5" rx="1.1" />
    <rect x="14.7" y="2" width="2.2" height="9.5" rx="1.1" />
    <rect x="18.1" y="2" width="2.2" height="9.5" rx="1.1" />
  </svg>
);

const RazorIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M7 3h10v4h-10z" />
    <path d="M12 7v4" />
    <path d="M12 11a2 2 0 0 1 2 2v6a2 2 0 1 1 -4 0v-6a2 2 0 0 1 2 -2z" />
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
const DropletIcon = ({ className }: { className?: string }) => (
  <Droplet className={className} strokeWidth={1.6} />
);

// Ножницы с анимированными лезвиями — только для прелоадера
const AnimatedScissorsIcon = ({ color = '#5C6B5E', size = 22 }: { color?: string; size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ animation: 'scissors-bob 0.9s ease-in-out infinite', transformOrigin: '12px 12px' }}
  >
    {/* Держатели (кольца) — статичные */}
    <circle cx="6" cy="6" r="2.5" />
    <circle cx="6" cy="18" r="2.5" />

    {/* Руки от держателей к оси — статичные */}
    <line x1="7.8" y1="7.8" x2="12" y2="12" />
    <line x1="7.8" y1="16.2" x2="12" y2="12" />

    {/* Лезвие 1 — вращается вокруг оси (12,12) */}
    <g style={{ transformOrigin: '12px 12px', animation: 'blade-open-top 0.9s ease-in-out infinite' }}>
      <line x1="12" y1="12" x2="20" y2="12" />
    </g>

    {/* Лезвие 2 — вращается вокруг оси (12,12), зеркально */}
    <g style={{ transformOrigin: '12px 12px', animation: 'blade-open-bottom 0.9s ease-in-out infinite' }}>
      <line x1="12" y1="12" x2="20" y2="12" />
    </g>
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

const SplitText = ({ text, className = '', delay = 0, active = true }: { text: string; className?: string; delay?: number; active?: boolean }) => {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!active) return;
    const t = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(t);
  }, [delay, active]);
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

const BorderBeam = ({ size = 80, duration = 3, colorFrom = '#5C6B5E', colorTo = '#8A9B8C' }: {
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
  service, index, inView, onOpen,
}: {
  service: { title: string; icon: React.ComponentType<{ className?: string }> };
  index: number;
  inView: boolean;
  onOpen: () => void;
}) => {
  const [hovered, setHovered] = useState(false);

  const handleBooking = () => {
    openTelegram(`Приветствую! 👋
Хочу записаться к вам на услугу: ${service.title}
Подскажите, пожалуйста, стоимость и ближайшее свободное время`);
  };

  return (
    <div
      onClick={onOpen}
      className="relative bg-white rounded-2xl p-6 border-2 hover:-translate-y-1 transition-all duration-300 cursor-pointer overflow-hidden flex flex-col h-full"
      style={{
        borderColor: hovered ? 'transparent' : '#d4dde6',
        boxShadow: hovered ? '0 12px 40px rgba(92,107,94,0.13)' : '0 4px 15px rgba(0,0,0,0.05)',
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
              background: `conic-gradient(from var(--beam-angle), transparent 0%, transparent 85%, #5C6B5E 90%, #8A9B8C 95%, transparent 100%)`,
              WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
              WebkitMaskComposite: 'xor',
              maskComposite: 'exclude',
              padding: '1.5px',
              animation: 'beam-rotate 4s linear infinite',
            }}
          />
        </div>
      )}

      <div
        aria-hidden="true"
        className="absolute top-5 right-5 z-10 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300"
        style={{
          backgroundColor: hovered ? '#5C6B5E' : 'rgba(92,107,94,0.08)',
          color: hovered ? '#fff' : '#5C6B5E',
        }}
      >
        <ArrowUpRight className="w-4 h-4" strokeWidth={2} />
      </div>

      <service.icon className="w-8 h-8 mb-4 relative z-10" style={{ color: '#5C6B5E' }} />
      <h3 className="font-serif text-xl font-semibold text-gray-800 mb-2 relative z-10 pr-8">{service.title}</h3>
      <div className="mt-auto pt-4 border-t border-gray-100 relative z-10">
        <button
          onClick={(e) => { e.stopPropagation(); handleBooking(); }}
          className="text-sm text-gray-400 font-medium transition-colors duration-200 hover:text-[#5C6B5E]"
        >
          Записаться →
        </button>
      </div>
    </div>
  );
};

const ServiceModal = ({ service, onClose }: {
  service: { title: string; icon: React.ComponentType<{ className?: string }>; image: string; tagline: string; description: string; portfolioId: string };
  onClose: () => void;
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = 'unset'; };
  }, []);

  const handleBooking = () => {
    openTelegram(`Приветствую! 👋\nХочу записаться к вам на услугу: ${service.title}\nПодскажите, пожалуйста, стоимость и ближайшее свободное время`);
  };


  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div
        className="relative bg-white rounded-3xl overflow-hidden shadow-2xl animate-modal-slide-up w-full max-h-[88vh] overflow-y-auto"
        style={{ maxWidth: 900 }}
        onClick={e => e.stopPropagation()}
      >
        <div className="md:flex md:min-h-[540px]">
          <div className="md:w-[48%] shrink-0 relative bg-gray-100 h-64 md:h-auto">
            {!imgFailed && (
              <img
                src={service.image}
                alt={service.title}
                className="w-full h-full object-cover"
                onError={() => setImgFailed(true)}
              />
            )}
            {imgFailed && (
              <div className="absolute inset-0 flex items-center justify-center">
                <service.icon className="w-10 h-10" style={{ color: '#c4ccc0' }} />
              </div>
            )}
          </div>

          <div className="relative p-8 md:p-10 md:w-[52%] flex flex-col justify-center">
            <button
              onClick={onClose}
              className="absolute top-5 right-5 z-20 w-9 h-9 rounded-full bg-white hover:bg-gray-100 flex items-center justify-center transition-all duration-300 hover:rotate-90 shadow-sm border border-gray-100"
            >
              <X className="w-4 h-4 text-gray-500" />
            </button>

            <div className="flex items-center gap-2 mb-6" style={{ opacity: 0, animation: 'fade-up 0.5s ease forwards' }}>
              <span className="w-9 h-9 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: 'rgba(92,107,94,0.08)' }}>
                <service.icon className="w-4 h-4" style={{ color: '#5C6B5E' }} />
              </span>
              <span className="text-xs font-semibold tracking-[0.15em] text-gray-400 uppercase">Услуга</span>
            </div>

            <h3
              className="font-serif text-3xl md:text-[2.6rem] font-bold text-gray-800 mb-5 leading-[1.15]"
              style={{ opacity: 0, animation: 'fade-up 0.5s ease forwards', animationDelay: '90ms' }}
            >
              {service.title}
            </h3>

            <p
              className="font-serif text-lg md:text-xl font-semibold text-gray-700 mb-4 leading-snug"
              style={{ opacity: 0, animation: 'fade-up 0.5s ease forwards', animationDelay: '180ms' }}
            >
              {service.tagline}
            </p>

            <p
              className="text-gray-500 leading-relaxed mb-8"
              style={{ opacity: 0, animation: 'fade-up 0.5s ease forwards', animationDelay: '260ms' }}
            >
              {service.description}
            </p>

            <div style={{ opacity: 0, animation: 'fade-up 0.5s ease forwards', animationDelay: '360ms' }}>
  <button
    onClick={handleBooking}
    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-white font-medium text-sm transition-all duration-200 hover:shadow-lg active:scale-95"
    style={{ backgroundColor: '#5C6B5E' }}
    onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#4A5A4D')}
    onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#5C6B5E')}
  >
    Записаться →
  </button>
</div>
          </div>
        </div>
      </div>
    </div>
  );
};

const COLOR_HEX_MAP: Record<string, string> = {
  'чёрная': '#1a1a1a', 'черная': '#1a1a1a',
  'бежевая': '#d9c7a7',
  'белая': '#ffffff',
  'коричневая': '#6b4423',
  'красная': '#c0392b',
  'зелёная': '#5C6B5E', 'зеленая': '#5C6B5E',
  'синяя': '#2c3e70',
  'розовая': '#e8b4c0',
  'серая': '#9ca3af',
  'зелёный чай': '#a8c3a0', 'зеленый чай': '#a8c3a0',
  'лаванда': '#b39ddb',
  'серый жемчуг': '#c4c9d1',
  // Резиночки — палитра из 14 цветов
  'молочный': '#f2ecdd', 'айвори': '#f2ecdd', 'молочный белый': '#f2ecdd',
  'тёмный шоколад': '#3b241a', 'темный шоколад': '#3b241a', 'тёмный шоколадный': '#3b241a', 'темный шоколадный': '#3b241a',
  'золотисто-карамельный': '#c8935a', 'карамельный': '#c8935a',
  'шампань': '#e3cda5', 'светло-бежевый': '#e3cda5', 'светло бежевый': '#e3cda5',
  'серо-голубой': '#9fb0ae', 'шалфейный': '#9fb0ae',
  'пудрово-розовый': '#d9b6b2',
  'фуксия': '#d6136c', 'ярко-розовый': '#d6136c',
  'мокко': '#5a4436', 'тёмный мокко': '#5a4436', 'темный мокко': '#5a4436',
  'мятный': '#b9ddc4', 'мятный зелёный': '#b9ddc4', 'мятный зеленый': '#b9ddc4',
  'пыльно-розовый': '#c79797', 'мокко-розовый': '#c79797',
  'бордовый': '#6e1423', 'винный': '#6e1423',
  'светлый шампань': '#ecdcb7',
  'бирюзовый': '#0f5c66', 'тёмно-бирюзовый': '#0f5c66', 'темно-бирюзовый': '#0f5c66', 'изумрудный': '#0f5c66',
  'золотисто-бежевый': '#d9c191',
  // Резиночки — палитра ещё из 8 цветов
  'изумрудный тёмно-зелёный': '#0f5132', 'тёмно-зелёный': '#0f5132', 'темно-зеленый': '#0f5132',
  'мятный светлый': '#d4f0dd', 'светло-мятный': '#d4f0dd',
  'серебристо-серый': '#a8adb3', 'шёлковый серый': '#a8adb3', 'шелковый серый': '#a8adb3',
  'тёмно-синий': '#14213d', 'темно-синий': '#14213d', 'полуночный': '#14213d',
  'морская волна': '#0e6e6e', 'тил': '#0e6e6e',
  'сиреневый': '#c9b8f0',
    'лаймовый': '#a4c639', 'кислотно-зелёный': '#a4c639', 'кислотно-зеленый': '#a4c639',
  'персиковый': '#f4c197',
  // Резиночки — ещё цвета
  'золотисто-шампань': '#d4b988', 'шампань золотистый': '#d4b988',
  'светлое золото': '#e0c99a', 'светло-золотой': '#e0c99a',
  'изумрудно-зелёный': '#1f7a3d', 'изумрудно-зеленый': '#1f7a3d', 'травянисто-зелёный': '#1f7a3d', 'травянисто-зеленый': '#1f7a3d',
};
const getColorHex = (label: string) => COLOR_HEX_MAP[label.toLowerCase()] || '#ccc';
// ─────────────────────────────────────────────
// 3D TILT CARD
// ─────────────────────────────────────────────
const ProductCard = ({ product, index, inView, animKey = 0, onOpen }: {
  product: { id: number; name: string; description: string; price: string; category: string; image?: string; volumes?: { label: string; price: number }[]; colors?: { label: string; image: string }[] };
  index: number;
  inView: boolean;
  animKey?: number;
  onOpen?: () => void;
}) => {
  const { addToCart, cart, updateQuantity } = useCart();
  const [hovered, setHovered] = useState(false);

      const hasVolumes = !!product.volumes && product.volumes.length > 0;
  const hasVolumeRange = !!product.volumes && product.volumes.length > 1;
  const hasColors = !!product.colors && product.colors.length > 1;
const priceHasFromPrefix = !hasVolumes && typeof product.price === 'string' && product.price.startsWith('от ');
const priceWithoutPrefix = priceHasFromPrefix ? product.price.replace('от ', '') : product.price;
  
  const cartItem = cart.find(item => item.id === product.id);
  const isInCart = !!cartItem;
  const quantity = cartItem?.quantity || 0;

  const handleAddToCart = (e: React.MouseEvent) => {
  e.stopPropagation();
  if (hasVolumes || hasColors) {
    onOpen?.();
    return;
  }
  if (isInCart) {
      updateQuantity(product.id, quantity + 1);
    } else {
      addToCart({ id: product.id, name: product.name, price: product.price, image: product.image });
    }
  };

  const minVolumePrice = hasVolumes
    ? Math.min(...product.volumes!.map(v => v.price))
    : null;

  const handleRemoveFromCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (quantity > 1) {
      updateQuantity(product.id, quantity - 1);
    } else {
      updateQuantity(product.id, 0);
    }
  };

  return (
    <div
      onClick={onOpen}
      className="relative bg-white rounded-2xl overflow-hidden border-2 hover:-translate-y-2 transition-all duration-300 cursor-pointer flex flex-col h-full"
      style={{
        borderColor: hovered ? 'transparent' : '#d4dde6',
        boxShadow: hovered ? '0 20px 50px rgba(92,107,94,0.15)' : '0 4px 15px rgba(0,0,0,0.05)',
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
        
        <div className="absolute bottom-3 right-3 flex items-center gap-2 z-10">
          <button
            onClick={(e) => { e.stopPropagation(); onOpen?.(); }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-sm shadow-md hover:bg-white hover:shadow-lg transition-all duration-200"
          >
            <svg className="w-3.5 h-3.5" style={{ color: '#5C6B5E' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            <span className="text-xs font-medium" style={{ color: '#5C6B5E' }}>Подробнее</span>
          </button>
        </div>
      </div>

      <div className="p-5 md:p-6 flex flex-col flex-1">
        <h3 className="font-serif text-lg md:text-xl font-semibold text-gray-800 mb-2 leading-tight">{product.name}</h3>
        <p className="text-gray-500 text-sm leading-relaxed mb-4">{product.description}</p>

{hasColors && (
  <div className="flex items-center gap-1.5 mb-4">
    {product.colors!.map((c) => (
      <span
        key={c.label}
        title={c.label}
        className="w-4 h-4 rounded-full border-2 border-white shadow-sm ring-1 ring-gray-200"
        style={{ backgroundColor: getColorHex(c.label) }}
      />
    ))}
  </div>
)}

                                <div className="flex items-center justify-between pt-4 border-t border-gray-100 mt-auto">
          <span className="flex items-baseline gap-1">
  {(hasVolumeRange || priceHasFromPrefix) && (
    <span className="font-sans text-xs text-gray-400 font-normal">от</span>
  )}
  <span className="font-mono text-xl md:text-2xl font-bold" style={{ color: '#5C6B5E' }}>
    {hasVolumes ? `${minVolumePrice}₽` : priceWithoutPrefix}
  </span>
</span>
          
          {isInCart && !hasVolumes && !hasColors ? (
            <div className="flex items-center gap-2">
              <button
                onClick={handleRemoveFromCart}
                className="w-8 h-8 rounded-full border-2 flex items-center justify-center transition-colors hover:bg-gray-100"
                style={{ borderColor: '#5C6B5E', color: '#5C6B5E' }}
              >
                −
              </button>
              <span className="w-8 text-center font-bold text-lg" style={{ color: '#5C6B5E' }}>
                {quantity}
              </span>
              <button
                onClick={handleAddToCart}
                className="w-8 h-8 rounded-full flex items-center justify-center transition-colors"
                style={{ backgroundColor: '#5C6B5E', color: '#fff' }}
              >
                +
              </button>
            </div>
          ) : (
                        <button
              onClick={handleAddToCart}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-white text-sm font-medium transition-all duration-200 hover:shadow-lg active:scale-95"
              style={{ backgroundColor: '#5C6B5E' }}
              onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#4A5A4D')}
              onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#5C6B5E')}
            >
              {hasVolumes ? (
  <FlaskConical className="w-4 h-4" strokeWidth={2} />
) : hasColors ? (
  <span className="flex -space-x-1">
    {product.colors!.slice(0, 3).map((c) => (
      <span
        key={c.label}
        className="w-3 h-3 rounded-full border border-white"
        style={{ backgroundColor: getColorHex(c.label) }}
      />
    ))}
  </span>
) : (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
  </svg>
)}
{hasVolumes ? 'Выбрать объём' : hasColors ? 'Выбрать цвет' : 'В корзину'}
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

const AnimatedCounter = ({ target, label, inView, special, duration = 2000 }: {
  target: number;
  label: string;
  inView: boolean;
  special?: 'zero' | 'infinity';
  duration?: number;
}) => {
  const [count, setCount] = useState(0);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (!inView || hasAnimatedRef.current) return;
    hasAnimatedRef.current = true;

    let startTime: number | null = null;
    let animationId: number;

    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      const eased = 1 - Math.pow(1 - progress, 3);
      const currentCount = Math.floor(eased * target);
      
      setCount(currentCount);

      if (progress < 1) {
        animationId = requestAnimationFrame(animate);
      } else {
        setCount(target);
      }
    };

    animationId = requestAnimationFrame(animate);
    return () => {
      if (animationId) cancelAnimationFrame(animationId);
    };
  }, [inView, target, duration]);

  return (
    <div className="text-center flex flex-col items-center justify-between h-32">
      <div className="flex items-center justify-center flex-1">
        {special === 'zero' ? (
  <p className="font-serif text-5xl md:text-6xl font-bold animate-soft-pulse" style={{ color: '#5C6B5E' }}>0</p>
) : special === 'infinity' ? (
          <svg className="w-18 h-18 md:w-24 md:h-24" style={{ transform: 'translateY(8px)' }} viewBox="0 0 100 50" fill="none">
            <path d="M20 25 C20 15,35 15,50 25 C65 35,80 35,80 25 C80 15,65 15,50 25 C35 35,20 35,20 25"
              stroke="rgba(92,107,94,0.2)" strokeWidth="4" strokeLinecap="round" />
            <path d="M20 25 C20 15,35 15,50 25 C65 35,80 35,80 25 C80 15,65 15,50 25 C35 35,20 35,20 25"
              stroke="#5C6B5E" strokeWidth="4" strokeLinecap="round"
              strokeDasharray="80 120"
              style={{ animation: 'infinity-flow 3.5s linear infinite' }} />
          </svg>
        ) : (
          <p className="font-serif text-5xl md:text-6xl font-bold flex items-start" style={{ color: '#5C6B5E' }}>
  {count}
  <span className="text-2xl md:text-3xl" style={{ marginTop: '0.15em' }}>+</span>
</p>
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
  
  // НОВОЕ: состояние для последовательного появления отзывов
  const [visibleTestimonials, setVisibleTestimonials] = useState<number[]>([]);
  
  // НОВОЕ: последовательное появление отзывов с задержкой
  useEffect(() => {
    if (inView) {
      setVisibleTestimonials([]); // Сброс
      const timeouts: NodeJS.Timeout[] = [];
      
      testimonials.forEach((_, index) => {
        const timeout = setTimeout(() => {
          setVisibleTestimonials(prev => [...prev, index]);
        }, index * 500); // Задержка 300ms между отзывами
        
        timeouts.push(timeout);
      });
      
      return () => {
        timeouts.forEach(clearTimeout);
      };
    }
  }, [inView, testimonials.length]);
  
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
    <div
      ref={containerRef}
      className="relative"
            style={{ minHeight: `calc(100vh + ${testimonials.length * 35}px)` }}
    >
      {testimonials.map((t, i) => {
        const step = 0.85 / testimonials.length;
        const p = Math.max(0, Math.min(1, scrollProgress - i * step));
        
        // При скролле вниз: карточки наслаиваются сверху (z-index уменьшается)
        // При скролле вверх: карточки наслаиваются снизу (z-index увеличивается)
        const zIndex = scrollDirection === 'down' 
          ? testimonials.length - i 
          : i + 1;
        
        // НОВОЕ: проверяем, появился ли отзыв
        const isVisible = visibleTestimonials.includes(i);
        
        return (
          <div 
            key={i} 
            className="sticky mb-3"
            style={{ 
              top: scrollDirection === 'down' ? '6rem' : 'auto',
              bottom: scrollDirection === 'up' ? '6rem' : 'auto',
              zIndex: zIndex,
              opacity: isVisible ? (1 - p * 0.3) : 0, 
              transform: isVisible
                ? `translateY(${p * -30}px) scale(${1 - p * 0.05}) rotate(${(i % 2 === 0 ? -1 : 1) * p * 2}deg)` 
                : 'translateY(40px)', 
              transition: `opacity 0.5s ease ${i * 0.12}s, transform 0.5s ease ${i * 0.12}s` 
            }}
          >
            <div 
  className="relative overflow-hidden bg-white rounded-2xl p-5 md:p-6 border border-gray-100 shadow-lg mx-auto max-w-2xl transition-shadow duration-300"
  onMouseEnter={e => (e.currentTarget.style.boxShadow = '0 25px 50px rgba(92,107,94,0.12)')}
  onMouseLeave={e => (e.currentTarget.style.boxShadow = '')}
>
  <span
  className="absolute -top-2 right-3 font-serif select-none pointer-events-none"
  style={{ fontSize: '5.5rem', lineHeight: 1, color: '#5C6B5E', opacity: 0.08 }}
  aria-hidden="true"
>
  "
</span>
  <div className="flex gap-1 mb-3 relative z-10">
    {[...Array(5)].map((_, j) => (
      <Star key={j} className="w-5 h-5 fill-current" style={{ color: '#5C6B5E' }} />
    ))}
  </div>
  <p className="text-gray-700 leading-relaxed mb-3 italic text-sm md:text-base font-medium whitespace-pre-line relative z-10">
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

const ImageRow = ({ images, title, inView, groupDelay = 0, sectionId, demoIndex = 0 }: { 
  images: { src: string; label: string }[]; 
  title: string; 
  inView: boolean; 
  groupDelay?: number;
  sectionId?: string;
  demoIndex?: number;
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [visibleImages, setVisibleImages] = useState<number[]>([]);
  const demoShownRef = useRef(false);
  const mobileScrollRef = useRef<HTMLDivElement>(null);
const [canScrollLeft, setCanScrollLeft] = useState(false);
const [canScrollRight, setCanScrollRight] = useState(true);

const updateScrollButtons = () => {
  const el = mobileScrollRef.current;
  if (!el) return;
  setCanScrollLeft(el.scrollLeft > 20);
  setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 20);
};

useEffect(() => {
  updateScrollButtons();
}, [images.length]);

const scrollMobileBy = (direction: 1 | -1) => {
  const el = mobileScrollRef.current;
  if (!el) return;
  const cardWidth = 288 + 12; // ширина карточки (w-72) + отступ (gap-3)
  el.scrollBy({ left: direction * cardWidth, behavior: 'smooth' });
};
  
  useEffect(() => {
    if (!inView) return;

    setVisibleImages([]);
    const startOffset = groupDelay * 1000;

    images.forEach((_, index) => {
      setTimeout(() => {
        setVisibleImages(prev => [...prev, index]);
      }, startOffset + index * 300);
    });

    if (!demoShownRef.current) {
      demoShownRef.current = true;
      const demoStart = startOffset + images.length * 300 + 500;
      const demoOn = setTimeout(() => setHoveredIndex(demoIndex), demoStart);
      const demoOff = setTimeout(() => setHoveredIndex(null), demoStart + 750);
      return () => { clearTimeout(demoOn); clearTimeout(demoOff); };
    }
  }, [inView, images.length, groupDelay]);

  return (
    <div className="mb-10" id={sectionId}>
      <h3 className="font-serif text-lg font-semibold text-gray-700 mb-5 text-center">
        {title}
      </h3>
      
      {/* Мобильная версия — горизонтальный скролл со стрелками */}
<div className="md:hidden relative">
  <div
    ref={mobileScrollRef}
    onScroll={updateScrollButtons}
    className="flex gap-3 overflow-x-auto pb-4 snap-x snap-mandatory px-4"
    style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
  >
    {images.map((img, i) => (
      <div
        key={img.src}
        className="flex-shrink-0 w-72 h-96 snap-start"
      >
        <div
          className="w-full h-full rounded-2xl overflow-hidden shadow-lg relative"
          style={{
            opacity: inView ? 1 : 0,
            transform: inView ? 'translateX(0)' : 'translateX(-50px)',
            transition: `opacity 0.6s ease ${groupDelay + i * 0.3}s, transform 0.6s ease ${groupDelay + i * 0.3}s`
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
      </div>
    ))}
  </div>

  {canScrollLeft && (
    <button
      onClick={() => scrollMobileBy(-1)}
      className="absolute left-1 top-[calc(50%-16px)] -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center z-10 transition-transform active:scale-90"
      style={{ background: 'rgba(255,255,255,0.92)', boxShadow: '0 4px 14px rgba(0,0,0,0.18)' }}
      aria-label="Предыдущее фото"
    >
      <svg className="w-5 h-5" fill="none" stroke="#5C6B5E" strokeWidth="2.4" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
      </svg>
    </button>
  )}
  {canScrollRight && (
    <button
      onClick={() => scrollMobileBy(1)}
      className="absolute right-1 top-[calc(50%-16px)] -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center z-10 transition-transform active:scale-90"
      style={{ background: 'rgba(255,255,255,0.92)', boxShadow: '0 4px 14px rgba(0,0,0,0.18)' }}
      aria-label="Следующее фото"
    >
      <svg className="w-5 h-5" fill="none" stroke="#5C6B5E" strokeWidth="2.4" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
      </svg>
    </button>
  )}
</div>
      
      {/* Десктопная версия — карусель, карточки крупнее и с меньшим нахлёстом */}
      <div className="hidden md:block relative h-80 w-full">
        {images.map((img, i) => {
          const isHovered = hoveredIndex === i;
          const offset = (i - (images.length - 1) / 2) * 185;
          const isVisible = visibleImages.includes(i);
          
          return (
            <div
              key={img.src}
              className="absolute w-64 h-80 rounded-2xl overflow-hidden cursor-pointer"
              style={{
  left: '50%',
  top: 0,
  transform: `translateX(calc(-50% + ${offset}px)) translateY(${isHovered ? -14 : 0}px) scale(${isHovered ? 1.1 : 1}) rotate(${isHovered ? 0 : (i % 2 === 0 ? -4 : 4)}deg)`,
  zIndex: isHovered ? 20 : i + 1,
  opacity: isVisible ? 1 : 0,
  boxShadow: isHovered ? '0 20px 40px rgba(0,0,0,0.25)' : '0 6px 16px rgba(0,0,0,0.12)',
  transition: `transform 0.5s ease-out, box-shadow 0.3s ease, opacity 0.6s ease`,
}}
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              <img
                src={img.src}
                alt={img.label}
                className="w-full h-full object-cover"
                style={{
                  transition: 'transform 0.5s ease',
                  transform: isHovered ? 'scale(1.08)' : 'scale(1)'
                }}
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"
                style={{
                  transition: 'opacity 0.3s ease',
                  opacity: isHovered ? 1 : 0
                }}
              >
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
// PRELOADER — кольцо роста
// ─────────────────────────────────────────────

const Preloader = ({ ready, onFinish }: { ready: boolean; onFinish: () => void }) => {
  const [leaving, setLeaving] = useState(false);
  const [minTimeElapsed, setMinTimeElapsed] = useState(false);

    useEffect(() => {
  // Эстетический минимум — чтобы кольцо и логотип успели доиграть анимацию,
  // даже если фото загрузилось мгновенно
  const minTimer = setTimeout(() => setMinTimeElapsed(true), 1400);

  return () => {
    clearTimeout(minTimer);
  };
}, []);

  useEffect(() => {
  // Уходим, только когда и фото реально готово, и прошёл минимум времени
  if (ready && minTimeElapsed) {
    setLeaving(true);
  }
}, [ready, minTimeElapsed]);

  useEffect(() => {
    if (!leaving) return;
    const t = setTimeout(onFinish, 620); // ждём конец fade-анимации
    return () => clearTimeout(t);
  }, [leaving, onFinish]);

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-white ${leaving ? 'preloader-exit' : ''}`}
      style={{ transition: 'opacity 0.6s ease' }}
      aria-hidden="true"
    >
      <div className="flex flex-col items-center gap-5">
        {/* Логотип с обводкой-кольцом */}
        <div
  className="relative flex items-center justify-center"
  style={{
    width: 116,
    height: 116,
    animation: 'preloader-fade-logo 0.9s ease forwards',
  }}
>
  <svg width="116" height="116" viewBox="0 0 116 116" style={{ position: 'absolute', top: 0, left: 0 }}>
    <circle cx="58" cy="58" r="44" fill="none" stroke="#e6e9e7" strokeWidth="1.5" />
    <circle
      cx="58" cy="58" r="44"
      fill="none"
      stroke="#5C6B5E"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeDasharray="277"
      strokeDashoffset="277"
      style={{
        animation: 'preloader-draw 2.6s cubic-bezier(0.65,0,0.35,1) forwards',
        transformOrigin: 'center',
        transform: 'rotate(-90deg)',
      }}
    />
  </svg>
  <Logo size={56} />
</div>

        {/* Название + подпись */}
        <div className="text-center" style={{ animation: 'preloader-text-fade 2.6s ease forwards' }}>
  <p className="font-serif text-2xl font-semibold text-gray-800 tracking-wide">
    Alina Chianti
  </p>
  <p className="text-gray-400 text-sm mt-1.5 tracking-[0.2em] uppercase">
    Красота и уход
  </p>
</div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────
// DATA
// ─────────────────────────────────────────────

const services = [
  {
    title: 'Женская стрижка',
    icon: ScissorsIcon,
    image: '/images/24.jpg',
    tagline: 'Форма, которая живёт вместе с вами.',
    description: 'Стрижка, которая подстраивается под вас и ваш ритм жизни. Подчёркивает достоинства внешности, раскрывает естественную текстуру волос и выглядит стильно без ежедневных усилий.',
    portfolioId: 'female-haircuts',
  },
  {
    title: 'Мужская стрижка',
    icon: ScissorsIcon,
    image: '/images/111.jpg',
    tagline: 'Точность в каждой линии.',
    description: 'Чёткая форма, аккуратные переходы и продуманная симметрия — всё, что делает стрижку выразительной. Она отлично выглядит не только сразу после работы, но и по мере отрастания волос, сохраняя форму и ухоженный вид.',
    portfolioId: 'male-haircuts',
  },
  {
    title: 'Окрашивание',
    icon: DropletIcon,
    image: '/images/d4.jpg',
    tagline: 'Цвет без компромиссов для волос.',
    description: 'Цвет, который выглядит дорого и естественно — от лёгкого обновления оттенка до заметной смены образа. Работаю с тоном, глубиной и нюансами цвета, чтобы результат гармонировал с внешностью и красиво раскрывался при разном освещении.',
    portfolioId: 'coloring',
  },
  {
    title: 'Уход за волосами',
    icon: HeartIcon,
    image: '/images/quatro copy.jpg',
    tagline: 'Второе дыхание для уставших волос.',
    description: 'Салонный уход необходим каждому. Включает в себя 3 ступени. Глубокое очищение кожи головы и полотна волос, увлажнение и восстановление. В результате вы получаете чистую кожу головы, напитанные блестящие, мягкие волосы. После процедуры волосы легче поддаются укладке и выглядят всегда ухоженно!',
    portfolioId: 'hair-care',
  },
];

const portfolioRows = {
  female: [
    { src: '/images/93 copy.JPG', label: '' },
    { src: '/images/22.jpg', label: '' },
    { src: '/images/23.jpg', label: '' },
    { src: '/images/24.jpg', label: '' },
  ],

  male: [
    { src: '/images/2026.jpg', label: '' },
    { src: '/images/photo_2026-07-02_23-24-40.jpg', label: '' },
    { src: '/images/92.jpg', label: '' },
    { src: '/images/111.jpg', label: '' },
  ],

  color: [
    { src: '/images/41.jpg', label: '' },
    { src: '/images/42.jpg', label: '' },
    { src: '/images/43.jpg', label: '' },
    { src: '/images/70 copy.jpg', label: '' },
  ],

  blond: [
    { src: '/images/odin copy.jpg', label: '' },
    { src: '/images/dva copy.jpg', label: '' },
    { src: '/images/tri copy.jpg', label: '' },
    { src: '/images/chet copy.jpg', label: '' },
  ],

  care: [
    { src: '/images/uno copy.jpg', label: '' },
    { src: '/images/dos copy.jpg', label: '' },
    { src: '/images/55555.JPG', label: '' },
    { src: '/images/quatro copy.jpg', label: '' },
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
  'Косметички': {
  marketing: 'Косметички ручной работы — удобный и стильный аксессуар для хранения косметики, уходовых средств и мелочей.',
  usage: 'Используйте для хранения и переноски косметики, уходовых средств и аксессуаров. При загрязнении протирайте влажной тканью.',
  composition: 'Материал и состав зависят от выбранной модели и цвета — указаны в карточке товара.',
},
  'Дополнительно': {
    marketing: 'Уникальный продукт ручной работы, созданный с душой. Дополнит ваш уход и подарит новые приятные ощущения.',
    usage: 'Способ применения указан на упаковке продукта.',
    composition: 'Натуральные компоненты. Точный состав уточняйте у мастера.',
  },
};

// Индивидуальные переопределения для конкретных товаров (по id)
const productOverrides: Record<number, { marketing?: string; usage?: string; composition?: string }> = {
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
    9037: {
  marketing: 'Терапевтическая формула для тонких, ослабленных и редких волос проникает в структуру волоса, интенсивно увлажняет, заметно уплотняет и утолщает волосы от корней до кончиков. Оказывает тонизирующее воздействие на кожу головы, снимает статику, обладает накопительным эффектом. Протеины и белки реконструируют слабые волосы, придавая им эластичность.',
  usage: 'Нанесите на влажные отжатые волосы от корней до кончиков. Выдержите 10 минут. Смойте тёплой водой.',
  composition: 'Дистиллированная вода, BTMS50, гидролизованные протеины сои, цетеариловый спирт, каприлик, глицерин, Д-пантенол, гидролизованные протеины пшеницы и шёлка, кондиционирующий эмульгатор, сквалан оливковый, гидролизованный кератин, молочная кислота, парфюмерная композиция, эуксил, сверхкритические экстракты зверобоя, ромашки, календулы и липы, витамины С и Е. Ph 6.',
},
9038: {
  marketing: 'Питательная восстанавливающая маска на основе масел, протеинов, кератина и других натуральных компонентов. Глубоко проникает в волосяной стержень и восполняет все пустоты, оживляет волосы уже после 1-го применения. Подходит для любого типа волос — особенно осветлённых, окрашенных, пористых, кудрявых и сухих.',
  usage: 'Нанесите на вымытые и отжатые волосы, оставьте на 20–30 минут. По истечении времени смойте водой без шампуня.',
  composition: 'Дистиллированная вода, эмульгатор растительного происхождения, масло монои де Таити, гидролизованный кератин, масло арганы, ланолин, цетеариловый спирт, ханиквот, кондиционирующий эмульгатор, протеины пшеницы и шёлка, церамиды, Д-пантенол, молочная кислота, ароматическое масло, бензоат-сорбат, фитостеролы горчицы. Ph 5,5.',
},
9039: {
  marketing: 'Этот несмываемый крем в миг преображает волосы: снимает статику, облегчает расчёсывание, бережно разглаживает структуру. Увлажняет сухие, пористые, повреждённые волосы, уплотняет их. Подходит и для кудрявых волос, защищает от негативных факторов окружающей среды.',
  usage: 'Разотрите небольшое количество крема в ладонях и нанесите на чистые влажные волосы по всей длине. Выдержите 5 минут, затем приступайте к укладке. Можно использовать и на сухих волосах для дополнительной гладкости.',
  composition: 'Гидролат иланг-иланг, эластин и коллаген, Д-пантенол, диметикон, протеины шёлка, лицегель, ароматическое масло, эуксил.',
},
9040: {
  marketing: 'Бальзам подходит для всех типов волос — используйте его каждый раз после шампуня для кондиционирования, блеска и гладкости. Отлично увлажняет, делает волосы ухоженными и рассыпчатыми без потери объёма. Обязательное средство в этапах домашнего ухода.',
  usage: 'Наносите после шампуня на отжатые волосы, выдержите 2–5 минут, смойте водой.',
  composition: 'Дистиллированная вода, эмульгатор растительного происхождения, глицерин, диметикон, масло ши, протеины пшеницы, Д-пантенол, масло арганы, ароматическое масло, эуксил.',
},
9041: {
  marketing: 'НейроФлора — инновационный спрей для волос на основе натуральных компонентов, созданный для комплексной защиты, глубокого питания и облегчения расчёсывания. Обеспечивает бережный уход, делая волосы гладкими, сильными и послушными — умный уход на уровне каждого волоска.',
  usage: 'Взболтайте перед использованием, распылите на волосы и приступайте к укладке.',
  composition: 'Дистиллированная вода, комплекс церамидов CLR, БТМС-50, протеины пшеницы, сквалан оливковый, диметикон, цетеариловый спирт, НУФ/продью 500, протеины шёлка, парфюмерная отдушка, эуксил, молочная кислота, амисол трио (МЛК), фитостеролы горчицы, масло арганы, CO2 ламинарии, витамин Е. Ph 4,5.'
},
9043: {
  marketing: 'Продукт полностью преображает и восстанавливает волосы, повреждённые окрашиванием, химической завивкой, неблагоприятными факторами внешней среды и агрессивными компонентами шампуней и укладочных средств. Придаёт волосам силу и упругость, делает их послушными, эластичными, гладкими и блестящими.',
  usage: 'Нанесите небольшое количество масла, предварительно растерев его между ладонями, на чистые подсушенные полотенцем волосы от середины длины до кончиков. Не смывайте. Уложите волосы феном или высушите естественным путём.',
  composition: 'Cyclomethicone, Dimethicone, Argania Spinosa (Argan) Kernel Oil, Parfum, Linum Usitatissimum Seed Extract, CI 26100, CI 47000.',
},
9044: {
  marketing: 'Восстанавливающий шампунь с высокоэффективной формулой нежно очищает и распутывает волосы, насыщая каждую прядь богатым антиоксидантами аргановым маслом, кератином, жирными кислотами и другими питательными веществами. Идеально подходит для волос, повреждённых окрашиванием, химическим воздействием и горячей укладкой.',
  usage: 'Нанесите на влажные волосы, вспеньте, оставьте на 1–2 минуты и тщательно смойте.',
  composition: 'Hydrolyzed Vegetable Protein PG-Propyl Silanetriol, Argania Spinosa Kernel Oil, Persea Gratissima Oil, Silk Amino Acid, Keratin Amino Acid, Hydrolyzed Keratin, Rosmarinus Officinalis Leaf Extract, Panthenol, Polyquaternium-10, Polyquaternium-7.',
},
9045: {
  marketing: 'Восстанавливающий кондиционер для волос, повреждённых окрашиванием, химическим воздействием и горячей укладкой. Бережно распутывает, оживляет и питает волосы, делая их послушными и сильными благодаря аргановому маслу, кератину и жирным кислотам.',
  usage: 'После шампуня отожмите волосы от лишней влаги и нанесите кондиционер от середины длины до кончиков. Оставьте на 1–2 минуты, затем тщательно смойте.',
  composition: 'Behentrimonium Chloride, Stearamidopropyl Dimethylamine, Argania Spinosa Kernel Oil, Simmondsia Chinensis Seed Oil, Persea Gratissima Oil, Keratin Amino Acid, Hydrolyzed Keratin, Panthenol, Polyquaternium-37.',
},
9046: {
  marketing: 'Уникальная формула серии Extra Volume насыщена антиоксидантами, маслом арганы и экстрактом почек липы, что обеспечивает естественный объём волос и делает их плотнее без утяжеления. Тонкие и ослабленные волосы приобретают здоровый вид, становятся послушными, упругими и блестящими.',
  usage: 'Нанесите на влажные волосы, вспеньте, смойте тёплой водой.',
  composition: 'Cocamidopropyl Hydroxysultaine, Cocamidopropyl Betaine, Argania Spinosa Kernel Oil, Tilia Tomentosa Bud Extract, Tocopherol, Chondrus Crispus Extract, Laminaria Saccharina Extract.',
},
9047: {
  marketing: 'Кондиционер для ослабленных, тонких и безжизненных волос. Распутывает после мытья, снижает риск повреждений при расчёсывании и укладке, предупреждает статику и пушение, питает и делает пряди плотнее и упругими — причёска дольше сохраняет пышность.',
  usage: 'Слегка отожмите волосы, нанесите кондиционер по всей длине от корней, оставьте на 1–2 минуты, тщательно смойте.',
  composition: 'Dimethicone, Cetearyl Alcohol, Behentrimonium Chloride, Argania Spinosa Kernel Oil, Nasturtium Officinale Leaf Extract, Rosmarinus Officinalis Leaf Extract, Tilia Tomentosa Bud Extract, Glycerin.',
},
9048: {
  marketing: 'Состав легко покрывает каждый волос, обволакивает и быстро фиксируется, не утяжеляя и не склеивая волосы. Подходит для сложных укладок, требующих стойкости и защиты от влажности, нейтрализует статику и снижает пушение и спутывание. Формула обогащена аргановым маслом.',
  usage: 'Круговыми движениями распылите лак с расстояния 25 см.',
  composition: 'VA/Crotonates/Vinyl Neodecanoate Copolymer, Argania Spinosa Kernel Oil.',
},
9049: {
  marketing: 'Формула на основе рисовой пудры и натурального масла арганы впитывает излишек кожного сала, легко удаляется расчёской, сохраняя естественную пышность и лёгкость волос. Питает, защищает от сухости и термических повреждений, не оставляет липкости или пудрового налёта.',
  usage: 'Встряхните флакон, распылите с расстояния 15–20 см от корней, дайте высохнуть и вмассируйте в кожу головы, затем расчешите волосы.',
  composition: 'Oryza Sativa Starch, Disiloxane, Argania Spinosa Oil, PVP, Magnesium Stearate.',
},
9050: {
  marketing: 'Культовое масло Moroccanoil Treatment в формате невесомого спрея. Лёгкая текстура быстро впитывается, разглаживает волосы и придаёт естественный блеск, защищает от сухости, ломкости и вредного воздействия окружающей среды, облегчая расчёсывание и укладку.',
  usage: 'На влажные волосы — распылите от середины длины до кончиков как основу перед сушкой. На сухие волосы — распылите от середины длины до кончиков для стойкого блеска.',
  composition: 'Isododecane, Trisiloxane, Dimethicone, Parfum, Argania Spinosa Kernel Oil, Rosmarinus Officinalis Leaf Extract, Tocopherol.',
},
9051: {
  marketing: 'Питательный шампунь на основе натуральных ингредиентов бережно и деликатно очищает волосы, а антиоксидантные компоненты глубоко защищают волосы и кожу головы. Максимально сохраняет цвет после окрашивания. Идеально подходит для длинных, седых и пористых волос, а также сухой кожи головы.',
  usage: 'Нанесите на влажные волосы, вспеньте и оставьте на 1–2 минуты, затем тщательно смойте. При необходимости повторите.',
  composition: 'Decyl Glucoside, Sodium Lauroyl Sarcosinate, Glycerin, Hydrolyzed Silk, Panthenol, Cocamidopropyl Betaine, Hydrolyzed Keratin, Tocopheryl Acetate, Squalane.',
},
9052: {
  marketing: 'Терапевтический шампунь на основе натуральных компонентов создан специально для тонких, ослабленных, редких и лишённых объёма волос, повреждённых горячей укладкой или частыми окрашиваниями. Питает и увлажняет, не утяжеляя волосы, формирует термозащитное покрытие и сохраняет объём даже при высокой влажности.',
  usage: 'Массирующими круговыми движениями распределите шампунь по коже головы до образования пены, выдержите 2–3 минуты, смойте тёплой водой.',
  composition: 'Aqua, Sodium Lauroyl Sarcosinate, Squalane, Glycerin, Panthenol, Hydrolyzed Collagen, Hydrolyzed Keratin, Cocamidopropyl Betaine, Hydrolyzed Soy Protein.',
},
9053: {
  marketing: 'Ультрапитательный восстанавливающий кондиционер для натуральных и окрашенных волос надолго сохраняет насыщенность и яркость оттенка, одновременно обеспечивая первоклассный уход, сбалансированное увлажнение и питание за счёт витаминно-минерального комплекса и молочных протеинов.',
  usage: 'Нанесите небольшое количество на влажные волосы, равномерно распределите от корней до кончиков, оставьте на 5–10 минут, смойте водой.',
  composition: 'Aqua, Cetearyl Alcohol, Glycerin, Cetyl Alcohol, Cetrimonium Chloride, Simmondsia Chinensis Seed Oil, Tocopherol, Parfum.',
},
9054: {
  marketing: 'Подарочный сертификат студии красоты — ключ к идеальному уходу для того, кто вам дорог. Можно потратить на любую услугу или продукцию студии.',
  usage: 'Сертификат передаётся получателю лично или в подарочной упаковке. Для использования необходима предварительная запись.',
  composition: 'Номинал определяется отправителем, минимальная сумма — 2000₽.',
},
  
};
const fallbackProducts = [
  // АКСЕССУАРЫ (моя косметика)

  // ДОПОЛНИТЕЛЬНО (моя косметика)

  // НОВЫЕ ТОВАРЫ — моя косметика (уже добавлено ранее)
  { id: 9037, name: 'Маска для объёма волос', price: '1950₽', category: 'Маски и бальзамы', groupType: 'mine', description: 'Уплотняет тонкие пряди и увеличивает объём ослабленных волос', image: '/images/4226.JPG', volumes: [{ label: '150мл', price: 1950 }] },
  { id: 9038, name: 'Маска с эффектом салонного ухода', price: '2100₽', category: 'Маски и бальзамы', groupType: 'mine', description: 'Восстанавливает повреждённую и пористую структуру прядей', image: '/images/4227.JPG', volumes: [{ label: '150мл', price: 2100 }, { label: '250мл', price: 3300 }, { label: '500мл (под заказ)', price: 5000 }] },
  { id: 9039, name: 'Шёлковый крем для волос', price: '1700₽', category: 'Масла и уход', groupType: 'mine', description: 'Несмываемая формула для гладкости волос', image: '/images/4229.JPG', volumes: [{ label: '50мл', price: 1700 }, { label: '100мл', price: 3200 }] },
  { id: 9040, name: 'Бальзам для волос', price: '2200₽', category: 'Маски и бальзамы', groupType: 'mine', description: 'Создаёт ухоженный вид без потери объёма', image: '/images/4228.JPG', volumes: [{ label: '200мл', price: 2200 }, { label: '250мл', price: 2800 }, { label: '500мл (под заказ)', price: 4700 }] },
  { id: 9041, name: 'НейроФлора Защитный спрей', price: '2200₽', category: 'Спреи и стайлинг', groupType: 'mine', description: 'Питает волосы и облегчает укладку', image: '/images/4230.JPG', volumes: [{ label: '150мл', price: 2200 }] },
  { id: 9054, name: 'Подарочный сертификат', price: 'от 2000₽', category: 'Дополнительно', groupType: 'mine', description: 'Ключ к идеальному уходу — на любую сумму', image: '/images/4-13.jpg' },

  // НОВЫЕ ТОВАРЫ — другие бренды
  { id: 9043, name: 'Moroccanoil Treatment Original', price: '2500₽', category: 'Масла и уход', groupType: 'others', description: 'Культовое масло для восстановления и блеска волос', image: '/images/IMG_4299.JPG', volumes: [{ label: '25мл', price: 2500 }, { label: '100мл', price: 4000 }] },
  { id: 9044, name: 'Moroccanoil Moisture Repair Shampoo', price: '750₽', category: 'Шампуни', groupType: 'others', description: 'Восстанавливающий шампунь для повреждённых волос', image: '/images/IMG_4302.JPG' },
  { id: 9045, name: 'Moroccanoil Moisture Repair Conditioner', price: '750₽', category: 'Маски и бальзамы', groupType: 'others', description: 'Восстанавливающий кондиционер для повреждённых волос', image: '/images/IMG_4301.JPG' },
  { id: 9046, name: 'Moroccanoil Extra Volume Shampoo', price: '2800₽', category: 'Шампуни', groupType: 'others', description: 'Придаёт объём тонким и ослабленным волосам', image: '/images/IMG_4292.JPG' },
  { id: 9047, name: 'Moroccanoil Extra Volume Conditioner', price: '2800₽', category: 'Маски и бальзамы', groupType: 'others', description: 'Кондиционер для объёма и лёгкого расчёсывания', image: '/images/IMG_4293.JPG' },
  { id: 9048, name: 'Moroccanoil Luminous Hairspray Strong', price: '1500₽', category: 'Спреи и стайлинг', groupType: 'others', description: 'Лак сильной фиксации без утяжеления и склеивания', image: '/images/IMG_4296.JPG', volumes: [{ label: '75мл', price: 1500 }, { label: '330мл', price: 2500 }] },
  { id: 9049, name: 'Moroccanoil Dry Shampoo Light Tones', price: '1500₽', category: 'Спреи и стайлинг', groupType: 'others', description: 'Сухой шампунь для светлых волос', image: '/images/IMG_4297.JPG', volumes: [{ label: '65мл', price: 1500 }, { label: '205мл', price: 2500 }] },
  { id: 9050, name: 'Moroccanoil Ultra-Light Treatment Mist', price: '2500₽', category: 'Масла и уход', groupType: 'others', description: 'Невесомый масло-спрей для блеска и лёгкости', image: '/images/IMG_4304.JPG', volumes: [{ label: '25мл', price: 2500 }, { label: '100мл', price: 4000 }] },
  { id: 9051, name: 'Dr.Sorbie Treatment Anti-Aging Shampoo', price: '3500₽', category: 'Шампуни', groupType: 'others', description: 'Питательный шампунь для химически обработанных волос', image: '/images/IMG_4305.JPG' },
  { id: 9052, name: 'Dr.Sorbie Volume Therapy Shampoo', price: '3500₽', category: 'Шампуни', groupType: 'others', description: 'Терапевтический шампунь для тонких и ослабленных волос', image: '/images/IMG_4306.JPG' },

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
  { year: '2008', title: 'Первые шаги', description: 'Начала свой профессиональный путь в индустрии красоты и влюбилась в профессию', Icon: IconScissors },
  { year: '2012', title: 'Экспертный рост', description: 'Непрерывно повышала квалификацию, подтвердив статус дипломированного стилиста-технолога высшего разряда', Icon: IconGradCap },
  { year: '2017', title: 'Опыт и признание', description: 'Провела тысячи стрижек и окрашиваний, изучила тонкости работы и сформировала собственный подход к уходу за волосами', Icon: IconStar },
  { year: '2020', title: 'Дом Красоты и свой бренд', description: 'Запустила производство косметики и аксессуаров для волос. Открыла собственную студию — пространство вашего комфорта, отдыха и заботы о себе', Icon: IconPin },
];

// ── Timeline geometry ──────────────────────────
// SVG viewBox: 80 wide × 480 tall.
// The curve runs through the LEFT portion (x ≈ 18–28), weaving gently.
// Icon circles sit at x = 50 (well to the right of the curve, no overlap).
// Text blocks sit further right (HTML layer, absolute positioning).

const VB_W = 80;
const ICON_CX = 50;
const ICON_R  = 22; // SVG-unit radius
const PATH_LEN = 560;

// Геометрия таймлайна реактивна к размеру экрана — пересчитывается при resize/повороте
// телефона, а не один раз при загрузке файла (как было раньше)
function useTimelineDims() {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const vbH = isMobile ? 660 : 620;

  const anchors = isMobile ? [
    { cx: 16, cy: 60  },
    { cx: 10, cy: 210 },
    { cx: 20, cy: 370 },
    { cx: 18, cy: 570 },
  ] : [
    { cx: 16, cy: 60  },
    { cx: 10, cy: 210 },
    { cx: 20, cy: 370 },
    { cx: 18, cy: 530 },
  ];

  const curve = [
    `M ${anchors[0].cx} ${anchors[0].cy}`,
    `C ${anchors[0].cx + 14} ${anchors[0].cy + 55}, ${anchors[1].cx + 14} ${anchors[1].cy - 55}, ${anchors[1].cx} ${anchors[1].cy}`,
    `C ${anchors[1].cx - 10} ${anchors[1].cy + 55}, ${anchors[2].cx + 10} ${anchors[2].cy - 55}, ${anchors[2].cx} ${anchors[2].cy}`,
    `C ${anchors[2].cx + 14} ${anchors[2].cy + 55}, ${anchors[3].cx + 10} ${anchors[3].cy - 55}, ${anchors[3].cx} ${anchors[3].cy}`,
  ].join(' ');

  return { isMobile, vbH, anchors, curve };
}

const BezierTimeline = ({ inView }: { inView: boolean }) => {
  const [drawn, setDrawn] = useState(0);
  const { isMobile, vbH, anchors, curve } = useTimelineDims();

  useEffect(() => {
    if (!inView) return;
    let start: number | null = null;
    // Раньше: 9000мс мобильный / 6000мс десктоп — компенсировали слишком ранний триггер.
    // Теперь триггер стартует позже и осмысленнее (см. About), так что скорость можно вернуть к нормальной.
    const duration = isMobile ? 7000 : 5800;
    const raf = (ts: number) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      setDrawn(p);
      if (p < 1) requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
  }, [inView, isMobile]);

  // Each step reveals when the draw progress passes its section
  const stepVisible = anchors.map((_, i) => drawn >= (i * 0.22 + 0.15));

  // Pixel dimensions for the HTML overlay layer (1:1 with SVG viewBox)
  const pxW = 80;
  const pxH = vbH;

  return (
    <div className="flex gap-4 md:gap-6">
      {/* ── Left column: SVG curve + icon circles ── */}
      <div className="relative flex-shrink-0" style={{ width: pxW, height: pxH }}>
        <svg
          viewBox={`0 0 ${VB_W} ${vbH}`}
          width={pxW}
          height={pxH}
          aria-hidden="true"
          style={{ overflow: 'visible', position: 'absolute', top: 0, left: 0 }}
        >
          {/* Faint full-path background (always visible, very light) */}
          <path d={curve} fill="none" stroke="#5C6B5E" strokeWidth="1.5" strokeDasharray={PATH_LEN} strokeDashoffset={PATH_LEN * (1 - drawn)} />
          {/* Animated draw path */}
          <path
            d={curve}
            fill="none"
            stroke="#5C6B5E"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeDasharray={PATH_LEN}
            strokeDashoffset={PATH_LEN * (1 - drawn)}
          />
          {/* Connector dots on the curve + icon circles */}
          {anchors.map((a, i) => (
            <g key={i} style={{ opacity: stepVisible[i] ? 1 : 0, transition: 'opacity 0.5s ease' }}>
              {/* Small dot on the curve */}
              <circle cx={a.cx} cy={a.cy} r={3.5} fill="#5C6B5E" />
              {/* Faint dashed connector from curve dot to icon circle */}
              <line
                x1={a.cx + 4} y1={a.cy}
                x2={ICON_CX - ICON_R + 2} y2={a.cy}
                stroke="rgba(92,107,94,0.18)"
                strokeWidth="1"
                strokeDasharray="2 3"
              />
              {/* Icon circle background */}
              <circle
                cx={ICON_CX} cy={a.cy} r={ICON_R}
                fill="#f4f6f8"
                stroke="rgba(92,107,94,0.25)"
                strokeWidth="1.2"
              />
            </g>
          ))}
        </svg>

        {/* Icon images centred on each circle (HTML overlay) */}
        {anchors.map((a, i) => {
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
                  // Короткая вспышка вокруг иконки ровно в момент появления шага
                  animation: stepVisible[i] ? 'icon-pulse-glow 0.9s ease-out 0.2s' : 'none',
                }}
              >
                <step.Icon
                  color="#5C6B5E"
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
              top: `${(anchors[i].cy - 24) / pxH * 100}%`,
              left: 0,
              right: 0,
              opacity: stepVisible[i] ? 1 : 0,
              transform: stepVisible[i] ? 'translateY(0)' : 'translateY(10px)',
              transition: 'opacity 0.5s ease, transform 0.5s ease',
            }}
          >
            <div className="text-sm font-bold tracking-wider mb-0.5" style={{ color: '#5C6B5E' }}>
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
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  
  const handleOrder = () => {
    if (cart.length === 0) return;
    if (demoCheckoutEnabled) { setCheckoutOpen(true); return; }
    const itemsList = cart.map(item => `• ${item.name} × ${item.quantity} = ${item.price}`).join('\n');
    const message = `Здравствуйте! 👋\nХочу заказать:\n\n${itemsList}\n\nИтого: ${cartTotal}₽\nПодскажите, пожалуйста, как можно получить?`;
    openTelegram(message);
  };

  if (checkoutOpen) return <Checkout items={cart} onPaid={clearCart} onClose={() => {
    setCheckoutOpen(false);
    if (cart.length === 0) onClose();
  }} />;
  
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
                    <p className="font-mono font-bold text-sm" style={{ color: '#5C6B5E' }}>{item.price}</p>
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
              <span className="font-serif text-2xl font-bold" style={{ color: '#5C6B5E' }}>{cartTotal}₽</span>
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
                style={{ backgroundColor: '#5C6B5E' }}
              >
                Оформить заказ
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
                </svg>
              </button>
            </div>
            <p className="text-[10px] text-gray-400 text-center mt-3 leading-tight">
              Нажимая на кнопку, вы даете своё согласие на обработку персональных данных
            </p>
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

  // Пружинистая анимация корзины при добавлении товара
  const [cartBounce, setCartBounce] = useState(false);
  const prevCartCountRef = useRef(cartCount);

  useEffect(() => {
    if (cartCount > prevCartCountRef.current) {
      setCartBounce(true);
      const t = setTimeout(() => setCartBounce(false), 500);
      prevCartCountRef.current = cartCount;
      return () => clearTimeout(t);
    }
    prevCartCountRef.current = cartCount;
  }, [cartCount]);

  // Подсветка активного раздела при скролле
    const sectionIds = ['about', 'services', 'portfolio', 'products', 'testimonials', 'blog', 'contact'];
  const [activeSection, setActiveSection] = useState('');

  useEffect(() => {
    const onScroll = () => {
      const offset = 150;
      let current = '';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= offset) {
          current = id;
        }
      }
      setActiveSection(current);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  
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
    { label: 'Блог', href: '#blog' },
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
                        <nav
              className="hidden lg:flex flex-1 items-center justify-center mt-1 min-w-0"
              style={{
                gap: 'clamp(0.875rem, 2vw, 2.5rem)',
                marginLeft: 'clamp(1rem, 2vw, 2.5rem)',
              }}
            >
  {items.map(item => {
    const isActive = activeSection === item.href.slice(1);
    return (
      <a key={item.label} href={item.href}
        className="relative font-medium tracking-wide whitespace-nowrap group transition-colors duration-300"
        style={{ fontSize: 'clamp(13.5px, 1.2vw, 16px)', color: isActive ? '#5C6B5E' : '#4b5563' }}
        onMouseEnter={e => (e.currentTarget.style.color = '#5C6B5E')}
        onMouseLeave={e => (e.currentTarget.style.color = isActive ? '#5C6B5E' : '#4b5563')}>
        {item.label}
        <span
          className="absolute left-0 -bottom-1 h-0.5 transition-all duration-300 group-hover:w-full"
          style={{ backgroundColor: '#5C6B5E', width: isActive ? '100%' : '0%' }}
        />
      </a>
    );
  })}
</nav>
            
            {/* Иконка корзины */}
                        <button
  onClick={() => setCartOpen(true)}
  className="relative p-2 ml-2 shrink-0 transition-all duration-300"
  aria-label="Корзина"
  onMouseEnter={e => {
    e.currentTarget.style.transform = 'scale(1.1) translateY(-3px)';
  }}
  onMouseLeave={e => {
    e.currentTarget.style.transform = 'scale(1) translateY(0)';
  }}
>
  <svg
    className="w-7 h-7 transition-all duration-300"
    style={{ color: '#5C6B5E', animation: cartBounce ? 'cart-bounce 0.5s ease' : 'none' }}
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
  </svg>

  {cartCount > 0 && (
    <span
      className="absolute -top-1 -right-1 w-5 h-5 rounded-full text-white text-xs font-bold flex items-center justify-center transition-transform duration-300 hover:scale-125"
      style={{ backgroundColor: '#5C6B5E', animation: cartBounce ? 'cart-bounce 0.5s ease' : 'none' }}
    >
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
              <nav className="flex flex-col gap-4 py-4 px-6">
  {items.map(item => {
    const isActive = activeSection === item.href.slice(1);
    return (
      <a key={item.label} href={item.href}
      className="relative text-sm xl:text-base font-medium tracking-wide whitespace-nowrap group transition-colors duration-300"
      style={{ color: isActive ? '#5C6B5E' : '#4b5563' }}
      onMouseEnter={e => (e.currentTarget.style.color = '#5C6B5E')}
      onMouseLeave={e => (e.currentTarget.style.color = isActive ? '#5C6B5E' : '#4b5563')}>
      {item.label}
      <span
        className="absolute left-0 -bottom-1 h-0.5 transition-all duration-300 group-hover:w-2/5"
        style={{ backgroundColor: '#5C6B5E', width: isActive ? '40%' : '0%' }}
      />
    </a>
    );
  })}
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

const Hero = ({ ready }: { ready: boolean }) => {
  const [scrollY, setScrollY] = useState(0);
  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' && window.innerWidth < 768
  );

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    const fn = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', fn, { passive: true });
    
    return () => {
      window.removeEventListener('scroll', fn);
      window.removeEventListener('resize', checkMobile);
    };
  }, []);

  const backgroundImage = isMobile 
    ? '/images/photohero2.jpg'
    : '/images/12-05.jpg';

  const heroColor = '#5C6B5E';
  const heroColorHover = '#4A5A4D';

  return (
    <section className="relative min-h-screen flex overflow-hidden">
      <div
  className="absolute inset-0 z-0 will-change-transform overflow-hidden"
  style={{
    transform: `translateY(${scrollY * 0.3}px)`
  }}
>
  <img
    src={backgroundImage}
    alt=""
    fetchPriority="high"
    loading="eager"
    decoding="async"
    className="absolute inset-0 w-full h-full object-cover"
  />

  <div className="absolute inset-0 bg-gradient-to-r from-gray-50/98 via-gray-50/92 to-gray-50/50" />
  {/* Локальное затемнение именно под заголовком — усиливает контраст зелёных слов */}
  <div
    className="hidden md:block absolute"
    style={{
      left: '8%',
      top: '14%',
      width: '55%',
      height: '62%',
      background: 'radial-gradient(ellipse at center, rgba(249,250,251,0.55) 0%, rgba(249,250,251,0.25) 45%, transparent 75%)',
      pointerEvents: 'none',
    }}
  />
</div>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto text-center md:mx-0 md:ml-[13%] lg:ml-[17%] md:text-left pt-[5vh] md:pt-[17vh]">
          <h1 className="font-serif text-[42px] sm:text-[52px] md:text-[68px] lg:text-[84px] font-semibold text-gray-900 leading-[1.15]"
  style={{ textShadow: '0 2px 8px rgba(0,0,0,0.15)' }}>
  Слышу, что{' '}
  <span
    className="whitespace-nowrap"
    style={{
      color: heroColor,
      textShadow: `
  -1px -1px 0 rgba(255,255,255,0.25),
  1px -1px 0 rgba(255,255,255,0.25),
  -1px 1px 0 rgba(255,255,255,0.25),
  1px 1px 0 rgba(255,255,255,0.25),
  0 3px 10px rgba(0,0,0,0.25)
`,
    }}
  >
    <SplitText text="вы хотите" delay={300} active={ready} />
  </span>
  <br />
  Делаю, как{' '}
  <span
    className="whitespace-nowrap"
    style={{
      color: heroColor,
      textShadow: `
  -1px -1px 0 rgba(255,255,255,0.25),
  1px -1px 0 rgba(255,255,255,0.25),
  -1px 1px 0 rgba(255,255,255,0.25),
  1px 1px 0 rgba(255,255,255,0.25),
  0 3px 10px rgba(0,0,0,0.25)
`,
    }}
  >
    <SplitText text="вы мечтаете" delay={1000} active={ready} />
  </span>
</h1>

          <div className="mt-9 md:mt-10 flex justify-center md:justify-start">
            <div className="relative inline-block">
              <span
                className="absolute inset-0 rounded-full pointer-events-none"
                style={{ backgroundColor: heroColor, animation: 'pulse-ring 2.7s cubic-bezier(0.4,0,0.6,1) infinite' }}
                aria-hidden="true"
              />
              <button
                onClick={() => openTelegram(MSG_GENERAL)}
                className="group inline-flex items-center text-white font-bold px-7 py-4 rounded-full transition-all duration-200 active:scale-95 hover:shadow-xl text-base cursor-pointer"
                style={{ 
                  backgroundColor: heroColor,
                  boxShadow: '0 4px 20px rgba(0,0,0,0.4), 0 0 0 2px rgba(255,255,255,0.2)'
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = heroColorHover)}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = heroColor)}>
                Записаться в Telegram
                <svg className="w-9 ml-3 transition-transform duration-300 group-hover:translate-x-1.5" viewBox="0 0 46 16" fill="none">
                  <path d="M0 8H42M35 1.5L43.5 8L35 14.5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      <a href="#about" className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce transition-colors"
        style={{ color: '#9ca3af' }}
        onMouseEnter={e => (e.currentTarget.style.color = heroColor)}
        onMouseLeave={e => (e.currentTarget.style.color = '#9ca3af')}>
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
  
  // ИСПРАВЛЕНО: просто используем inView, без isVisible
  const showContent = inView;

  // Отдельный, более поздний триггер именно для таймлайна: стартует, когда сам блок
  // таймлайна реально доскроллен в зону видимости (а не сразу с началом секции "Обо мне")
  const { ref: timelineRef, inView: timelineInView } = useInView(0.35);
  const timelineDims = useTimelineDims();
  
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
                backgroundColor: '#5C6B5E',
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
              style={{ backgroundColor: '#5C6B5E' }}
            >
              <p className="font-serif text-3xl font-bold leading-none">15+</p>
              <p className="text-sm mt-1" style={{ color: 'rgba(255,255,255,0.8)' }}>лет опыта</p>
            </div>
          </TiltCard>

          {/* Правая колонка с текстом */}
          <div className="lg:pt-4" style={{ opacity: showContent ? 1 : 0, transform: showContent ? 'translateY(0)' : 'translateY(24px)', transition: 'opacity 0.7s ease 0.2s, transform 0.7s ease 0.2s' }}>
            <SectionHeading text="Обо мне" className="text-4xl md:text-5xl mb-8" />
            <div className="space-y-4 text-gray-500 leading-relaxed text-base md:text-lg mb-10">
  <p>Меня зовут Алина. Я работаю с волосами с 2008 года. За годы работы стилистом-технологом и колористом я получила большой опыт и сформировала собственный подход к созданию образов.</p>
  <p>Для меня важно не только создать красивый результат, но и сохранить качество волос. Поэтому я внимательно подхожу к выбору профессиональных средств и постоянно развиваю свои знания в области ухода, окрашивания стрижек и трихологии.</p>
  <p>Опираясь на этот опыт, я создала собственные средства для ухода за волосами и открыла свою студию — пространство, где профессиональный подход, красота и уют объединены в одном месте.</p>
</div>

            {/* Timeline — свой триггер (см. выше), не зависит от showContent */}
<div ref={timelineRef} className="relative" style={{ height: timelineDims.vbH + 80 }}>
  <BezierTimeline inView={timelineInView} />
</div>

<div className="mt-8 md:mt-6 text-right pr-2" style={{ opacity: showContent ? 1 : 0, transform: showContent ? 'translateY(0)' : 'translateY(12px)', transition: 'opacity 0.7s ease 5.5s, transform 0.7s ease 5.5s' }}>
  <span style={{ color: '#5C6B5E', fontFamily: "'Playfair Display',Georgia,serif", fontStyle: 'italic', fontSize: '1rem', opacity: 0.75 }}>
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
  const { ref, inView } = useInView(0.15);
  const [selectedService, setSelectedService] = useState<typeof services[0] | null>(null);

  return (
    <section id="services" className="py-24 md:py-36 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <SectionHeading text="Мои услуги" className="text-4xl md:text-5xl" />
        </div>
        <div ref={ref} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 max-w-6xl mx-auto">
          {services.map((s, i) => (
            <div
              key={i}
              style={{
                opacity: inView ? 1 : 0,
                transform: inView ? 'translateY(0)' : 'translateY(40px)',
                transition: `opacity 1.2s ease ${i * 0.6}s, transform 0.7s ease ${i * 0.6}s`
              }}
            >
              <ServiceCard service={s} index={i} inView={inView} onOpen={() => setSelectedService(s)} />
            </div>
          ))}
        </div>
      </div>
      {selectedService && <ServiceModal service={selectedService} onClose={() => setSelectedService(null)} />}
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
        boxShadow: hovered ? '0 12px 40px rgba(92,107,94,0.13)' : '',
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
              background: `conic-gradient(from var(--beam-angle), transparent 0%, transparent 85%, #5C6B5E 90%, #8A9B8C 95%, transparent 100%)`,
              WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
              WebkitMaskComposite: 'xor',
              maskComposite: 'exclude',
              padding: '1.5px',
              animation: 'beam-rotate 4s linear infinite',
            }}
          />
        </div>
      )}
      <div
        className="w-10 h-10 rounded-full flex items-center justify-center mb-5 relative z-10 transition-all duration-300"
        style={{ backgroundColor: hovered ? '#5C6B5E' : 'rgba(92,107,94,0.08)' }}
      >
        <Check
          className="w-5 h-5 transition-all duration-300"
          style={{ color: hovered ? '#fff' : '#5C6B5E', transform: hovered ? 'scale(1.1)' : 'scale(1)' }}
        />
      </div>
      <p className="text-gray-600 leading-relaxed relative z-10">{text}</p>
    </div>
  );
};
// ─────────────────────────────────────────────
// WHY ME
// ─────────────────────────────────────────────

const WhyMe = () => {
  const { ref, inView } = useInView(0.15);
  const reasons = ['Профессиональный подход к делу', 'Уютная атмосфера в студии', 'Собственная линия косметики и аксессуаров', 'Честные рекомендации без навязанных услуг'];

  // Отдельный триггер именно для плашек — стартует, когда они сами доскроллены в вид,
  // а не сразу с началом секции (где сверху ещё счётчики)
  const { ref: reasonsRef, inView: reasonsInView } = useInView(0.2);
  
  return (
    <section ref={ref} className="py-24 md:py-36 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <SectionHeading text="Почему выбирают меня?" className="text-3xl sm:text-4xl md:text-5xl" />
        </div>
        
        {/* СЧЁТЧИКИ — всегда в DOM, анимация по inView */}
        <div className="mb-16 grid grid-cols-2 md:grid-cols-4 gap-8 max-w-3xl mx-auto">
          <AnimatedCounter target={15} label="лет опыта" inView={inView} duration={5000} />
          <AnimatedCounter target={0} label="вреда для волос" inView={inView} special="zero" />
          <AnimatedCounter target={0} label="заботы" inView={inView} special="infinity" />
          <AnimatedCounter target={1000} label="счастливых клиентов" inView={inView} duration={5000} />
        </div>
        
        {/* Прямоугольники — появляются последовательно, свой триггер (см. выше) */}
        <div ref={reasonsRef} className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {reasons.map((text, i) => (
            <div
              key={i}
              style={{
                opacity: reasonsInView ? 1 : 0,
                transform: reasonsInView ? 'translateY(0)' : 'translateY(20px)',
                transition: `opacity 1.2s ease ${i * 1.5}s, transform 1.2s ease ${i * 1.5}s`
              }}
            >
              <ReasonCard text={text} index={i} inView={reasonsInView} />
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
  const filters = ['Все', 'Стрижки', 'Окрашивание', 'Уход за волосами'];

  // Единый источник правды по всем группам портфолио — задержка анимации
  // считается не абсолютно (для показа всех сразу), а по порядку среди
  // ВИДИМЫХ СЕЙЧАС групп, иначе при фильтре на одну категорию она всё равно
  // ждёт свою "старую" задержку, как будто ничего не происходит
  const allPortfolioGroups = [
    {
      key: 'female',
      images: portfolioRows.female,
      title: 'Женские стрижки',
      sectionId: 'female-haircuts',
      filters: ['Все', 'Стрижки'],
      demoIndex: 1,
    },
    {
      key: 'male',
      images: portfolioRows.male,
      title: 'Мужские стрижки',
      sectionId: 'male-haircuts',
      filters: ['Все', 'Стрижки'],
      demoIndex: 2,
    },
    {
      key: 'color',
      images: portfolioRows.color,
      title: 'Окрашивание',
      sectionId: 'coloring',
      filters: ['Все', 'Окрашивание'],
      demoIndex: 1,
    },
    {
      key: 'blond',
      images: portfolioRows.blond,
      title: 'Окрашивание в блонд',
      sectionId: 'blond',
      filters: ['Все', 'Окрашивание'],
      // Подсвечиваем ПРЕДПОСЛЕДНЮЮ карточку
      demoIndex: Math.max(0, portfolioRows.blond.length - 2),
    },
    {
      key: 'care',
      images: portfolioRows.care,
      title: 'Уход за волосами',
      sectionId: 'hair-care',
      filters: ['Все', 'Уход за волосами'],
      // Подсвечиваем ПОСЛЕДНЮЮ карточку
      demoIndex: Math.max(0, portfolioRows.care.length - 1),
    },
  ];

  const visiblePortfolioGroups = allPortfolioGroups.filter(g => g.filters.includes(filter));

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
              style={filter === f ? { backgroundColor: '#5C6B5E', color: '#fff', boxShadow: '0 4px 14px rgba(92,107,94,0.3)' } : { backgroundColor: '#fff', color: '#6b7280', border: '1px solid #e5e7eb' }}
             onMouseEnter={e => { if (filter !== f) { (e.currentTarget as HTMLButtonElement).style.borderColor = '#5C6B5E'; (e.currentTarget as HTMLButtonElement).style.color = '#5C6B5E'; } }}
onMouseLeave={e => { if (filter !== f) { (e.currentTarget as HTMLButtonElement).style.borderColor = '#e5e7eb'; (e.currentTarget as HTMLButtonElement).style.color = '#6b7280'; } }}>
              {f}
            </button>
          ))}
        </div>
                <div ref={ref} className="space-y-12">
          {visiblePortfolioGroups.map((group, idx) => (
            <ImageRow
              key={group.key}
              images={group.images}
              title={group.title}
              inView={inView}
              groupDelay={idx * 2.8}
              sectionId={group.sectionId}
              demoIndex={group.demoIndex}
            />
          ))}
        </div>
        <p className="text-center mt-10 text-gray-400 text-sm">
          Больше работ в Instagram{' '}
          <a href="https://instagram.com/alina_chianti" target="_blank" rel="noopener noreferrer"
            className="font-medium transition-colors duration-200" style={{ color: '#5C6B5E' }}
onMouseEnter={e => (e.currentTarget.style.color = '#4A5A4D')} onMouseLeave={e => (e.currentTarget.style.color = '#5C6B5E')}>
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
  product: typeof fallbackProducts[0];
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

  const [selectedVolumeIndex, setSelectedVolumeIndex] = useState(0);
const [selectedColorIndex, setSelectedColorIndex] = useState(0);
  
  // Блокируем скролл фона при открытии модалки
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);
  
  useEffect(() => {
    const timers = [
      setTimeout(() => setBlockVisible(p => ({ ...p, usage: true })), 200),
      setTimeout(() => setBlockVisible(p => ({ ...p, composition: true })), 400),
      setTimeout(() => setBlockVisible(p => ({ ...p, benefits: true })), 600)
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  const marketingText = product.marketing || productOverrides[product.id]?.marketing || productCategoryInfo[product.category]?.marketing || productCategoryInfo['Аксессуары'].marketing;
  const usageText = product.usage || productOverrides[product.id]?.usage || productCategoryInfo[product.category]?.usage || productCategoryInfo['Аксессуары'].usage;
  const compositionText = product.composition || productOverrides[product.id]?.composition || productCategoryInfo[product.category]?.composition || productCategoryInfo['Аксессуары'].composition;

  const volumes = product.volumes;
const colors = product.colors;

const selectedVolume = volumes ? volumes[selectedVolumeIndex] : null;
const selectedColor = colors ? colors[selectedColorIndex] : null;

const displayImage = selectedColor ? selectedColor.image : product.image;
const effectiveCompositionText = (selectedColor as any)?.composition || compositionText;

const priceHasFromPrefix = !volumes && typeof product.price === 'string' && product.price.startsWith('от ');

const effectivePrice = selectedVolume ? `${selectedVolume.price}₽` : (priceHasFromPrefix ? product.price.replace('от ', '') : product.price);

const cartItemId = selectedVolume || selectedColor ? product.id * 100 + (selectedVolume ? selectedVolumeIndex + 1 : 0) * 10 + (selectedColor ? selectedColorIndex + 1 : 0) : product.id;

const cartItemName = [product.name, selectedVolume?.label, selectedColor?.label].filter(Boolean).join(', ');
  
  const cartItem = cart.find(item => item.id === cartItemId);
  const isInCart = !!cartItem;
  const quantity = cartItem?.quantity || 0;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div 
        className="relative bg-white rounded-3xl overflow-hidden shadow-2xl animate-modal-slide-up w-full max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
        style={{ 
          maxWidth: '1400px',
        }}
      >
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm hover:bg-gray-100 flex items-center justify-center transition-all duration-300 hover:scale-110 hover:rotate-90 shadow-md"
        >
          <X className="w-5 h-5 text-gray-600" />
        </button>

        {/* ДЕСКТОП: горизонтальный layout */}
        <div className="hidden md:flex w-full min-h-[600px]">
          {/* Левая часть — фото (50%) — sticky, остаётся на месте при скролле */}
          <div className="w-1/2 relative shrink-0 bg-gradient-to-br from-gray-100 to-gray-200 sticky top-0 self-start h-[90vh]">
            <img
  src={displayImage || product.image || '/images/placeholder.jpg'}
  alt={product.name}
  className="w-full h-full object-cover"
/>
          </div>
          {/* Правая часть — контент (50%) */}
          <div className="w-1/2 p-6 lg:p-8">
                        <ProductModalContent 
                            product={product}
              marketingText={marketingText}
              usageText={usageText}
              compositionText={effectiveCompositionText}
              isInCart={isInCart}
              quantity={quantity}
              blockVisible={blockVisible}
              addToCart={addToCart}
              updateQuantity={updateQuantity}
              onClose={onClose}
              volumes={volumes}
              selectedVolumeIndex={selectedVolumeIndex}
              setSelectedVolumeIndex={setSelectedVolumeIndex}
              colors={colors}
selectedColorIndex={selectedColorIndex}
setSelectedColorIndex={setSelectedColorIndex}
priceHasFromPrefix={priceHasFromPrefix}
effectivePrice={effectivePrice}
cartItemId={cartItemId}
cartItemName={cartItemName}
            />
          </div>
        </div>

        {/* МОБИЛКА: вертикальный layout */}
        <div className="md:hidden">
          <div className="aspect-square overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200">
            <img
  src={displayImage || product.image || '/images/placeholder.jpg'}
  alt={product.name}
  className="w-full h-full object-cover"
/>
          </div>
                    <div className="p-5 pb-6">
            <ProductModalContent
                product={product}
              marketingText={marketingText}
              usageText={usageText}
              compositionText={effectiveCompositionText}
  isInCart={isInCart}
  quantity={quantity}
  blockVisible={blockVisible}
  addToCart={addToCart}
  updateQuantity={updateQuantity}
  onClose={onClose}
  volumes={volumes}
  selectedVolumeIndex={selectedVolumeIndex}
  setSelectedVolumeIndex={setSelectedVolumeIndex}
  effectivePrice={effectivePrice}
  priceHasFromPrefix={priceHasFromPrefix}
  cartItemId={cartItemId}
  cartItemName={cartItemName}
  colors={colors}
  selectedColorIndex={selectedColorIndex}
  setSelectedColorIndex={setSelectedColorIndex}
/>
          </div>
        </div>
      </div>
    </div>
  );
};

// Компонент контента (убрали лишние параметры)
const ProductModalContent = ({ 
  product, marketingText, usageText, compositionText,
  isInCart, quantity, blockVisible, addToCart, updateQuantity, onClose,
  volumes, selectedVolumeIndex, setSelectedVolumeIndex, effectivePrice,
  priceHasFromPrefix, cartItemId, cartItemName,
  colors, selectedColorIndex, setSelectedColorIndex
}: {
  product: typeof fallbackProducts[0];
  marketingText: string;
  usageText: string;
  compositionText: string;
  isInCart: boolean;
  quantity: number;
  blockVisible: { usage: boolean; composition: boolean; benefits: boolean };
  addToCart: (p: { id: number; name: string; price: string; image?: string }) => void;
  updateQuantity: (id: number, qty: number) => void;
  onClose: () => void;
  colors?: { label: string; image: string }[];
selectedColorIndex: number;
setSelectedColorIndex: (i: number) => void;
  effectivePrice: string;
  cartItemId: number;
  cartItemName: string;
}) => {

  return (
  <>
    <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700 mb-4">
      {product.category}
    </span>
    
    <h3 className="font-serif text-2xl lg:text-3xl font-bold text-gray-800 mb-3">
      {product.name}
    </h3>
    
    <p className="text-gray-700 text-base lg:text-lg leading-relaxed mb-6 italic">
      {marketingText}
    </p>

    <div 
      className="group bg-blue-50/50 rounded-2xl p-5 mb-5 border border-blue-100 transition-all duration-700 hover:shadow-lg hover:-translate-y-1"
      style={{ 
        opacity: blockVisible.usage ? 1 : 0,
        transform: blockVisible.usage ? 'translateY(0)' : 'translateY(20px)',
        transition: 'opacity 0.6s ease, transform 0.6s ease, box-shadow 0.3s ease'
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLDivElement).style.boxShadow = '0 10px 30px rgba(92,107,94,0.12)';
        (e.currentTarget as HTMLDivElement).style.borderColor = '#5C6B5E';
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLDivElement).style.boxShadow = '';
        (e.currentTarget as HTMLDivElement).style.borderColor = '';
      }}
    >
      <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
        <svg className="w-5 h-5 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12" style={{ color: '#5C6B5E' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
        Способ применения
      </h4>
      <p className="text-gray-600 text-sm leading-relaxed">{usageText}</p>
    </div>

    <div 
      className="group bg-gray-50 rounded-2xl p-5 mb-5 transition-all duration-700 hover:shadow-lg hover:-translate-y-1"
      style={{ 
        opacity: blockVisible.composition ? 1 : 0,
        transform: blockVisible.composition ? 'translateY(0)' : 'translateY(20px)',
        transitionDelay: '100ms',
        transition: 'opacity 0.6s ease, transform 0.6s ease, box-shadow 0.3s ease'
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLDivElement).style.boxShadow = '0 10px 30px rgba(92,107,94,0.12)';
        (e.currentTarget as HTMLDivElement).style.backgroundColor = '#f9fafb';
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLDivElement).style.boxShadow = '';
        (e.currentTarget as HTMLDivElement).style.backgroundColor = '';
      }}
    >
      <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
        <svg className="w-5 h-5 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12" style={{ color: '#5C6B5E' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
        </svg>
        Состав
      </h4>
      <p className="text-gray-600 text-sm leading-relaxed">{compositionText}</p>
    </div>

        <div 
      className="mb-6 transition-all duration-700"
      style={{ 
        opacity: blockVisible.benefits ? 1 : 0,
        transform: blockVisible.benefits ? 'translateY(0)' : 'translateY(20px)',
        transitionDelay: '200ms',
        transition: 'opacity 0.6s ease, transform 0.6s ease'
      }}
    >
      {Array.isArray(product.benefits) && product.benefits.length > 0 && (
  <>
    <h4 className="font-semibold text-gray-800 mb-3">Преимущества:</h4>
    <ul className="space-y-2">
      {product.benefits.map((benefit, index) => (
        <li key={`${benefit}-${index}`} className="flex items-start gap-2 text-gray-600 group cursor-default">
          <Check className="w-5 h-5 text-[#5C6B5E] shrink-0 mt-0.5 transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-110" />
          <span className="text-sm transition-colors duration-300 group-hover:text-gray-800">
            {benefit}
          </span>
        </li>
      ))}
    </ul>
  </>
)}
    </div>

                                    {volumes && volumes.length > 0 && (
      <div className="mb-6">
        <h4 className="font-semibold text-gray-800 mb-3 text-sm">Объём:</h4>
        <div className="flex flex-wrap gap-2">
          {volumes.map((v, i) => (
            <button
              key={v.label}
              onClick={() => setSelectedVolumeIndex(i)}
              className="px-4 py-2 rounded-full text-sm font-medium border-2 transition-all duration-200"
              style={selectedVolumeIndex === i
                ? { backgroundColor: '#5C6B5E', borderColor: '#5C6B5E', color: '#fff' }
                : { backgroundColor: '#fff', borderColor: '#d4dde6', color: '#4b5563' }}
            >
              {v.label}
            </button>
          ))}
        </div>
      </div>
    )}
    {colors && colors.length > 1 && (
  <div className="mb-6">
    <h4 className="font-semibold text-gray-800 mb-3 text-sm">Цвет:</h4>
    <div className="flex flex-col gap-2">
      {colors.map((c, i) => (
        <button
          key={c.label}
          onClick={() => setSelectedColorIndex(i)}
          className="w-full flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium border-2 transition-all duration-200"
          style={selectedColorIndex === i
            ? { backgroundColor: '#5C6B5E', borderColor: '#5C6B5E', color: '#fff' }
            : { backgroundColor: '#fff', borderColor: '#d4dde6', color: '#4b5563' }}
        >
          <span
            className="w-4 h-4 rounded-full border flex-shrink-0"
            style={{
              backgroundColor: getColorHex(c.label),
              borderColor: selectedColorIndex === i ? 'rgba(255,255,255,0.6)' : '#d4dde6',
            }}
          />
          {c.label}
        </button>
      ))}
    </div>
  </div>
)}

    <div className="mt-6">
      <div className="flex flex-col gap-4">
        <div>
  <p className="text-gray-500 text-sm mb-1">Цена:</p>
  <p className="flex items-baseline gap-1.5">
    {priceHasFromPrefix && (
      <span className="font-sans text-base text-gray-400 font-normal">от</span>
    )}
    <span className="font-mono text-3xl lg:text-4xl font-bold" style={{ color: '#5C6B5E' }}>
      {effectivePrice}
    </span>
  </p>
</div>
        
        {isInCart ? (
          <div className="flex items-center justify-center gap-4">
            <button
              onClick={() => {
                if (quantity > 1) {
                  updateQuantity(cartItemId, quantity - 1);
                } else {
                  updateQuantity(cartItemId, 0);
                }
              }}
              className="w-12 h-12 rounded-full border-2 border-[#5C6B5E] text-[#5C6B5E] flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-lg active:scale-95"
            >
              −
            </button>
            <span className="text-center font-bold text-xl min-w-[3rem]" style={{ color: '#5C6B5E' }}>
              {quantity}
            </span>
            <button
              onClick={() => updateQuantity(cartItemId, quantity + 1)}
              className="w-12 h-12 rounded-full bg-[#5C6B5E] text-white flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-lg active:scale-95"
            >
              +
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <button
              onClick={() => {
                addToCart({ 
                  id: cartItemId, 
                  name: cartItemName, 
                  price: effectivePrice, 
                  image: product.image 
                });
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-full bg-[#5C6B5E] text-white font-medium transition-all duration-300 hover:bg-[#4A5A4D] hover:shadow-lg hover:scale-105 active:scale-95 group"
            >
              <span className="w-5 h-5 flex items-center justify-center">
                <svg className="w-5 h-5 transition-transform duration-300 group-hover:rotate-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </span>
              <span>Добавить в корзину</span>
            </button>
            <button
              onClick={() => {
                openTelegram(`Здравствуйте! 👋 
Хочу заказать товар:
${cartItemName} — ${effectivePrice}
Подскажите, есть ли в наличии и как можно получить?`);
                onClose();
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-full bg-[#5C6B5E] text-white font-medium transition-all duration-300 hover:bg-[#4A5A4D] hover:shadow-xl hover:scale-105 active:scale-95 group"
            >
              <span className="w-5 h-5 flex items-center justify-center">
                <svg className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1 group-hover:-rotate-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
                </svg>
              </span>
              <span>Заказать через Telegram</span>
            </button>
          </div>
        )}
      </div>
      <p className="text-[10px] text-gray-400 text-center mt-4">
        Нажимая на кнопку, вы даете своё согласие на обработку персональных данных
      </p>
    </div>
  </>
  );
};
const Products = () => {
  const [products, setProducts] = useState<typeof fallbackProducts>([]);
  const [productsLoaded, setProductsLoaded] = useState(false);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productsError, setProductsError] = useState<string | null>(null);
  useEffect(() => {
  const loadProducts = async () => {
    if (demoCheckoutEnabled) {
      setProducts(fallbackProducts);
      setProductsLoaded(true);
      setLoadingProducts(false);
      return;
    }
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('visible', true)
        .order('sort_order', { ascending: true, nullsFirst: false })
        .order('id', { ascending: true });

      if (error) throw error;

      if (data) {
        const mapped = data.map(p => ({
          id: p.id,
          name: p.name,
          price: `${p.price}₽`,
          category: p.category,
          description: p.description,
          image: p.image_url,
          groupType: p.group_type,
          marketing: p.marketing,
          usage: p.usage_text,
          composition: p.composition,
          benefits: Array.isArray(p.benefits) ? p.benefits : [],
          volumes: Array.isArray(p.volumes) && p.volumes.length > 0 ? p.volumes : undefined,
          colors: Array.isArray(p.colors) && p.colors.length > 0 ? p.colors : undefined,
        }));

        // Товары из кода (fallbackProducts), которых нет в базе, добавляем к товарам из базы —
        // страховка на случай, если что-то ещё не перенесено
        const dbIds = new Set(mapped.map(p => p.id));
        const codeOnly = fallbackProducts.filter(p => !dbIds.has(p.id));

                setProducts([...mapped, ...codeOnly]);
        setProductsLoaded(true);

        // Если в ссылке указан конкретный товар — открываем его сразу после загрузки каталога
        const productIdFromUrl = new URLSearchParams(window.location.search).get('product');
        if (productIdFromUrl) {
          const found = [...mapped, ...codeOnly].find(p => String(p.id) === productIdFromUrl);
          if (found) setSelectedProduct(found);
        }
      }
    } catch (err: any) {
      // Не удалось загрузить из базы (например, блокировка сети у посетителя) —
      // показываем хотя бы резервный список вместо тихой пустоты
      setProducts(fallbackProducts);
      setProductsLoaded(true);
      setProductsError('Не удалось загрузить актуальный каталог. Показан резервный список — обновите страницу или попробуйте позже.');
    } finally {
      setLoadingProducts(false);
    }
  };
  loadProducts();
}, []);
    const [selectedProduct, setSelectedProduct] = useState<typeof fallbackProducts[0] | null>(null);

  const openProduct = (product: typeof fallbackProducts[0]) => {
    setSelectedProduct(product);
    const params = new URLSearchParams(window.location.search);
    params.set('product', String(product.id));
    window.history.pushState(null, '', `?${params.toString()}`);
  };

    const closeProduct = () => {
    setSelectedProduct(null);
    const params = new URLSearchParams(window.location.search);
    params.delete('product');
    const query = params.toString();
    window.history.pushState(null, '', query ? `?${query}` : window.location.pathname);
  };

  // Открытие товара по ссылке из поста блога (без перезагрузки страницы)
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail as { id: string; handled: boolean };
      const found = products.find(p => String(p.id) === String(detail.id));
      if (found) {
        detail.handled = true;
        openProduct(found);
      }
    };
    window.addEventListener('open-product', handler);
    return () => window.removeEventListener('open-product', handler);
  }, [products]);

  const { cart, addToCart, updateQuantity } = useCart();
  const { ref, inView } = useInView(0.1);
  // Состояние для аккордеонов
  const [openGroups, setOpenGroups] = useState({
  mine: false,
  bracelets: false,
  others: false
});
      const [activeCategoryMine, setActiveCategoryMine] = useState<string | null>(null);
const [activeCategoryOthers, setActiveCategoryOthers] = useState<string | null>(null);
  // Свои товары (аксессуары ручной работы) — теперь по полю groupType из базы
  const myProducts = products.filter(p => p.groupType === 'mine');
  // Другие бренды (профессиональная косметика)
  const otherProducts = products.filter(p => p.groupType === 'others');

const braceletProducts = products.filter(p => p.groupType === 'bracelets');
  // Подкатегории для "Моя косметика"
  const baseMyCategories = ['Все', 'Маски и бальзамы', 'Спреи и стайлинг', 'Масла и уход', 'Аксессуары', 'Дополнительно'];
const extraMyCategories = Array.from(new Set(myProducts.map(p => p.category)))
  .filter(c => c && !baseMyCategories.includes(c));
const myCategories = [...baseMyCategories, ...extraMyCategories];
  // Подкатегории для "Другие бренды"
  const otherCategories = ['Все', 'Шампуни', 'Маски и бальзамы', 'Спреи и стайлинг', 'Масла и уход',];
  // Фильтрация
  const getFilteredProducts = (group: 'mine' | 'others', category: string) => {
    const base = group === 'mine' ? myProducts : otherProducts;
    if (category === 'Все') return base;
    return base.filter(p => p.category === category);
  };
            const handleGroupToggle = (group: 'mine' | 'bracelets' | 'others') => {
  setOpenGroups(prev => ({
    ...prev,
    [group]: !prev[group]
  }));

  if (!openGroups[group]) {
    if (group === 'mine') setActiveCategoryMine('Все');
    else if (group === 'others') setActiveCategoryOthers('Все');
  }
};
  return (
    <section id="products" className="py-24 md:py-36 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8 md:mb-10 px-2">
          <SectionHeading
            text="Продукция"
            className="text-4xl md:text-5xl lg:text-6xl"
            noWrap={true}
          />
        </div>
        {/* Бегущая строка */}
        <div className="relative mb-12 overflow-hidden">
          <div className="flex whitespace-nowrap">
            <div className="animate-marquee flex items-center gap-8 py-3 px-4">
              <span className="text-gray-600 text-sm md:text-base font-medium">
                Средства и аксессуары для красоты ваших волос
              </span>
              <span className="text-gray-300">•</span>
              <span className="text-gray-600 text-sm md:text-base font-medium">
                Только проверенные товары
              </span>
              <span className="text-gray-300">•</span>
              <span className="text-gray-600 text-sm md:text-base font-medium">
                Индивидуальный подбор под ваш запрос
              </span>
              <span className="text-gray-300">•</span>
              <span className="text-gray-600 text-sm md:text-base font-medium">
                Средства и аксессуары для красоты ваших волос
              </span>
              <span className="text-gray-300">•</span>
              <span className="text-gray-600 text-sm md:text-base font-medium">
                Только проверенные товары
              </span>
              <span className="text-gray-300">•</span>
              <span className="text-gray-600 text-sm md:text-base font-medium">
                Индивидуальный подбор под ваш запрос
              </span>
              <span className="text-gray-300">•</span>
            </div>
          </div>
          <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-gray-50 to-transparent pointer-events-none" />
<div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-gray-50 to-transparent pointer-events-none" />
        </div>
        {/* Две большие плашки-аккордеоны */}
<div className="max-w-6xl mx-auto space-y-4 mb-12">
          {/* Косметика и аксессуары Alina Chianti */}
          <div className="bg-white rounded-2xl border-2 overflow-hidden transition-all duration-300"
            style={{ borderColor: openGroups.mine ? '#5C6B5E' : '#d4dde6' }}>
            <button
              onClick={() => handleGroupToggle('mine')}
              className="w-full px-6 py-5 flex items-center justify-between hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: 'rgba(92,107,94,0.1)' }}>
  <FlaskConical className="w-5 h-5" style={{ color: '#5C6B5E' }} strokeWidth={1.7} />
</div>
<span className="font-serif text-lg md:text-xl font-semibold text-gray-800 text-left leading-snug">Косметика и аксессуары Alina Chianti</span>
              </div>
              <svg 
                className="w-6 h-6 text-gray-400 transition-transform duration-300"
                style={{ transform: openGroups.mine ? 'rotate(180deg)' : 'rotate(0deg)' }}
                fill="none" stroke="currentColor" viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {openGroups.mine && (
            <div className="p-6 pt-0">
              <div className="grid grid-cols-2 gap-3 mb-5 md:flex md:flex-wrap md:gap-2">
  {myCategories.map(cat => {
    const isWide = cat === 'Все';
return (
  <button
    key={cat}
    onClick={() => setActiveCategoryMine(cat)}
    className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
      isWide
        ? 'col-span-2 md:col-span-1'
        : 'col-span-1'
    }`}
        style={
          activeCategoryMine === cat
            ? {
                backgroundColor: '#5C6B5E',
                color: '#fff',
                boxShadow: '0 4px 14px rgba(92,107,94,0.3)',
              }
            : {
                backgroundColor: '#fff',
                color: '#6b7280',
                border: '1px solid #e5e7eb',
              }
        }
      >
        {cat}
      </button>
    );
  })}
</div>
                {/* Товары */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {getFilteredProducts('mine', activeCategoryMine || 'Все').map((product, i) => (
    <ProductCard
      key={product.id}
      product={product}
      index={i}
      inView={true}
            onOpen={() => openProduct(product)}
    />
  ))}
</div>
            </div>
            )}
          </div>
                    {/* Браслетики */}
          <div className="bg-white rounded-2xl border-2 overflow-hidden transition-all duration-300"
            style={{ borderColor: openGroups.bracelets ? '#5C6B5E' : '#d4dde6' }}>
            <button
              onClick={() => handleGroupToggle('bracelets')}
              className="w-full px-6 py-5 flex items-center justify-between hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: 'rgba(92,107,94,0.1)' }}>
                  <Gem className="w-5 h-5" style={{ color: '#5C6B5E' }} strokeWidth={1.7} />
                </div>
                <span className="font-serif text-xl font-semibold text-gray-800">Браслетики</span>
              </div>
              <svg
                className="w-6 h-6 text-gray-400 transition-transform duration-300"
                style={{ transform: openGroups.bracelets ? 'rotate(180deg)' : 'rotate(0deg)' }}
                fill="none" stroke="currentColor" viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {openGroups.bracelets && (
              <div className="p-6 pt-0">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {braceletProducts.map((product, i) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      index={i}
                      inView={true}
                      onOpen={() => openProduct(product)}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Другие бренды */}
          <div className="bg-white rounded-2xl border-2 overflow-hidden transition-all duration-300"
            style={{ borderColor: openGroups.others ? '#5C6B5E' : '#d4dde6' }}>
            <button
              onClick={() => handleGroupToggle('others')}
              className="w-full px-6 py-5 flex items-center justify-between hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: 'rgba(92,107,94,0.1)' }}>
  <Tag className="w-5 h-5" style={{ color: '#5C6B5E' }} strokeWidth={1.7} />
</div>
<span className="font-serif text-xl font-semibold text-gray-800">Другие бренды</span>
              </div>
              <svg 
                className="w-6 h-6 text-gray-400 transition-transform duration-300"
                style={{ transform: openGroups.others ? 'rotate(180deg)' : 'rotate(0deg)' }}
                fill="none" stroke="currentColor" viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {openGroups.others && (
            <div className="p-6 pt-0">
              <div className="grid grid-cols-2 gap-3 mb-5 md:flex md:flex-wrap md:gap-2">
  {otherCategories.map(cat => {
        const isWide =
      cat === 'Все';

    return (
                  <button
                key={cat}
        onClick={() => setActiveCategoryOthers(cat)}
        className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
          isWide
            ? 'col-span-2 md:col-span-1'
            : 'col-span-1'
        }`}
        style={activeCategoryOthers === cat
          ? { backgroundColor: '#5C6B5E', color: '#fff', boxShadow: '0 4px 14px rgba(92,107,94,0.3)' }
          : { backgroundColor: '#fff', color: '#6b7280', border: '1px solid #e5e7eb' }}
      >
        {cat}
      </button>
    );
  })}
</div>
                {/* Товары */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
    {getFilteredProducts('others', activeCategoryOthers || 'Все').map((product, i) => (
    <ProductCard
      key={product.id}
      product={product}
      index={i}
      inView={true}
            onOpen={() => openProduct(product)}
    />
  ))}
</div>
            </div>
            )}
          </div>
        </div>
        <div className="text-center mt-12 md:mt-16">
          <p className="text-gray-500 text-sm md:text-base mb-6">
            Не нашли нужное? Напишите мне — помогу подобрать!
          </p>
          <button
  onClick={() => openTelegram('Здравствуйте! \nИнтересует консультация по подбору продукции.\nРасскажите, пожалуйста, подробнее.')}
  className="inline-flex items-center gap-2 px-6 py-3 rounded-full border-2 font-medium transition-all duration-300 hover:shadow-lg active:scale-95"
  style={{ borderColor: '#5C6B5E', color: '#5C6B5E' }}
  onMouseEnter={e => {
    e.currentTarget.style.backgroundColor = '#5C6B5E';
    e.currentTarget.style.color = '#fff';
  }}
  onMouseLeave={e => {
    e.currentTarget.style.backgroundColor = 'transparent';
    e.currentTarget.style.color = '#5C6B5E';
  }}
>
  Получить консультацию
</button>
                    <p className="text-[10px] text-gray-400 text-center mt-3 max-w-xs mx-auto">
            Нажимая на кнопку, вы даете своё согласие на обработку персональных данных
          </p>
        </div>
      </div>
      {selectedProduct && (
        <ProductModal 
          product={selectedProduct}
                    onClose={closeProduct}
          cart={cart}
          addToCart={addToCart}
          updateQuantity={updateQuantity}
        />
      )}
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
    
    <div className="mt-4 text-center">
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
  className="flex items-center gap-5 bg-gray-50 rounded-2xl px-7 py-6 border border-gray-100 cursor-default transition-all duration-300 hover:scale-[1.02]"
  style={{ opacity: inView ? 1 : 0, transform: inView ? undefined : 'translateY(20px)', transitionDelay: inView ? '0s' : `${i * 0.8}s` }}
  onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.borderColor = '#c8d4dd'; (e.currentTarget as HTMLDivElement).style.boxShadow = '0 8px 24px rgba(92,107,94,0.08)'; }}
  onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.borderColor = ''; (e.currentTarget as HTMLDivElement).style.boxShadow = ''; }}>
                <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: 'rgba(92,107,94,0.08)' }}>
                  <Icon className="w-5 h-5" style={{ color: '#5C6B5E' }} />
                </div>
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-widest mb-0.5">{label}</p>
                  {href ? (
                    <a href={href} className="text-gray-800 font-medium transition-colors duration-200"
                      onMouseEnter={e => (e.currentTarget.style.color = '#5C6B5E')} onMouseLeave={e => (e.currentTarget.style.color = '')}>{content}</a>
                  ) : (
                    <p className="text-gray-800 font-medium">{content}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
          <div className="rounded-3xl overflow-hidden shadow-xl h-80 lg:h-96 transition-all duration-500 hover:scale-[1.02]"
            style={{ opacity: inView ? 1 : 0, transform: inView ? 'translateX(0)' : 'translateX(30px)', transition: 'opacity 0.6s ease 2.3s, transform 0.6s ease 2.3s' }}>
            <iframe src="https://yandex.ru/map-widget/v1/?um=constructor%3Acc67cf6bb0e5dfd1aeeffa09bb255d3e69df89a21065443cc86c7816a8a925f5&source=constructor"
              width="100%" height="100%" style={{ border: 0 }} title="Студия на карте" allowFullScreen />
          </div>
        </div>
      </div>
    </section>
  );
};
// ─────────────────────────────────────────────
// SOCIAL BUTTON (Восстановлен, чтобы убрать белый экран)
// ─────────────────────────────────────────────
const SocialBtn = ({ href, icon, label, bgColor }: { 
  href: string; 
  icon: React.ReactNode; 
  label: string; 
  bgColor: string 
}) => (
  <a 
    href={href} 
    target="_blank" 
    rel="noopener noreferrer"
    className="group relative flex items-center gap-3 px-4 py-2.5 bg-gray-700 rounded-full overflow-hidden transition-all duration-300 hover:scale-105" 
    aria-label={label}
  >
    <span 
      className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" 
      style={{ background: bgColor }} 
    />
    <span className="relative z-10 w-5 h-5 flex items-center justify-center">{icon}</span>
    <span className="relative z-10 text-sm font-medium text-white/90">{label}</span>
  </a>
);

const PrivacyModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="relative bg-white rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-hidden shadow-2xl flex flex-col animate-modal-slide-up" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="font-serif text-xl font-bold text-gray-800">Политика конфиденциальности</h2>
          <button onClick={onClose} className="w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors">
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6 text-sm text-gray-600 leading-relaxed space-y-4">
          <p>Настоящая Политика определяет порядок обработки и защиты персональных данных пользователей сайта.</p>
          
          <div className="flex items-baseline gap-2 mt-4">
            <span className="font-bold text-gray-800 text-base shrink-0">1.</span>
            <h3 className="font-semibold text-gray-800 text-base">Сбор данных</h3>
          </div>
          <p>Мы собираем только те данные, которые вы добровольно предоставляете при записи на услуги или заказе продукции (имя, номер телефона, никнейм в Telegram). Эти данные используются исключительно для связи с вами, подтверждения записи и обработки заказа.</p>
          
          <div className="flex items-baseline gap-2 mt-4">
            <span className="font-bold text-gray-800 text-base shrink-0">2.</span>
            <h3 className="font-semibold text-gray-800 text-base">Использование данных</h3>
          </div>
          <p>Ваши данные не передаются третьим лицам, за исключением случаев, предусмотренных законодательством РФ. Мы не используем данные для спама или маркетинговых рассылок без вашего отдельного согласия.</p>
          
          <div className="flex items-baseline gap-2 mt-4">
            <span className="font-bold text-gray-800 text-base shrink-0">3.</span>
            <h3 className="font-semibold text-gray-800 text-base">Защита данных</h3>
          </div>
          <p>Мы принимаем все необходимые организационные и технические меры для защиты ваших персональных данных от неправомерного доступа.</p>
          
          <div className="flex items-baseline gap-2 mt-4">
            <span className="font-bold text-gray-800 text-base shrink-0">4.</span>
            <h3 className="font-semibold text-gray-800 text-base">Согласие</h3>
          </div>
          <p>Нажимая на кнопки «Записаться», «Оформить заказ» или оставляя заявку на сайте, вы даете своё согласие на обработку ваших персональных данных в соответствии с данной Политикой и Федеральным законом № 152-ФЗ «О персональных данных».</p>
        </div>
      </div>
    </div>
  );
};


const renderPostContent = (text: string, onInternalNavigate?: () => void) => {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\))/g);
  return parts.map((part, i) => {
    const match = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (match) {
      const [, label, rawUrl] = match;

      // Определяем, ведёт ли ссылка на наш же сайт
      let href = rawUrl.trim();
      let productId: string | null = null;
      let isInternal = false;
      try {
        const u = new URL(href, window.location.origin);
        const host = u.hostname.replace(/^www\./, '');
        if (host === 'alina-chianti.ru' || u.origin === window.location.origin) {
          isInternal = true;
          href = u.pathname + u.search + u.hash; // относительная ссылка, работает и в предпросмотре, и на боевом домене
          productId = u.searchParams.get('product');
        }
      } catch {}

      return createElement(
        'a',
        {
          key: i,
          href,
          ...(isInternal ? {} : { target: '_blank', rel: 'noopener noreferrer' }),
          className: 'font-semibold underline underline-offset-2 transition-colors duration-200',
          style: { color: '#5C6B5E' },
          onClick: (e: React.MouseEvent<HTMLAnchorElement>) => {
            if (!isInternal || !productId) return;
            // Просим главную страницу открыть товар без перезагрузки
            const detail = { id: productId, handled: false };
            window.dispatchEvent(new CustomEvent('open-product', { detail }));
            if (detail.handled) {
              e.preventDefault();
              onInternalNavigate?.(); // закрываем пост
            }
            // если не handled (например, мы на /blog) — сработает обычный переход по ссылке
          },
          onMouseEnter: (e: React.MouseEvent<HTMLAnchorElement>) => { e.currentTarget.style.color = '#4A5A4D'; },
          onMouseLeave: (e: React.MouseEvent<HTMLAnchorElement>) => { e.currentTarget.style.color = '#5C6B5E'; },
        },
        label
      );
    }
    return part;
  });
};


const BlogPostModal = ({ post, onClose }: { post: any; onClose: () => void }) => {
  const [imgIndex, setImgIndex] = useState(0);
  const images: string[] = post.images || [];
  const touchStartX = useRef<number | null>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useModalScrollLock(overlayRef, panelRef);

  const next = () => setImgIndex(i => (i + 1) % images.length);
  const prev = () => setImgIndex(i => (i - 1 + images.length) % images.length);

  const handleTouchStart = (e: React.TouchEvent) => { touchStartX.current = e.touches[0].clientX; };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(diff) > 40) { diff > 0 ? prev() : next(); }
    touchStartX.current = null;
  };

  const formattedDate = post.created_at
    ? new Date(post.created_at).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })
    : '';

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm overscroll-contain"
      onClick={onClose}
    >
      <div
        className="relative bg-white rounded-3xl shadow-2xl animate-modal-slide-up w-full flex flex-col md:flex-row overflow-y-auto md:overflow-hidden overscroll-contain"
        style={{ maxWidth: 900, height: 'min(88dvh, 620px)' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Кнопка закрытия: на телефоне «липнет» к верху окна, на компьютере стоит в углу */}
        <div className="sticky top-0 z-30 h-0 shrink-0 md:contents">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-30 w-9 h-9 rounded-full bg-white hover:bg-gray-100 flex items-center justify-center transition-all duration-300 hover:rotate-90 shadow-md border border-gray-100"
          >
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>

        {/* ФОТО: на телефоне высокое и прокручивается вместе с текстом, на компьютере закреплено */}
        <div
          className="relative shrink-0 w-full h-[60dvh] min-h-[340px] max-h-[560px] md:h-full md:min-h-0 md:max-h-none md:w-1/2 bg-gray-100 overflow-hidden hscroll-carousel"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {images.length > 0 && (
            <img
              key={imgIndex}
              src={images[imgIndex]}
              alt={post.title}
              className="absolute inset-0 w-full h-full object-cover object-center select-none animate-photo-crossfade"
              draggable={false}
            />
          )}
          {images.length > 1 && (
            <>
              <button
                onClick={prev}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 flex items-center justify-center shadow-md hover:bg-white transition-colors"
              >
                <ChevronLeft className="w-5 h-5 text-gray-700" />
              </button>
              <button
                onClick={next}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 flex items-center justify-center shadow-md hover:bg-white transition-colors"
              >
                <ChevronRight className="w-5 h-5 text-gray-700" />
              </button>
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                {images.map((_, i) => (
                  <span
                    key={i}
                    onClick={() => setImgIndex(i)}
                    className="w-2 h-2 rounded-full cursor-pointer transition-all"
                    style={{ backgroundColor: i === imgIndex ? '#5C6B5E' : 'rgba(255,255,255,0.7)' }}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* ТЕКСТ: на компьютере сам прокручивается, на телефоне едет вместе со всем окном */}
        <div
          ref={panelRef}
          className="relative shrink-0 md:shrink md:flex-1 md:min-h-0 md:overflow-y-auto overscroll-contain p-5 md:p-8"
        >
          {post.category && (
            <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700 mb-4">
              {post.category}
            </span>
          )}

          <h3 className="font-serif text-2xl md:text-3xl font-bold text-gray-800 mb-3 leading-tight pr-10">
            {post.title}
          </h3>

          {formattedDate && <p className="text-gray-400 text-sm mb-5">{formattedDate}</p>}

          <p className="text-gray-600 leading-relaxed whitespace-pre-line">
            {renderPostContent(post.content, onClose)}
          </p>
        </div>
      </div>
    </div>
  );
};

const BLOG_CATEGORY_STYLE: Record<string, { bg: string; text: string }> = {
  'Стрижки':      { bg: '#5C6B5E', text: '#fff' },
  'Работы':       { bg: '#5C6B5E', text: '#fff' },
  'Окрашивание':  { bg: 'rgba(92,107,94,0.85)', text: '#fff' },
  'Уход':         { bg: '#8A9B8C', text: '#fff' },
  'Советы':       { bg: '#8A9B8C', text: '#fff' },
  'Новости':      { bg: 'rgba(75,85,99,0.9)', text: '#fff' },
  'Акции':        { bg: 'rgba(75,85,99,0.9)', text: '#fff' },
};
const getBlogCategoryStyle = (cat?: string) =>
  (cat && BLOG_CATEGORY_STYLE[cat]) || { bg: '#5C6B5E', text: '#fff' };

const BlogPostCard = ({ post, index, inView, onOpen, featured = false }: {
  post: any; index: number; inView: boolean; onOpen: () => void; featured?: boolean;
}) => {
  const [hovered, setHovered] = useState(false);
  const catStyle = getBlogCategoryStyle(post.category);

  const cardRef = useRef<HTMLDivElement>(null);
const lastTouchAt = useRef(0);
const wasRevealedBeforeTouch = useRef(false);

const isRecentTouch = () => Date.now() - lastTouchAt.current < 800;

const handleTouchStart = () => {
  lastTouchAt.current = Date.now();
  wasRevealedBeforeTouch.current = hovered;
  setHovered(true);
};

const handleClick = () => {
  if (isRecentTouch() && !wasRevealedBeforeTouch.current) return;
  onOpen();
};

useEffect(() => {
  if (!hovered) return;
  const onOutsideTouch = (e: TouchEvent) => {
    if (cardRef.current && !cardRef.current.contains(e.target as Node)) {
      setHovered(false);
    }
  };
  document.addEventListener('touchstart', onOutsideTouch, { passive: true });
  return () => document.removeEventListener('touchstart', onOutsideTouch);
}, [hovered]);

  return (
    <div
  ref={cardRef}
  onClick={handleClick}
  onTouchStart={handleTouchStart}
  onMouseEnter={() => { if (!isRecentTouch()) setHovered(true); }}
  onMouseLeave={() => { if (!isRecentTouch()) setHovered(false); }}
      className={`group relative bg-white rounded-2xl overflow-hidden border-2 cursor-pointer ${featured ? 'md:col-span-2 md:row-span-2' : ''}`}
      style={{
        borderColor: hovered ? 'transparent' : '#d4dde6',
        boxShadow: hovered ? '0 20px 50px rgba(92,107,94,0.18)' : '0 4px 15px rgba(0,0,0,0.05)',
        opacity: inView ? 1 : 0,
        transform: inView ? (hovered ? 'translateY(-6px)' : 'translateY(0)') : 'translateY(30px)',
        transition: `opacity 0.6s ease ${index * 0.12}s, transform 0.6s ease ${index * 0.12}s, box-shadow 0.3s ease, border-color 0.3s ease`,
      }}
    >
      {hovered && (
        <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none z-10">
          <div
            className="absolute inset-0"
            style={{
              borderRadius: 'inherit',
              background: `conic-gradient(from var(--beam-angle), transparent 0%, transparent 85%, #5C6B5E 90%, #8A9B8C 95%, transparent 100%)`,
              WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
              WebkitMaskComposite: 'xor',
              maskComposite: 'exclude',
              padding: '1.5px',
              animation: 'beam-rotate 4s linear infinite',
            }}
          />
        </div>
      )}

                  <div className="relative overflow-hidden bg-gray-100 aspect-[7/10]">
        {post.images?.[0] && (
          <img
            src={post.images[0]}
            alt={post.title}
            className="w-full h-full object-cover transition-transform duration-700"
style={{ transform: hovered ? 'scale(1.1)' : 'scale(1)' }}
          />
        )}
        <div
          className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent transition-opacity duration-500"
          style={{ opacity: hovered ? 1 : 0.55 }}
        />

                {post.category && (
          <span
            className="absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-semibold shadow-md z-10 backdrop-blur-sm"
            style={{ backgroundColor: catStyle.bg, color: catStyle.text }}
          >
            {post.category}
          </span>
        )}

        {post.images && post.images.length > 1 && (
          <span
            className="absolute top-14 left-4 flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium text-white z-10"
            style={{ backgroundColor: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(4px)' }}
          >
            <Images className="w-3.5 h-3.5" strokeWidth={2} />
            {post.images.length}
          </span>
        )}

        <div
          className="absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center z-10 transition-all duration-300"
          style={{
            backgroundColor: hovered ? '#fff' : 'rgba(255,255,255,0.25)',
            transform: hovered ? 'scale(1) rotate(0deg)' : 'scale(0.9) rotate(-20deg)',
          }}
        >
          <ArrowUpRight className="w-4 h-4" style={{ color: '#5C6B5E' }} strokeWidth={2.2} />
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-5 z-10">
          <h3
            className={`font-serif font-semibold text-white leading-snug mb-1.5 ${featured ? 'text-2xl md:text-3xl' : 'text-lg'}`}
            style={{ textShadow: '0 2px 10px rgba(0,0,0,0.35)' }}
          >
            {post.title}
          </h3>
          {post.hook_text && (
            <p
              className="text-white/85 text-sm leading-relaxed overflow-hidden transition-all duration-500"
              style={{
                maxHeight: hovered ? 180 : 0,
                opacity: hovered ? 1 : 0,
              }}
            >
              {post.hook_text}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};



const BlogSection = () => {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
    const [selectedPost, setSelectedPost] = useState<any>(null);
  const { ref, inView } = useInView(0.1, [loading, posts.length]);

  useEffect(() => {
    const loadPosts = async () => {
      const { data } = await supabase
        .from('blog_posts')
        .select('*')
        .eq('visible', true)
        .order('sort_order', { ascending: true, nullsFirst: false })
        .order('id', { ascending: true })
        .limit(3);
      setPosts(data || []);
      setLoading(false);
    };
    loadPosts();
  }, []);

  // Пока постов нет — секцию не показываем вообще, чтобы не было пустого блока с заголовком
  if (!loading && posts.length === 0) return null;
  if (loading) return null;

  return (
    <section id="blog" className="py-24 md:py-32 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <SectionHeading text="Блог" className="text-4xl md:text-5xl" />
        </div>

                        <div ref={ref} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post, i) => (
            <BlogPostCard
              key={post.id}
              post={post}
              index={i}
              inView={inView}
              onOpen={() => setSelectedPost(post)}
            />
          ))}
        </div>

                <div className="text-center mt-12">
          <button
            onClick={() => { window.location.href = '/blog'; }}
                        className="btn-soft-pulse inline-flex items-center gap-2 px-6 py-3 rounded-full border-2 font-medium transition-all duration-300 hover:shadow-lg active:scale-95"
            style={{ borderColor: '#5C6B5E', color: '#5C6B5E' }}
            onMouseEnter={e => { e.currentTarget.style.backgroundColor = '#5C6B5E'; e.currentTarget.style.color = '#fff'; }}
            onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = '#5C6B5E'; }}
          >
            Смотреть все записи →
          </button>
        </div>
      </div>

      {selectedPost && (
        <BlogPostModal post={selectedPost} onClose={() => setSelectedPost(null)} />
      )}
    </section>
  );
};




const BlogPage = () => {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('Все');
  const [privacyOpen, setPrivacyOpen] = useState(false);
    const [selectedPost, setSelectedPost] = useState<any>(null);
  const { ref: gridRef, inView: gridInView } = useInView(0.05);

  useEffect(() => {
    const loadPosts = async () => {
      const { data } = await supabase
        .from('blog_posts')
        .select('*')
        .eq('visible', true)
        .order('sort_order', { ascending: true, nullsFirst: false })
        .order('id', { ascending: true });
      setPosts(data || []);
      setLoading(false);
    };
    loadPosts();
  }, []);

  const categories = ['Все', ...Array.from(new Set(posts.map(p => p.category).filter(Boolean)))];
  const filteredPosts = activeCategory === 'Все' ? posts : posts.filter(p => p.category === activeCategory);

  return (
    <div className="bg-white min-h-screen font-sans">
      <style>{globalStyles}</style>
      <Header />

      <main className="py-24 md:py-32">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <SectionHeading text="Блог" className="text-4xl md:text-5xl" />
          </div>

          {!loading && categories.length > 1 && (
            <div className="flex flex-wrap justify-center gap-2 mb-12">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className="px-4 py-2 rounded-full text-sm font-medium transition-all duration-300"
                  style={activeCategory === cat
                    ? { backgroundColor: '#5C6B5E', color: '#fff', boxShadow: '0 4px 14px rgba(92,107,94,0.3)' }
                    : { backgroundColor: '#fff', color: '#6b7280', border: '1px solid #e5e7eb' }}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {loading && <p className="text-center text-gray-400">Загрузка...</p>}

          {!loading && filteredPosts.length === 0 && (
            <p className="text-center text-gray-400">Пока нет записей в этой категории.</p>
          )}

                    <div ref={gridRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPosts.map((post, i) => (
              <BlogPostCard
                key={post.id}
                post={post}
                index={i}
                inView={gridInView}
                onOpen={() => setSelectedPost(post)}
              />
            ))}
          </div>
        </div>
      </main>

      <Footer onOpenPrivacy={() => setPrivacyOpen(true)} />

            <PrivacyModal
        isOpen={privacyOpen}
        onClose={() => setPrivacyOpen(false)}
      />

      {selectedPost && (
        <BlogPostModal post={selectedPost} onClose={() => setSelectedPost(null)} />
      )}
    </div>
  );
};





// ─────────────────────────────────────────────
// FOOTER
// ─────────────────────────────────────────────

const Footer = ({ onOpenPrivacy }: { onOpenPrivacy: () => void }) => (
  <footer className="bg-gray-900 text-white pt-16 pb-8">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col items-center text-center">

        {/* Лого — на тёмном фоне делаем его белым через invert-фильтр */}
        <a href="#" className="flex items-center gap-2.5 mb-3 group">
          <span
            className="inline-flex transition-transform duration-300 group-hover:scale-110"
            style={{ filter: 'brightness(0) invert(1)' }}
          >
            <Logo size={34} />
          </span>
          <span className="font-serif text-2xl md:text-3xl font-semibold tracking-wide">
            Alina Chianti
          </span>
        </a>

        <p className="text-gray-400 text-sm mb-8 max-w-xs">
          Студия красоты и авторская линия косметики
        </p>

        {/* Соцсети */}
        <div className="flex flex-wrap justify-center gap-3 mb-9">
          <SocialBtn href="https://t.me/ChiantiPro" label="Telegram" bgColor="#24a1de"
            icon={<svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-white"><path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.562 8.161c-.18 1.897-.962 6.502-1.359 8.627-.168.9-.5 1.201-.82 1.23-.697.064-1.226-.461-1.901-.903-1.056-.692-1.653-1.123-2.678-1.799-1.185-.781-.417-1.21.258-1.911.177-.184 3.247-2.977 3.307-3.23.007-.032.015-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.139-5.062 3.345-.479.329-.913.489-1.302.481-.428-.009-1.252-.242-1.865-.442-.751-.244-1.349-.374-1.297-.789.027-.216.322-.437.886-.663 3.468-1.51 5.783-2.506 6.945-2.987 3.307-1.376 4-1.613 4.453-1.622.099-.002.321.023.465.141.121.1.155.231.172.34.017.108.039.352.022.543z"/></svg>} />
          <SocialBtn href="https://wa.me/79264367779" label="WhatsApp" bgColor="#075e54"
            icon={<svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.89c-.001 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>} />
          <SocialBtn href="https://instagram.com/alina_chianti" label="Instagram" bgColor="linear-gradient(45deg,#f09433 0%,#e6683c 25%,#dc2743 50%,#cc2366 75%,#bc1888 100%)"
            icon={<svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-white"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>} />
        </div>

        {/* Тонкая разделительная линия на всю ширину */}
        <div className="w-full max-w-3xl h-px bg-white/10 mb-6" />

        {/* Нижняя строка: копирайт слева, политика справа (на мобиле — в столбик) */}
        <div className="w-full max-w-3xl flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-gray-500 text-xs order-2 sm:order-1">
            © 2024 Алина Кьянти. Все права защищены.
          </p>
          <button
            onClick={onOpenPrivacy}
            className="text-gray-400 text-xs hover:text-white transition-colors underline underline-offset-4 decoration-gray-700 order-1 sm:order-2"
          >
            Политика конфиденциальности
          </button>
        </div>
      </div>
    </div>
  </footer>
);

// ─────────────────────────────────────────────
// PROMO BANNER
// ─────────────────────────────────────────────

// Иконка бейджа зависит от выбранного в админке шаблона — единый стиль с остальными
// иконками сайта (outline, акцентный цвет), но своя форма под каждый тип уведомления
const PromoBanner = ({ ready }: { ready: boolean }) => {
  const [banner, setBanner] = useState<{ title: string; description: string; link_url: string; link_label: string; preset_id?: string | null } | null>(null);
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  // Загружаем данные баннера сразу — это не анимация, а просто запрос
  useEffect(() => {
    const load = async () => {
      const { data, error } = await supabase
        .from('promo_banner')
        .select('*')
        .eq('id', 1)
        .single();

      if (!error && data && data.enabled) {
        setBanner(data);
      }
    };
    load();
  }, []);

  // А вот сам "вылет" запускаем только после того, как прелоадер закончил показ
    useEffect(() => {
    if (!ready || !banner) return;
    const t = setTimeout(() => setVisible(true), 2400);
    return () => clearTimeout(t);
  }, [ready, banner]);

  if (!banner || dismissed) return null;

  const handleClick = () => {
    if (banner.link_url.startsWith('#')) {
      const el = document.querySelector(banner.link_url);
      el?.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.open(banner.link_url, '_blank');
    }
  };

    return (
    <div
  className="fixed z-40 right-3 bottom-4 w-[calc(100%-1.5rem)] sm:w-80 md:top-24 md:bottom-auto md:right-8 md:w-80"
  style={{
  opacity: visible ? 1 : 0,
  transform: visible ? 'translateY(0)' : 'translateY(32px)',
  transition: 'opacity 0.7s cubic-bezier(0.16,1,0.3,1), transform 0.7s cubic-bezier(0.16,1,0.3,1)',
  pointerEvents: visible ? 'auto' : 'none',
}}
>
            <div
        className="relative bg-white/95 backdrop-blur-md rounded-3xl overflow-hidden transition-shadow duration-300"
        style={{
          boxShadow: '0 20px 50px -8px rgba(92,107,94,0.35), 0 4px 16px rgba(0,0,0,0.06)',
        }}
      >
        {/* Мягкое свечение сверху вместо жёсткой полоски */}
        <div
          className="absolute top-0 left-0 right-0 h-24 pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse 200px 60px at 30% 0%, rgba(92,107,94,0.12), transparent 70%)',
          }}
        />

        <div className="relative p-4 pr-9 sm:p-5 sm:pr-10 md:p-6 md:pr-10">
          <button
            onClick={() => setDismissed(true)}
            className="absolute top-4 right-4 w-7 h-7 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors"
            aria-label="Закрыть"
          >
            <X className="w-4 h-4 text-gray-400" />
          </button>

          <div
              className="w-9 h-9 sm:w-10 sm:h-10 md:w-11 md:h-11 rounded-xl md:rounded-2xl flex items-center justify-center mb-2.5 md:mb-4"
            style={{
              background: 'linear-gradient(135deg, rgba(92,107,94,0.14), rgba(92,107,94,0.06))',
              boxShadow: 'inset 0 0 0 1px rgba(92,107,94,0.12)',
            }}
          >
            <Gem className="w-5 h-5" style={{ color: '#5C6B5E' }} strokeWidth={1.7} />
          </div>

          <h4 className="font-serif text-base sm:text-lg font-semibold text-gray-800 leading-snug mb-1.5 md:mb-2">
            {banner.title}
          </h4>

          <p className="text-gray-500 text-xs sm:text-sm leading-relaxed mb-3 md:mb-5">
            {banner.description}
          </p>

          <button
            onClick={handleClick}
            className="inline-flex items-center gap-1.5 px-4 py-2 sm:px-5 sm:py-2.5 rounded-full text-white text-xs sm:text-sm font-medium transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 active:scale-95"
            style={{ backgroundColor: '#5C6B5E', boxShadow: '0 4px 14px rgba(92,107,94,0.3)' }}
            onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#4A5A4D')}
            onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#5C6B5E')}
          >
            {banner.link_label || 'Смотреть'}
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────
// APP
// ─────────────────────────────────────────────
const PulsatingButton = ({
  text, 
  href, 
  pulseColor = '#5C6B5E',
backgroundColor = '#5C6B5E',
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
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [heroReady, setHeroReady] = useState(false);

  // Реально грузим главную фотографию Hero — прелоадер погаснет
  // только когда она точно готова (см. Preloader.ready ниже)
  useEffect(() => {
  const heroImage = window.innerWidth < 768
    ? '/images/photohero2.jpg'
    : '/images/herii.jpg';

  const img = new Image();
  img.onload = () => setHeroReady(true);
  img.onerror = () => setHeroReady(true); // не блокируем сайт, если фото недоступно
  img.src = heroImage;
}, []);

  if (demoCheckoutEnabled && window.location.pathname === '/test-orders') return <DemoOrders />;
  if (demoCheckoutEnabled && window.location.pathname === '/test-order') return <CustomerDemoOrder />;

    // Если адрес /admin — показываем панель управления вместо обычного сайта
  if (window.location.pathname === '/admin') {
    return <AdminPage />;
  }

    // Если адрес /blog — показываем страницу блога вместо обычного сайта
  if (window.location.pathname === '/blog') {
    return (
      <CartProvider>
        <BlogPage />
      </CartProvider>
    );
  }

  return (
    <CartProvider>
      <style>{globalStyles}</style>
      {demoCheckoutEnabled && <DemoBanner />}

            {loading && (
        <Preloader ready={heroReady} onFinish={() => setLoading(false)} />
      )}

      <div className="bg-white min-h-screen font-sans">
        <Header />
        <PromoBanner ready={!loading} />

                <main>
          <Hero ready={!loading} />
          <About />
          <Services />
          <WhyMe />
          <Portfolio />
          <Products />
          <Testimonials />
          <BlogSection />
          <Contact />
        </main>

        <Footer onOpenPrivacy={() => setPrivacyOpen(true)} />

        <PrivacyModal
          isOpen={privacyOpen}
          onClose={() => setPrivacyOpen(false)}
        />
      </div>
    </CartProvider>
  );
}

export default App;
