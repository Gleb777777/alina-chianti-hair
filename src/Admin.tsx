import { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';
import type { Session } from '@supabase/supabase-js';
import type { ProductRecord, BlogPostRecord, PromoBannerRecord } from './lib/content-types';

// ─────────────────────────────────────────────
// ПРОМО-БАННЕР — константы
// ─────────────────────────────────────────────
const PROMO_PRESETS = [
  { id: 'sale', title: 'Акция дня', description: 'Сегодня 2 по цене 1 — успейте забрать выгодное предложение' },
  { id: 'new', title: 'У нас пополнение!', description: 'Загляните — появился новый товар' },
  { id: 'discount', title: 'Скидка', description: 'Ограниченное предложение, не упустите' },
  { id: 'booking', title: 'Осталось немного мест', description: 'Успейте записаться на удобное время' },
  { id: 'color', title: 'Новый цвет уже в продаже', description: 'Посмотрите нашу свежую линейку окрашивания' },
];

const PROMO_LINK_OPTIONS = [
  { label: 'Услуги', value: '#services' },
  { label: 'Портфолио', value: '#portfolio' },
  { label: 'Продукция', value: '#products' },
  { label: 'Отзывы', value: '#testimonials' },
  { label: 'Контакты', value: '#contact' },
  { label: 'Своя ссылка', value: 'custom' },
];

// ─────────────────────────────────────────────
// ADMIN — вход
// ─────────────────────────────────────────────
const AdminPage = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setCheckingSession(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setLoginError('Неверный email или пароль');
    }
    setLoggingIn(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  if (checkingSession) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'sans-serif' }}>
        Загрузка...
      </div>
    );
  }

  if (!session) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'sans-serif', background: '#f4f4f5' }}>
        <form
          onSubmit={handleLogin}
          style={{ background: '#fff', padding: 32, borderRadius: 8, width: 320, boxShadow: '0 1px 4px rgba(0,0,0,0.1)' }}
        >
          <h2 style={{ marginBottom: 20, fontSize: 20, fontWeight: 600 }}>Вход в админку</h2>
          <div style={{ marginBottom: 12 }}>
            <label style={{ display: 'block', marginBottom: 4, fontSize: 14 }}>Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              style={{ width: '100%', padding: 8, border: '1px solid #ccc', borderRadius: 4, boxSizing: 'border-box' }}
            />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 4, fontSize: 14 }}>Пароль</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              style={{ width: '100%', padding: 8, border: '1px solid #ccc', borderRadius: 4, boxSizing: 'border-box' }}
            />
          </div>
          {loginError && <p style={{ color: 'red', fontSize: 13, marginBottom: 12 }}>{loginError}</p>}
          <button
            type="submit"
            disabled={loggingIn}
            style={{ width: '100%', padding: 10, background: '#5C6B5E', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 15 }}
          >
            {loggingIn ? 'Входим...' : 'Войти'}
          </button>
        </form>
      </div>
    );
  }

        return <AdminDashboard session={session} onLogout={handleLogout} />;
};

// ─────────────────────────────────────────────
// ADMIN — переключатель вкладок (Товары / Блог)
// ─────────────────────────────────────────────

const AdminDashboard = ({ session, onLogout }: { session: Session; onLogout: () => void }) => {
  const [tab, setTab] = useState<'products' | 'blog'>('products');

  const tabStyle = (active: boolean): React.CSSProperties => ({
    padding: '8px 16px',
    fontSize: 14,
    fontWeight: 500,
    background: active ? '#5C6B5E' : '#eee',
    color: active ? '#fff' : '#444',
    border: 'none',
    borderRadius: 4,
    cursor: 'pointer',
  });

  return (
    <div style={{ minHeight: '100vh', fontFamily: 'sans-serif', display: 'flex', justifyContent: 'center' }}>
      <div style={{ width: '100%', maxWidth: 1000, padding: 24, boxSizing: 'border-box' }}>
        <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
          <button onClick={() => setTab('products')} style={tabStyle(tab === 'products')}>Товары</button>
          <button onClick={() => setTab('blog')} style={tabStyle(tab === 'blog')}>Блог</button>
        </div>
        {tab === 'products'
          ? <AdminProductList session={session} onLogout={onLogout} />
          : <AdminBlogList session={session} onLogout={onLogout} />}
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────
// ADMIN — промо-уведомление
// ─────────────────────────────────────────────

const AdminPromoSection = () => {
  const [banner, setBanner] = useState<PromoBannerRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [customLink, setCustomLink] = useState(false);

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase.from('promo_banner').select('*').eq('id', 1).single();
      if (data) {
        setBanner(data);
        setCustomLink(!PROMO_LINK_OPTIONS.some(o => o.value === data.link_url));
      }
      setLoading(false);
    };
    load();
  }, []);

  const handleChange = (field: string, value: string | boolean) => {
    setBanner((prev) => prev ? ({ ...prev, [field]: value }) : null);
  };

  const applyPreset = (preset: typeof PROMO_PRESETS[0]) => {
    setBanner((prev) => prev ? ({
      ...prev,
      preset_id: preset.id,
      title: preset.title,
      description: preset.description,
    }) : null);
  };

  const handleSave = async (enabledOverride?: boolean) => {
    if (!banner) return;
    setSaving(true);
    const payload = {
      enabled: enabledOverride !== undefined ? enabledOverride : banner.enabled,
      title: banner.title,
      description: banner.description,
      link_url: banner.link_url,
      link_label: banner.link_label,
      preset_id: banner.preset_id,
    };
    const { error } = await supabase.from('promo_banner').update(payload).eq('id', 1);
    if (!error) setBanner((prev) => prev ? ({ ...prev, ...payload }) : null);
    setSaving(false);
  };

  if (loading || !banner) return <p style={{ fontSize: 13, color: '#888' }}>Загрузка...</p>;

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: 8, border: '1px solid #ccc', borderRadius: 4, boxSizing: 'border-box', fontSize: 14, fontFamily: 'inherit',
  };
  const labelStyle: React.CSSProperties = { display: 'block', marginBottom: 4, fontSize: 13, fontWeight: 500, color: '#444' };

  return (
    <div style={{ border: '1px solid #e5e5e5', borderRadius: 8, padding: 20, marginBottom: 32 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
        <h2 style={{ fontSize: 18, fontWeight: 600, margin: 0 }}>Промо-уведомление</h2>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={banner.enabled}
            onChange={e => { handleChange('enabled', e.target.checked); handleSave(e.target.checked); }}
          />
          <span style={{ fontSize: 14, fontWeight: 500 }}>{banner.enabled ? 'Включено' : 'Выключено'}</span>
        </label>
      </div>

            <div style={{ marginBottom: 16 }}>
        <label style={labelStyle}>Готовые шаблоны (или напишите своё в полях ниже)</label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {PROMO_PRESETS.map(preset => (
            <button
              key={preset.id}
              onClick={() => applyPreset(preset)}
              style={{
                padding: '6px 12px', fontSize: 13, borderRadius: 20, cursor: 'pointer',
                border: banner.preset_id === preset.id ? '1px solid #5C6B5E' : '1px solid #ddd',
                background: banner.preset_id === preset.id ? 'rgba(92,107,94,0.1)' : '#fff',
                color: banner.preset_id === preset.id ? '#5C6B5E' : '#555',
              }}
            >
              {preset.title}
            </button>
          ))}
          <button
            onClick={() => setBanner((prev) => prev ? ({ ...prev, preset_id: null, title: '', description: '' }) : null)}
            style={{
              padding: '6px 12px', fontSize: 13, borderRadius: 20, cursor: 'pointer',
              border: !banner.preset_id ? '1px solid #5C6B5E' : '1px dashed #999',
              background: !banner.preset_id ? 'rgba(92,107,94,0.1)' : '#fff',
              color: !banner.preset_id ? '#5C6B5E' : '#666',
            }}
          >
            ✏️ Своё уведомление
          </button>
        </div>
      </div>

      <div style={{ marginBottom: 14 }}>
        <label style={labelStyle}>Заголовок</label>
        <input style={inputStyle} value={banner.title} onChange={e => handleChange('title', e.target.value)} />
      </div>

      <div style={{ marginBottom: 14 }}>
        <label style={labelStyle}>Описание</label>
        <textarea style={{ ...inputStyle, minHeight: 60 }} value={banner.description} onChange={e => handleChange('description', e.target.value)} />
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 14, flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 180 }}>
          <label style={labelStyle}>Ссылка ведёт на</label>
          <select
            style={inputStyle}
            value={customLink ? 'custom' : banner.link_url}
            onChange={e => {
              if (e.target.value === 'custom') {
                setCustomLink(true);
              } else {
                setCustomLink(false);
                handleChange('link_url', e.target.value);
              }
            }}
          >
            {PROMO_LINK_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
          </select>
          {customLink && (
            <input
              style={{ ...inputStyle, marginTop: 8 }}
              placeholder="https://..."
              value={banner.link_url}
              onChange={e => handleChange('link_url', e.target.value)}
            />
          )}
        </div>
        <div style={{ flex: 1, minWidth: 140 }}>
          <label style={labelStyle}>Текст кнопки</label>
          <input style={inputStyle} value={banner.link_label} onChange={e => handleChange('link_label', e.target.value)} />
        </div>
      </div>

      <div style={{ marginBottom: 16 }}>
        <label style={labelStyle}>Превью</label>
        <div style={{ maxWidth: 320, background: '#fff', borderRadius: 16, boxShadow: '0 8px 24px rgba(0,0,0,0.12)', border: '1px solid #f0f0f0', padding: 16 }}>
          <div style={{ fontFamily: 'Georgia, serif', fontWeight: 600, fontSize: 15, color: '#1f2937', marginBottom: 6 }}>
            {banner.title || 'Заголовок уведомления'}
          </div>
          <div style={{ fontSize: 13, color: '#6b7280', marginBottom: 10, lineHeight: 1.5 }}>
            {banner.description || 'Текст описания появится здесь'}
          </div>
          <div style={{ fontSize: 13, fontWeight: 500, color: '#5C6B5E' }}>
            {banner.link_label || 'Смотреть'} →
          </div>
        </div>
      </div>

      <button
        onClick={() => handleSave()}
        disabled={saving}
        style={{ padding: '10px 20px', background: '#5C6B5E', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 14 }}
      >
        {saving ? 'Сохраняем...' : 'Сохранить'}
      </button>
    </div>
  );
};

// ─────────────────────────────────────────────
// ADMIN — секция товаров одной группы (Моя косметика / Другие бренды)
// ─────────────────────────────────────────────

const ProductGroupSection = ({
  title,
  groupType,
  products,
  onToggleVisible,
  onToggleInStock,
  onEdit,
  onAdd,
  onDelete,
  onMove,
}: {
  title: string;
    groupType: 'mine' | 'bracelets' | 'others';
  products: ProductRecord[];
  onToggleVisible: (id: number, visible: boolean) => void;
  onToggleInStock: (id: number, inStock: boolean) => void;
  onEdit: (p: ProductRecord) => void;
    onAdd: (groupType: 'mine' | 'bracelets' | 'others') => void;
  onDelete: (id: number, name: string) => void;
  onMove: (id: number, direction: 'up' | 'down') => void;
}) => (
  <div style={{ marginBottom: 32 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
      <h2 style={{ fontSize: 17, fontWeight: 600, margin: 0 }}>
        {title}{' '}
        <span style={{ color: '#999', fontWeight: 400, fontSize: 14 }}>({products.length})</span>
      </h2>
      <button
        onClick={() => onAdd(groupType)}
        style={{ padding: '6px 14px', fontSize: 13, background: '#5C6B5E', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer' }}
      >
        + Добавить товар
      </button>
    </div>

    {products.length === 0 ? (
      <p style={{ color: '#999', fontSize: 13, padding: '12px 0' }}>Пока нет товаров в этой категории</p>
    ) : (
      <div style={{ border: '1px solid #e5e5e5', borderRadius: 6, overflow: 'hidden' }}>
        {products.map((p, i) => (
          <div
            key={p.id}
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 10,
              padding: 12,
              borderBottom: i < products.length - 1 ? '1px solid #eee' : 'none',
              background: p.visible ? '#fff' : '#fafafa',
              opacity: p.visible ? 1 : 0.55,
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2, flexShrink: 0 }}>
              <button
                onClick={() => onMove(p.id, 'up')}
                disabled={i === 0}
                style={{ width: 22, height: 18, fontSize: 11, background: i === 0 ? '#f5f5f5' : '#eee', border: 'none', borderRadius: 3, cursor: i === 0 ? 'default' : 'pointer', color: i === 0 ? '#ccc' : '#555', lineHeight: 1 }}
              >
                ▲
              </button>
              <button
                onClick={() => onMove(p.id, 'down')}
                disabled={i === products.length - 1}
                style={{ width: 22, height: 18, fontSize: 11, background: i === products.length - 1 ? '#f5f5f5' : '#eee', border: 'none', borderRadius: 3, cursor: i === products.length - 1 ? 'default' : 'pointer', color: i === products.length - 1 ? '#ccc' : '#555', lineHeight: 1 }}
              >
                ▼
              </button>
            </div>

            <img
              src={p.image_url}
              alt={p.name}
              style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 4, flexShrink: 0, background: '#f0f0f0' }}
            />

            <div style={{ flex: '1 1 180px', minWidth: 140 }}>
              <div style={{ fontWeight: 500, fontSize: 14 }}>{p.name}</div>
              <div style={{ fontSize: 12, color: '#888' }}>
                {p.category} · {p.price}₽
                {p.old_price && <span style={{ textDecoration: 'line-through', marginLeft: 4 }}>{p.old_price}₽</span>}
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                <input
                  type="checkbox"
                  checked={p.visible}
                  onChange={() => onToggleVisible(p.id, p.visible)}
                />
                {p.visible ? 'Показывается' : 'Скрыт'}
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                <input
                  type="checkbox"
                  checked={p.in_stock !== false}
                  onChange={() => onToggleInStock(p.id, p.in_stock !== false)}
                />
                {p.in_stock !== false ? 'В наличии' : 'Нет в наличии'}
              </label>
              <button
                onClick={() => onEdit(p)}
                style={{ padding: '6px 12px', fontSize: 13, background: '#5C6B5E', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', whiteSpace: 'nowrap' }}
              >
                Редактировать
              </button>
              <button
                onClick={() => onDelete(p.id, p.name)}
                style={{ padding: '6px 12px', fontSize: 13, background: '#fff', color: '#dc2626', border: '1px solid #dc2626', borderRadius: 4, cursor: 'pointer', whiteSpace: 'nowrap' }}
              >
                Удалить
              </button>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);

// ─────────────────────────────────────────────
// ADMIN — список товаров
// ─────────────────────────────────────────────

const AdminProductList = ({ session, onLogout }: { session: Session; onLogout: () => void }) => {
  const [products, setProducts] = useState<ProductRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formTarget, setFormTarget] = useState<Partial<ProductRecord> | null>(null);
    const [search, setSearch] = useState('');

  const deleteProduct = async (id: number, name: string) => {
  const confirmed = window.confirm(`Удалить товар «${name}»? Это действие нельзя отменить.`);
  if (!confirmed) return;

  const prevProducts = products;
  setProducts(prev => prev.filter(p => p.id !== id));

  const { error } = await supabase
    .from('products')
    .delete()
    .eq('id', id);

  if (error) {
    alert('Не удалось удалить товар: ' + error.message);
    setProducts(prevProducts);
  }
};

  const loadProducts = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('sort_order', { ascending: true });

    if (error) {
      setError('Не удалось загрузить товары: ' + error.message);
    } else {
      setProducts(data || []);
      setError('');
    }
    setLoading(false);
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const moveProduct = async (list: ProductRecord[], id: number, direction: 'up' | 'down') => {
  const idx = list.findIndex(p => p.id === id);
  if (idx === -1) return;
  const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
  if (swapIdx < 0 || swapIdx >= list.length) return;

  const a = list[idx];
  const b = list[swapIdx];

  const aOrder = a.sort_order ?? a.id;
  const bOrder = b.sort_order ?? b.id;

  await supabase.from('products').update({ sort_order: bOrder }).eq('id', a.id);
  await supabase.from('products').update({ sort_order: aOrder }).eq('id', b.id);

  await loadProducts();
};

      const toggleVisible = async (id: number, currentVisible: boolean) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, visible: !currentVisible } : p));

    const { error } = await supabase
      .from('products')
      .update({ visible: !currentVisible })
      .eq('id', id);

    if (error) {
      alert('Не удалось изменить видимость: ' + error.message);
      loadProducts();
    }
  };
  
const toggleInStock = async (id: number, currentInStock: boolean) => {
  setProducts(prev => prev.map(p => p.id === id ? { ...p, in_stock: !currentInStock } : p));

  const { error } = await supabase
    .from('products')
    .update({ in_stock: !currentInStock })
    .eq('id', id);

  if (error) {
    alert('Не удалось изменить наличие: ' + error.message);
    loadProducts();
  }
};
  


      const searchedProducts = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );
    const myProducts = searchedProducts.filter(p => p.group_type === 'mine');
  const braceletProducts = searchedProducts.filter(p => p.group_type === 'bracelets');
  const otherProducts = searchedProducts.filter(p => p.group_type === 'others');

  // Все категории, реально встречающиеся в товарах — используются как подсказки в форме,
  // чтобы новую категорию можно было завести без правки кода
  const existingCategories = Array.from(new Set(products.map(p => p.category))).sort();

    return (
    <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 600, margin: 0 }}>Товары</h1>
          <p style={{ fontSize: 13, color: '#888', margin: '4px 0 0' }}>{session.user.email}</p>
        </div>
        <button
          onClick={onLogout}
          style={{ padding: '8px 16px', background: '#eee', border: 'none', borderRadius: 4, cursor: 'pointer' }}
        >
          Выйти
        </button>
      </div>

      <AdminPromoSection />

            {loading && <p>Загрузка...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}

      {!loading && !error && (
        <>
          <input
            type="text"
            placeholder="Поиск товара по названию..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ width: '100%', padding: 10, border: '1px solid #ccc', borderRadius: 4, marginBottom: 24, fontSize: 14, boxSizing: 'border-box' }}
          />
                              <ProductGroupSection
            title="Моя косметика"
            groupType="mine"
            products={myProducts}
            onToggleVisible={toggleVisible}
            onToggleInStock={toggleInStock}
            onMove={(id, dir) => moveProduct(myProducts, id, dir)}
            onEdit={(p) => setFormTarget(p)}
            onAdd={(groupType) => setFormTarget({ group_type: groupType })}
            onDelete={deleteProduct}
          />
          <ProductGroupSection
            title="Браслетики"
            groupType="bracelets"
            products={braceletProducts}
            onToggleVisible={toggleVisible}
            onToggleInStock={toggleInStock}
            onMove={(id, dir) => moveProduct(braceletProducts, id, dir)}
            onEdit={(p) => setFormTarget(p)}
            onAdd={(groupType) => setFormTarget({ group_type: groupType })}
            onDelete={deleteProduct}
          />
          <ProductGroupSection
            title="Другие бренды"
            groupType="others"
            products={otherProducts}
            onToggleVisible={toggleVisible}
            onToggleInStock={toggleInStock}
            onMove={(id, dir) => moveProduct(otherProducts, id, dir)}
            onEdit={(p) => setFormTarget(p)}
            onAdd={(groupType) => setFormTarget({ group_type: groupType })}
            onDelete={deleteProduct}
          />
        </>
      )}

            {formTarget && (
        <AdminEditForm
          product={formTarget}
          existingCategories={existingCategories}
          onClose={() => setFormTarget(null)}
          onSaved={() => {
            setFormTarget(null);
            loadProducts();
          }}
        />
            )}

    </>
  );
};


// ─────────────────────────────────────────────
// ADMIN — секция постов блога
// ─────────────────────────────────────────────

const BlogPostSection = ({
  posts,
  onToggleVisible,
  onEdit,
  onAdd,
  onDelete,
  onMove,
}: {
  posts: BlogPostRecord[];
  onToggleVisible: (id: number, visible: boolean) => void;
  onEdit: (p: BlogPostRecord) => void;
  onAdd: () => void;
  onDelete: (id: number, title: string) => void;
  onMove: (id: number, direction: 'up' | 'down') => void;
}) => (
  <div style={{ marginBottom: 32 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
      <h2 style={{ fontSize: 17, fontWeight: 600, margin: 0 }}>
        Посты блога{' '}
        <span style={{ color: '#999', fontWeight: 400, fontSize: 14 }}>({posts.length})</span>
      </h2>
      <button
        onClick={onAdd}
        style={{ padding: '6px 14px', fontSize: 13, background: '#5C6B5E', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer' }}
      >
        + Добавить пост
      </button>
    </div>

    {posts.length === 0 ? (
      <p style={{ color: '#999', fontSize: 13, padding: '12px 0' }}>Пока нет постов</p>
    ) : (
      <div style={{ border: '1px solid #e5e5e5', borderRadius: 6, overflow: 'hidden' }}>
        {posts.map((p, i) => (
          <div
            key={p.id}
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 10,
              padding: 12,
              borderBottom: i < posts.length - 1 ? '1px solid #eee' : 'none',
              background: p.visible ? '#fff' : '#fafafa',
              opacity: p.visible ? 1 : 0.55,
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2, flexShrink: 0 }}>
              <button
                onClick={() => onMove(p.id, 'up')}
                disabled={i === 0}
                style={{ width: 22, height: 18, fontSize: 11, background: i === 0 ? '#f5f5f5' : '#eee', border: 'none', borderRadius: 3, cursor: i === 0 ? 'default' : 'pointer', color: i === 0 ? '#ccc' : '#555', lineHeight: 1 }}
              >
                ▲
              </button>
              <button
                onClick={() => onMove(p.id, 'down')}
                disabled={i === posts.length - 1}
                style={{ width: 22, height: 18, fontSize: 11, background: i === posts.length - 1 ? '#f5f5f5' : '#eee', border: 'none', borderRadius: 3, cursor: i === posts.length - 1 ? 'default' : 'pointer', color: i === posts.length - 1 ? '#ccc' : '#555', lineHeight: 1 }}
              >
                ▼
              </button>
            </div>

            <img
              src={p.images?.[0] || ''}
              alt={p.title}
              style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 4, flexShrink: 0, background: '#f0f0f0' }}
            />

            <div style={{ flex: '1 1 180px', minWidth: 140 }}>
              <div style={{ fontWeight: 500, fontSize: 14 }}>{p.title}</div>
              <div style={{ fontSize: 12, color: '#888' }}>{p.category}</div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                <input
                  type="checkbox"
                  checked={p.visible}
                  onChange={() => onToggleVisible(p.id, p.visible)}
                />
                {p.visible ? 'Показывается' : 'Скрыт'}
              </label>
              <button
                onClick={() => onEdit(p)}
                style={{ padding: '6px 12px', fontSize: 13, background: '#5C6B5E', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', whiteSpace: 'nowrap' }}
              >
                Редактировать
              </button>
              <button
                onClick={() => onDelete(p.id, p.title)}
                style={{ padding: '6px 12px', fontSize: 13, background: '#fff', color: '#dc2626', border: '1px solid #dc2626', borderRadius: 4, cursor: 'pointer', whiteSpace: 'nowrap' }}
              >
                Удалить
              </button>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);

const AdminBlogList = ({ session, onLogout }: { session: Session; onLogout: () => void }) => {
  const [posts, setPosts] = useState<BlogPostRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formTarget, setFormTarget] = useState<Partial<BlogPostRecord> | null>(null);

  const loadPosts = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('blog_posts')
      .select('*')
      .order('sort_order', { ascending: true, nullsFirst: false })
      .order('id', { ascending: true });

    if (error) {
      setError('Не удалось загрузить посты: ' + error.message);
    } else {
      setPosts(data || []);
      setError('');
    }
    setLoading(false);
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const deletePost = async (id: number, title: string) => {
    const confirmed = window.confirm(`Удалить пост «${title}»? Это действие нельзя отменить.`);
    if (!confirmed) return;

    const prevPosts = posts;
    setPosts(prev => prev.filter(p => p.id !== id));

    const { error } = await supabase.from('blog_posts').delete().eq('id', id);
    if (error) {
      alert('Не удалось удалить пост: ' + error.message);
      setPosts(prevPosts);
    }
  };

  const toggleVisible = async (id: number, currentVisible: boolean) => {
    setPosts(prev => prev.map(p => p.id === id ? { ...p, visible: !currentVisible } : p));
    const { error } = await supabase.from('blog_posts').update({ visible: !currentVisible }).eq('id', id);
    if (error) {
      alert('Не удалось изменить видимость: ' + error.message);
      loadPosts();
    }
  };

  const movePost = async (id: number, direction: 'up' | 'down') => {
    const idx = posts.findIndex(p => p.id === id);
    if (idx === -1) return;
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= posts.length) return;

    const a = posts[idx];
    const b = posts[swapIdx];
    const aOrder = a.sort_order ?? a.id;
    const bOrder = b.sort_order ?? b.id;

    await supabase.from('blog_posts').update({ sort_order: bOrder }).eq('id', a.id);
    await supabase.from('blog_posts').update({ sort_order: aOrder }).eq('id', b.id);
    await loadPosts();
  };

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 600, margin: 0 }}>Блог</h1>
          <p style={{ fontSize: 13, color: '#888', margin: '4px 0 0' }}>{session.user.email}</p>
        </div>
        <button
          onClick={onLogout}
          style={{ padding: '8px 16px', background: '#eee', border: 'none', borderRadius: 4, cursor: 'pointer' }}
        >
          Выйти
        </button>
      </div>

      {loading && <p>Загрузка...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}

      {!loading && !error && (
        <BlogPostSection
          posts={posts}
          onToggleVisible={toggleVisible}
          onMove={movePost}
          onEdit={(p) => setFormTarget(p)}
          onAdd={() => setFormTarget({})}
          onDelete={deletePost}
        />
      )}

            {formTarget && (
        <AdminBlogForm
          post={formTarget.id ? formTarget : null}
          onClose={() => setFormTarget(null)}
          onSaved={() => { setFormTarget(null); loadPosts(); }}
        />
      )}
    </>
  );
};

// ─────────────────────────────────────────────
// ADMIN — форма добавления/редактирования поста блога
// ─────────────────────────────────────────────

const CATEGORY_OPTIONS_BLOG = ['Новости', 'Работы', 'Советы', 'Акции'];

const AdminBlogForm = ({ post, onClose, onSaved }: { post: Partial<BlogPostRecord> | null; onClose: () => void; onSaved: () => void }) => {
  const [form, setForm] = useState({
    title: post?.title || '',
    hook_text: post?.hook_text || '',
    content: post?.content || '',
    category: post?.category || CATEGORY_OPTIONS_BLOG[0],
    visible: post?.visible ?? true,
  });
  const [images, setImages] = useState<string[]>(post?.images || []);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const handleChange = (field: string, value: string | boolean) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const uploadImage = async (file: File): Promise<string | null> => {
    const safeName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, '');
    const path = `${Date.now()}-${Math.random().toString(36).slice(2)}-${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from('blog-images')
      .upload(path, file);

    if (uploadError) {
      setSaveError('Не удалось загрузить фото: ' + uploadError.message);
      return null;
    }

    const { data } = supabase.storage.from('blog-images').getPublicUrl(path);
    return data.publicUrl;
  };

  const handleAddImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (images.length >= 4) {
      setSaveError('Максимум 4 фото на пост.');
      return;
    }
    setUploading(true);
    setSaveError('');
    const url = await uploadImage(file);
    if (url) setImages(prev => [...prev, url]);
    setUploading(false);
    e.target.value = '';
  };

  const removeImage = (idx: number) => {
    setImages(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSave = async () => {
    if (!form.title.trim()) {
      setSaveError('Укажите заголовок поста.');
      return;
    }
    setSaving(true);
    setSaveError('');

    const payload = {
      title: form.title,
      hook_text: form.hook_text,
      content: form.content,
      category: form.category,
      visible: form.visible,
      images,
    };

    const { error } = post
      ? await supabase.from('blog_posts').update(payload).eq('id', post!.id!)
      : await supabase.from('blog_posts').insert({ ...payload, sort_order: Date.now() });

    setSaving(false);

    if (error) {
      setSaveError('Не удалось сохранить: ' + error.message);
      return;
    }
    onSaved();
  };

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: 8, border: '1px solid #ccc', borderRadius: 4, boxSizing: 'border-box', fontSize: 14, fontFamily: 'inherit',
  };
  const labelStyle: React.CSSProperties = { display: 'block', marginBottom: 4, fontSize: 13, fontWeight: 500, color: '#444' };
  const fieldWrap: React.CSSProperties = { marginBottom: 14 };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: 16, overflowY: 'auto' }} onClick={onClose}>
      <div style={{ background: '#fff', borderRadius: 8, padding: 24, width: 560, maxWidth: '100%', maxHeight: '90vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
        <h2 style={{ fontSize: 18, fontWeight: 600, marginTop: 0, marginBottom: 18 }}>
          {post ? 'Редактировать пост' : 'Новый пост'}
        </h2>

        <div style={fieldWrap}>
          <label style={labelStyle}>Заголовок</label>
          <input style={inputStyle} value={form.title} onChange={e => handleChange('title', e.target.value)} />
        </div>

        <div style={fieldWrap}>
          <label style={labelStyle}>Короткая затравка (для карточки-превью)</label>
          <textarea style={{ ...inputStyle, minHeight: 50 }} value={form.hook_text} onChange={e => handleChange('hook_text', e.target.value)} />
        </div>

        <div style={fieldWrap}>
          <label style={labelStyle}>Полный текст поста</label>
          <textarea style={{ ...inputStyle, minHeight: 140 }} value={form.content} onChange={e => handleChange('content', e.target.value)} />
        </div>

        <div style={fieldWrap}>
          <label style={labelStyle}>Категория</label>
          <select style={inputStyle} value={form.category} onChange={e => handleChange('category', e.target.value)}>
            {CATEGORY_OPTIONS_BLOG.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div style={fieldWrap}>
          <label style={labelStyle}>Фото (до 4 штук)</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
            {images.map((url, idx) => (
              <div key={idx} style={{ position: 'relative', width: 70, height: 70 }}>
                <img src={url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 4 }} />
                <button
                  onClick={() => removeImage(idx)}
                  style={{ position: 'absolute', top: -6, right: -6, width: 20, height: 20, borderRadius: '50%', background: '#dc2626', color: '#fff', border: 'none', cursor: 'pointer', fontSize: 12, lineHeight: 1 }}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
          {images.length < 4 && (
            <div>
              <input type="file" accept="image/*" onChange={handleAddImage} disabled={uploading} />
              {uploading && <span style={{ fontSize: 12, color: '#888', marginLeft: 8 }}>Загрузка...</span>}
            </div>
          )}
        </div>

        <div style={{ ...fieldWrap, display: 'flex', alignItems: 'center', gap: 8 }}>
          <input
            type="checkbox"
            id="blog-visible"
            checked={form.visible}
            onChange={e => handleChange('visible', e.target.checked)}
          />
          <label htmlFor="blog-visible" style={{ fontSize: 13, cursor: 'pointer' }}>Показывать на сайте</label>
        </div>

        {saveError && <p style={{ color: 'red', fontSize: 13, marginBottom: 12 }}>{saveError}</p>}

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
          <button onClick={onClose} style={{ padding: '8px 16px', background: '#eee', border: 'none', borderRadius: 4, cursor: 'pointer' }}>Отмена</button>
          <button
            onClick={handleSave}
            disabled={saving || uploading}
            style={{ padding: '8px 16px', background: '#5C6B5E', color: '#fff', border: 'none', borderRadius: 4, cursor: saving ? 'default' : 'pointer', opacity: saving ? 0.6 : 1 }}
          >
            {saving ? 'Сохранение...' : 'Сохранить'}
          </button>
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────
// ADMIN — форма добавления/редактирования товара
// ─────────────────────────────────────────────

const CATEGORY_OPTIONS = ['Аксессуары', 'Браслетики', 'Дополнительно', 'Шампуни', 'Маски и бальзамы', 'Спреи и стайлинг', 'Масла и уход', 'Косметички'];
const BENEFIT_OPTIONS = [
  // Общие
  'Профессиональное качество',
  'Рекомендовано мастером',
  'Проверено временем',
  'Подходит для ежедневного использования',
  'Длительный эффект',
  'Заметный результат с первого применения',
  'Экономичный расход',

  // Уход за волосами
  'Бережный уход за волосами',
  'Интенсивное увлажнение',
  'Глубокое питание',
  'Восстанавливает повреждённые волосы',
  'Укрепляет волосы',
  'Помогает сохранить здоровье волос',
  'Смягчает волосы',
  'Делает волосы более плотными',
  'Повышает эластичность волос',
  'Придаёт гладкость',
  'Придаёт блеск',
  'Устраняет пушистость',
  'Облегчает расчёсывание',
  'Снижает ломкость волос',
  'Помогает защитить кончики',

  // Объём и лёгкость
  'Придаёт объём у корней',
  'Создаёт визуальную плотность волос',
  'Не утяжеляет волосы',
  'Сохраняет естественную лёгкость волос',
  'Подходит для тонких волос',

  // Окрашенные волосы
  'Защита цвета окрашенных волос',
  'Помогает сохранить яркость цвета',
  'Подходит для окрашенных волос',
  'Подходит для осветлённых волос',

  // Термозащита и укладка
  'Защита от термического воздействия',
  'Помогает защитить волосы при укладке',
  'Облегчает укладку',
  'Помогает сохранить форму укладки',
  'Фиксация без утяжеления',
  'Не склеивает волосы',
  'Защита от влажности',
  'Контроль пушистости',
  'Сохраняет естественное движение волос',

  // Формула
  'Натуральные компоненты',
  'Без сульфатов',
  'Без парабенов',
  'Без силиконов',
  'Веганский состав',
  'Не тестируется на животных',
  'Быстро впитывается',
  'Лёгкая текстура',

  // Для разных потребностей
  'Подходит для сухих волос',
  'Подходит для повреждённых волос',
  'Подходит для пористых волос',
  'Подходит для тонких волос',
  'Подходит для ослабленных волос',
  'Подходит для непослушных волос',
  'Подходит для натуральных волос',
  'Подходит для кудрявых волос',

  // Комфорт
  'Не оставляет ощущения тяжести',
  'Не оставляет липкости',
  'Легко смывается',
  'Приятная текстура',
  'Приятный аромат',

  // Мыло и аксессуары
  'Ручная работа',
  'Изготовлено небольшими партиями',
  'Ограниченная партия',
  'Индивидуальное оформление',
  'Подарочная упаковка',
  'Подходит в качестве подарка',
  'Компактный формат для путешествий',

  // Дополнительные — только если это действительно подтверждено для товара
  'Гипоаллергенный состав',
  'Дерматологически протестировано',
];

type VolumeRow = { label: string; price: number | string };
type ColorRow = { label: string; image: string; composition?: string };

const AdminEditForm = ({ product, existingCategories, onClose, onSaved }: { product: Partial<ProductRecord> | null; existingCategories: string[]; onClose: () => void; onSaved: () => void }) => {
  const isCreating = !product?.id;

    const [form, setForm] = useState({
  name: product?.name || '',
  price: product?.price || 0,
  old_price: product?.old_price ?? '',
    category: product?.category || (product?.group_type === 'bracelets' ? 'Браслетики' : CATEGORY_OPTIONS[0]),
  group_type: product?.group_type || 'mine',
  description: product?.description || '',
  marketing: product?.marketing || '',
  usage_text: product?.usage_text || '',
  composition: product?.composition || '',
  image_url: product?.image_url || '',
  benefits: (product?.benefits || []) as string[],
  in_stock: product?.in_stock ?? true,
});
const [volumes, setVolumes] = useState<VolumeRow[]>(product?.volumes || []);
const [colors, setColors] = useState<ColorRow[]>(product?.colors || []);
const [customBenefit, setCustomBenefit] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadingColorIndex, setUploadingColorIndex] = useState<number | null>(null);
  const [saveError, setSaveError] = useState('');

    const handleChange = (field: string, value: string | number | boolean) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const toggleBenefit = (benefit: string) => {
    setForm(prev => ({
      ...prev,
      benefits: prev.benefits.includes(benefit)
        ? prev.benefits.filter(b => b !== benefit)
        : [...prev.benefits, benefit],
    }));
  };

  const addCustomBenefit = () => {
    const trimmed = customBenefit.trim();
    if (!trimmed || form.benefits.includes(trimmed)) return;
    setForm(prev => ({ ...prev, benefits: [...prev.benefits, trimmed] }));
    setCustomBenefit('');
  };

  const removeBenefit = (benefit: string) => {
    setForm(prev => ({ ...prev, benefits: prev.benefits.filter(b => b !== benefit) }));
  };

    const uploadImage = async (file: File): Promise<string | null> => {
    const safeName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, '');
    const path = `${Date.now()}-${Math.random().toString(36).slice(2)}-${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from('product-images')
      .upload(path, file);

    if (uploadError) {
      setSaveError('Не удалось загрузить фото: ' + uploadError.message);
      return null;
    }

    const { data } = supabase.storage.from('product-images').getPublicUrl(path);
    return data.publicUrl;
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setSaveError('');
    const url = await uploadImage(file);
    if (url) handleChange('image_url', url);
    setUploading(false);
  };

  // ── Объёмы ──
  const addVolume = () => setVolumes(prev => [...prev, { label: '', price: '' }]);
  const removeVolume = (i: number) => setVolumes(prev => prev.filter((_, idx) => idx !== i));
  const updateVolume = (i: number, field: 'label' | 'price', value: string) => {
    setVolumes(prev => prev.map((v, idx) => idx === i ? { ...v, [field]: value } : v));
  };

  // ── Цвета ──
  const addColor = () => setColors(prev => [...prev, { label: '', image: '', composition: '' }]);
  const removeColor = (i: number) => setColors(prev => prev.filter((_, idx) => idx !== i));
  const updateColor = (i: number, field: 'label' | 'composition', value: string) => {
    setColors(prev => prev.map((c, idx) => idx === i ? { ...c, [field]: value } : c));
  };
    const handleColorFileSelect = async (i: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingColorIndex(i);
    setSaveError('');
    const url = await uploadImage(file);
    if (url) setColors(prev => prev.map((c, idx) => idx === i ? { ...c, image: url } : c));
    setUploadingColorIndex(null);
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveError('');

                const cleanVolumes = volumes
      .filter(v => v.label.trim() && v.price !== '')
      .map(v => ({ label: v.label.trim(), price: Number(v.price) }));

    const cleanColors = colors
      .filter(c => c.label.trim())
      .map(c => ({ label: c.label.trim(), image: c.image, composition: c.composition?.trim() || undefined }));

        const payload = {
  name: form.name,
  price: Number(form.price),
  old_price: form.old_price === '' ? null : Number(form.old_price),
  category: form.category,
  group_type: form.group_type,
  description: form.description,
  marketing: form.marketing,
  usage_text: form.usage_text,
  composition: form.composition,
  image_url: form.image_url,
  benefits: form.benefits,
  in_stock: form.in_stock,
  volumes: cleanVolumes.length > 0 ? cleanVolumes : null,
  colors: cleanColors.length > 0 ? cleanColors : null,
};

    const { error } = isCreating
      ? await supabase.from('products').insert({ ...payload, visible: true, sort_order: Date.now() })
      : await supabase.from('products').update(payload).eq('id', product!.id!);

    setSaving(false);

    if (error) {
      setSaveError('Не удалось сохранить: ' + error.message);
    } else {
      onSaved();
    }
  };

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: 8, border: '1px solid #ccc', borderRadius: 4, boxSizing: 'border-box', fontSize: 14, fontFamily: 'inherit',
  };
  const labelStyle: React.CSSProperties = { display: 'block', marginBottom: 4, fontSize: 13, fontWeight: 500, color: '#444' };
  const fieldWrap: React.CSSProperties = { marginBottom: 14 };

  return (
    <div
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: 16 }}
      onClick={onClose}
    >
      <div
        style={{ background: '#fff', borderRadius: 8, padding: 24, width: 480, maxHeight: '90vh', overflowY: 'auto', fontFamily: 'sans-serif' }}
        onClick={e => e.stopPropagation()}
      >
        <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 20 }}>
          {isCreating ? 'Новый товар' : 'Редактировать товар'}
        </h2>

        <div style={fieldWrap}>
          <label style={labelStyle}>Фото</label>
          {form.image_url && (
            <img src={form.image_url} alt="" style={{ width: '100%', height: 160, objectFit: 'cover', borderRadius: 4, marginBottom: 8, background: '#f0f0f0' }} />
          )}
          <input
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            disabled={uploading}
            style={{ fontSize: 13 }}
          />
          {uploading && <p style={{ fontSize: 12, color: '#888', marginTop: 4 }}>Загружаем фото...</p>}
        </div>

        <div style={fieldWrap}>
          <label style={labelStyle}>Название</label>
          <input style={inputStyle} value={form.name} onChange={e => handleChange('name', e.target.value)} />
        </div>

                <div style={{ display: 'flex', gap: 12, marginBottom: 14 }}>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>Цена (₽)</label>
            <input type="number" style={inputStyle} value={form.price} onChange={e => handleChange('price', e.target.value)} />
          </div>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>Старая цена (₽, для скидки)</label>
            <input type="number" placeholder="—" style={inputStyle} value={form.old_price} onChange={e => handleChange('old_price', e.target.value)} />
          </div>
        </div>

                                <div style={{ display: 'flex', gap: 12, marginBottom: 14 }}>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>Группа</label>
            <select style={inputStyle} value={form.group_type} onChange={e => handleChange('group_type', e.target.value)}>
                            <option value="mine">Своя косметика</option>
              <option value="bracelets">Браслетики</option>
              <option value="others">Другие бренды</option>
            </select>
          </div>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>Категория</label>
            <select
              style={{ ...inputStyle, marginBottom: 6 }}
              value={Array.from(new Set([...CATEGORY_OPTIONS, ...existingCategories])).includes(form.category) ? form.category : ''}
              onChange={e => { if (e.target.value) handleChange('category', e.target.value); }}
            >
              <option value="">— выбрать из списка —</option>
              {Array.from(new Set([...CATEGORY_OPTIONS, ...existingCategories])).map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <input
              style={inputStyle}
              value={form.category}
              onChange={e => handleChange('category', e.target.value)}
              placeholder="...или введите свою категорию"
            />
          </div>
        </div>

        <div style={fieldWrap}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13, fontWeight: 500, color: '#444' }}>
            <input
              type="checkbox"
              checked={form.in_stock}
              onChange={e => handleChange('in_stock', e.target.checked)}
            />
            В наличии
          </label>
        </div>


        <div style={fieldWrap}>
          <label style={labelStyle}>Короткое описание (на карточке)</label>
          <input style={inputStyle} value={form.description} onChange={e => handleChange('description', e.target.value)} />
        </div>

        <div style={fieldWrap}>
          <label style={labelStyle}>Развёрнутое описание (в карточке товара)</label>
          <textarea style={{ ...inputStyle, minHeight: 60 }} value={form.marketing} onChange={e => handleChange('marketing', e.target.value)} />
        </div>

        <div style={fieldWrap}>
          <label style={labelStyle}>Способ применения</label>
          <textarea style={{ ...inputStyle, minHeight: 60 }} value={form.usage_text} onChange={e => handleChange('usage_text', e.target.value)} />
        </div>

                <div style={fieldWrap}>
          <label style={labelStyle}>Состав</label>
          <textarea style={{ ...inputStyle, minHeight: 60 }} value={form.composition} onChange={e => handleChange('composition', e.target.value)} />
        </div>

        <div style={fieldWrap}>
          <label style={labelStyle}>Преимущества</label>
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 7,
            padding: 10,
            border: '1px solid #e5e5e5',
            borderRadius: 6,
            background: '#fafafa',
            maxHeight: 230,
            overflowY: 'auto'
          }}>
            {BENEFIT_OPTIONS.map(benefit => {
              const selected = form.benefits.includes(benefit);
              return (
                <button
                  key={benefit}
                  type="button"
                  onClick={() => toggleBenefit(benefit)}
                  style={{
                    padding: '6px 10px',
                    borderRadius: 999,
                    border: selected ? '1px solid #5C6B5E' : '1px solid #d9d9d9',
                    background: selected ? 'rgba(92,107,94,0.10)' : '#fff',
                    color: selected ? '#5C6B5E' : '#555',
                    fontSize: 12,
                    cursor: 'pointer',
                    lineHeight: 1.2
                  }}
                >
                  {benefit}
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            <input
              style={{ ...inputStyle, flex: 1 }}
              placeholder="Своё преимущество"
              value={customBenefit}
              onChange={e => setCustomBenefit(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addCustomBenefit();
                }
              }}
            />
            <button
              type="button"
              onClick={addCustomBenefit}
              style={{ padding: '8px 12px', background: '#eee', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}
            >
              + Добавить
            </button>
          </div>

          {form.benefits.length > 0 && (
            <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {form.benefits.map((benefit: string) => (
                <button
                  key={benefit}
                  type="button"
                  onClick={() => removeBenefit(benefit)}
                  title="Удалить преимущество"
                  style={{
                    padding: '5px 9px',
                    borderRadius: 999,
                    border: '1px solid #5C6B5E',
                    background: '#5C6B5E',
                    color: '#fff',
                    fontSize: 12,
                    cursor: 'pointer'
                  }}
                >
                  {benefit} ×
                </button>
              ))}
            </div>
          )}
          <p style={{ fontSize: 11, color: '#888', marginTop: 6, marginBottom: 0 }}>
            Нажмите на варианты выше, чтобы выбрать преимущества для этого товара.
          </p>
        </div>

        <div style={fieldWrap}>
          <label style={labelStyle}>Варианты объёма (необязательно)</label>
          {volumes.map((v, i) => (
            <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
              <input
                style={{ ...inputStyle, flex: 2 }}
                placeholder="Например: 150мл"
                value={v.label}
                onChange={e => updateVolume(i, 'label', e.target.value)}
              />
              <input
                type="number"
                style={{ ...inputStyle, flex: 1 }}
                placeholder="Цена"
                value={v.price}
                onChange={e => updateVolume(i, 'price', e.target.value)}
              />
              <button onClick={() => removeVolume(i)} style={{ padding: '6px 10px', fontSize: 12, background: '#eee', border: 'none', borderRadius: 4, cursor: 'pointer', color: '#c0392b' }}>✕</button>
            </div>
          ))}
          <button onClick={addVolume} style={{ padding: '6px 10px', fontSize: 12, background: '#eee', border: 'none', borderRadius: 4, cursor: 'pointer' }}>+ Добавить объём</button>
          {volumes.length > 0 && (
            <p style={{ fontSize: 11, color: '#888', marginTop: 6 }}>
              Если добавлен хотя бы один объём, на карточке товара появится кнопка «Выбрать объём» вместо обычной цены.
            </p>
          )}
        </div>

        <div style={fieldWrap}>
          <label style={labelStyle}>Варианты цвета (необязательно)</label>
          {colors.map((c, i) => (
            <div key={i} style={{ border: '1px solid #eee', borderRadius: 6, padding: 10, marginBottom: 8 }}>
              <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                <input
                  style={{ ...inputStyle, flex: 1 }}
                  placeholder="Название цвета (напр. Серая)"
                  value={c.label}
                  onChange={e => updateColor(i, 'label', e.target.value)}
                />
                <button onClick={() => removeColor(i)} style={{ padding: '6px 10px', fontSize: 12, background: '#eee', border: 'none', borderRadius: 4, cursor: 'pointer', color: '#c0392b' }}>✕</button>
              </div>
              {c.image && (
                <img src={c.image} alt="" style={{ width: '100%', height: 100, objectFit: 'cover', borderRadius: 4, marginBottom: 6, background: '#f0f0f0' }} />
              )}
              <input
                type="file"
                accept="image/*"
                onChange={e => handleColorFileSelect(i, e)}
                disabled={uploadingColorIndex === i}
                style={{ fontSize: 12, marginBottom: 6 }}
              />
              {uploadingColorIndex === i && <p style={{ fontSize: 11, color: '#888', marginBottom: 6 }}>Загружаем фото...</p>}
              <input
                style={inputStyle}
                placeholder="Состав для этого цвета (необязательно)"
                value={c.composition || ''}
                onChange={e => updateColor(i, 'composition', e.target.value)}
              />
            </div>
          ))}
          <button onClick={addColor} style={{ padding: '6px 10px', fontSize: 12, background: '#eee', border: 'none', borderRadius: 4, cursor: 'pointer' }}>+ Добавить цвет</button>
          {colors.length > 0 && (
            <p style={{ fontSize: 11, color: '#888', marginTop: 6 }}>
              Если добавлен хотя бы один цвет, на карточке товара появится кнопка «Выбрать цвет».
            </p>
          )}
        </div>

        {saveError && <p style={{ color: 'red', fontSize: 13, marginBottom: 12 }}>{saveError}</p>}

        <div style={{ display: 'flex', gap: 8, marginTop: 20 }}>
          <button
            onClick={onClose}
            style={{ flex: 1, padding: 10, background: '#eee', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 14 }}
          >
            Отмена
          </button>
                    <button
            onClick={handleSave}
            disabled={saving || uploading || uploadingColorIndex !== null}
            style={{ flex: 1, padding: 10, background: '#5C6B5E', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 14 }}
          >
            {saving ? 'Сохраняем...' : isCreating ? 'Создать' : 'Сохранить'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminPage;