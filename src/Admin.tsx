import { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';

// ─────────────────────────────────────────────
// ADMIN — вход
// ─────────────────────────────────────────────

const AdminPage = () => {
  const [session, setSession] = useState<any>(null);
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

  return <AdminProductList session={session} onLogout={handleLogout} />;
};

// ─────────────────────────────────────────────
// ADMIN — список товаров
// ─────────────────────────────────────────────

const AdminProductList = ({ session, onLogout }: { session: any; onLogout: () => void }) => {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formTarget, setFormTarget] = useState<any>(null);

  const loadProducts = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('id', { ascending: true });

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

      return (
    <div style={{ minHeight: '100vh', fontFamily: 'sans-serif', display: 'flex', justifyContent: 'center' }}>
    <style>{`
      .admin-product-row {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .admin-product-info {
        display: flex;
        align-items: center;
        gap: 12px;
        flex: 1 1 auto;
        min-width: 0;
      }
      .admin-product-controls {
        display: flex;
        align-items: center;
        gap: 12px;
        flex-shrink: 0;
      }
      @media (max-width: 520px) {
        .admin-product-row {
          flex-wrap: wrap;
          align-items: flex-start;
        }
        .admin-product-info {
          flex-basis: 100%;
        }
        .admin-product-controls {
          flex-basis: 100%;
          justify-content: space-between;
          padding-left: 60px;
        }
      }
    `}</style>
    <div style={{ width: '100%', maxWidth: 1000, padding: 24, boxSizing: 'border-box' }}>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 600, margin: 0 }}>Товары</h1>
          <p style={{ fontSize: 13, color: '#888', margin: '4px 0 0' }}>{session.user.email}</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            onClick={() => setFormTarget('new')}
            style={{ padding: '8px 16px', background: '#5C6B5E', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer' }}
          >
            + Добавить товар
          </button>
          <button
            onClick={onLogout}
            style={{ padding: '8px 16px', background: '#eee', border: 'none', borderRadius: 4, cursor: 'pointer' }}
          >
            Выйти
          </button>
        </div>
      </div>

      {loading && <p>Загрузка...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}

      {!loading && !error && (
        <div style={{ border: '1px solid #e5e5e5', borderRadius: 6, overflow: 'hidden' }}>
                    {products.map((p, i) => (
            <div
              key={p.id}
              className="admin-product-row"
              style={{
                padding: 12,
                borderBottom: i < products.length - 1 ? '1px solid #eee' : 'none',
                background: p.visible ? '#fff' : '#fafafa',
                opacity: p.visible ? 1 : 0.55,
              }}
            >
              <div className="admin-product-info">
                <img
                  src={p.image_url}
                  alt={p.name}
                  style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 4, flexShrink: 0, background: '#f0f0f0' }}
                />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 500, fontSize: 14 }}>{p.name}</div>
                  <div style={{ fontSize: 12, color: '#888' }}>{p.category} · {p.price}₽ · {p.group_type === 'mine' ? 'Своя косметика' : 'Другие бренды'}</div>
                </div>
              </div>
              <div className="admin-product-controls">
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                  <input
                    type="checkbox"
                    checked={p.visible}
                    onChange={() => toggleVisible(p.id, p.visible)}
                  />
                  {p.visible ? 'Показывается' : 'Скрыт'}
                </label>
                <button
                  onClick={() => setFormTarget(p)}
                  style={{ padding: '6px 12px', fontSize: 13, background: '#5C6B5E', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', whiteSpace: 'nowrap' }}
                >
                  Редактировать
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {formTarget && (
        <AdminEditForm
          product={formTarget === 'new' ? null : formTarget}
          onClose={() => setFormTarget(null)}
          onSaved={() => {
            setFormTarget(null);
            loadProducts();
          }}
        />
      )}

    </div>
    </div>
  );
};

// ─────────────────────────────────────────────
// ADMIN — форма добавления/редактирования товара
// ─────────────────────────────────────────────

const CATEGORY_OPTIONS = ['Аксессуары', 'Дополнительно', 'Шампуни', 'Маски и бальзамы', 'Спреи и стайлинг', 'Масла и уход', 'Наборы'];

const AdminEditForm = ({ product, onClose, onSaved }: { product: any | null; onClose: () => void; onSaved: () => void }) => {
  const isCreating = !product;

  const [form, setForm] = useState({
    name: product?.name || '',
    price: product?.price || 0,
    category: product?.category || CATEGORY_OPTIONS[0],
    group_type: product?.group_type || 'mine',
    description: product?.description || '',
    marketing: product?.marketing || '',
    usage_text: product?.usage_text || '',
    composition: product?.composition || '',
    image_url: product?.image_url || '',
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saveError, setSaveError] = useState('');

  const handleChange = (field: string, value: string | number) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setSaveError('');

    const safeName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, '');
    const path = `${Date.now()}-${Math.random().toString(36).slice(2)}-${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from('product-images')
      .upload(path, file);

    if (uploadError) {
      setSaveError('Не удалось загрузить фото: ' + uploadError.message);
      setUploading(false);
      return;
    }

    const { data } = supabase.storage.from('product-images').getPublicUrl(path);
    handleChange('image_url', data.publicUrl);
    setUploading(false);
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveError('');

    const payload = {
      name: form.name,
      price: Number(form.price),
      category: form.category,
      group_type: form.group_type,
      description: form.description,
      marketing: form.marketing,
      usage_text: form.usage_text,
      composition: form.composition,
      image_url: form.image_url,
    };

    const { error } = isCreating
      ? await supabase.from('products').insert({ ...payload, visible: true })
      : await supabase.from('products').update(payload).eq('id', product.id);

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
            <label style={labelStyle}>Группа</label>
            <select style={inputStyle} value={form.group_type} onChange={e => handleChange('group_type', e.target.value)}>
              <option value="mine">Своя косметика</option>
              <option value="others">Другие бренды</option>
            </select>
          </div>
        </div>

        <div style={fieldWrap}>
          <label style={labelStyle}>Категория</label>
          <select style={inputStyle} value={form.category} onChange={e => handleChange('category', e.target.value)}>
            {CATEGORY_OPTIONS.map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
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
            disabled={saving || uploading}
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