
import React, { useState, useMemo, useEffect } from 'react';
import { Header } from './components/Header';
import { ProductCard } from './components/ProductCard';
import { MOCK_PRODUCTS, CATEGORIES } from './constants';
import { Product, Category } from './types';
import { searchProductsWithAI } from './geminiService';
import { 
  Plus, X, Share2, Check, Smartphone, Copy, 
  AlertCircle, Globe, Zap, Info, ExternalLink, 
  CloudCheck, RefreshCw, Download, Github, 
  Server, Layout, CheckCircle2, ChevronRight
} from 'lucide-react';

// Утилита для кодирования данных в URL (Base64 + Unicode)
const URLStorage = {
  encode: (data: any) => {
    try {
      const json = JSON.stringify(data);
      return btoa(encodeURIComponent(json).replace(/%([0-9A-F]{2})/g, (match, p1) => {
        return String.fromCharCode(parseInt(p1, 16));
      }));
    } catch (e) {
      return '';
    }
  },
  decode: (hash: string) => {
    try {
      const base64 = hash.replace(/^#/, '');
      if (!base64) return null;
      const decoded = decodeURIComponent(Array.prototype.map.call(atob(base64), (c) => {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      return JSON.parse(decoded);
    } catch (e) {
      return null;
    }
  },
  getCurrentUrl: () => {
    // Формируем чистую ссылку, учитывая возможный подпуть (например, на GitHub Pages)
    const url = new URL(window.location.href);
    return url.origin + url.pathname + url.hash;
  }
};

const App: React.FC = () => {
  const [products, setProducts] = useState<Product[]>(() => {
    const fromUrl = URLStorage.decode(window.location.hash);
    if (fromUrl && Array.isArray(fromUrl)) return fromUrl;
    
    const saved = localStorage.getItem('smart_catalog_v7');
    return saved ? JSON.parse(saved) : MOCK_PRODUCTS;
  });

  const [isAdmin, setIsAdmin] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showGithubGuide, setShowGithubGuide] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAiSearching, setIsAiSearching] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isLinkCopied, setIsLinkCopied] = useState(false);

  useEffect(() => {
    localStorage.setItem('smart_catalog_v7', JSON.stringify(products));
  }, [products]);

  // Синхронизация при изменении хэша (кнопки "Назад/Вперед")
  useEffect(() => {
    const sync = () => {
      const data = URLStorage.decode(window.location.hash);
      if (data) setProducts(data);
    };
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  const isHashOutdated = useMemo(() => {
    const currentHash = window.location.hash.replace('#', '');
    return currentHash !== URLStorage.encode(products);
  }, [products]);

  const filteredProducts = useMemo(() => {
    let result = products;
    if (selectedCategory !== 'all') {
      result = result.filter(p => p.category === selectedCategory);
    }
    if (searchQuery && !isAiSearching) {
      const q = searchQuery.toLowerCase();
      result = result.filter(p => p.name.toLowerCase().includes(q));
    }
    return result;
  }, [products, selectedCategory, searchQuery, isAiSearching]);

  const updateUrlHash = () => {
    window.location.hash = URLStorage.encode(products);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(URLStorage.getCurrentUrl()).then(() => {
      setIsLinkCopied(true);
      setTimeout(() => setIsLinkCopied(false), 2000);
    });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col selection:bg-indigo-100">
      <Header 
        onSearch={(q) => { setSearchQuery(q); setIsAiSearching(!!q); }} 
        isAiSearching={isAiSearching}
        isAdmin={isAdmin}
        onAdminLogin={() => setShowLogin(true)}
        onAdminLogout={() => setIsAdmin(false)}
        onOpenMobileTest={() => setShowShareModal(true)}
      />

      <main className="flex-1 max-w-7xl mx-auto px-4 py-8 w-full">
        {isAdmin && (
          <div className="mb-8 p-6 bg-white border border-indigo-100 rounded-[32px] flex flex-wrap items-center gap-4 shadow-sm animate-in slide-in-from-top duration-300">
            <button 
              onClick={() => { setEditingProduct(null); setShowProductForm(true); }}
              className="px-6 py-3.5 bg-indigo-600 text-white rounded-2xl font-bold flex items-center gap-2 hover:bg-indigo-700 active:scale-95 transition-all shadow-lg shadow-indigo-600/20"
            >
              <Plus className="w-5 h-5" /> Добавить товар
            </button>
            
            <button 
              onClick={updateUrlHash}
              className={`px-6 py-3.5 border-2 rounded-2xl font-bold flex items-center gap-3 transition-all ${
                !isHashOutdated 
                ? 'bg-green-50 text-green-600 border-green-100' 
                : 'bg-amber-50 text-amber-600 border-amber-200 animate-pulse'
              }`}
            >
              {!isHashOutdated ? <CloudCheck className="w-6 h-6" /> : <RefreshCw className="w-6 h-6" />}
              <div>
                <div className="text-sm leading-none font-black uppercase tracking-tight">
                  {!isHashOutdated ? 'Опубликовано' : 'Обновить ссылку'}
                </div>
                {isHashOutdated && <div className="text-[10px] opacity-60">Есть несохраненные изменения</div>}
              </div>
            </button>

            <button 
              onClick={() => setShowGithubGuide(true)}
              className="px-6 py-3.5 bg-gray-900 text-white rounded-2xl font-bold flex items-center gap-2 hover:bg-black transition-all ml-auto"
            >
              <Github className="w-5 h-5" /> Запустить на GitHub
            </button>
          </div>
        )}

        {/* Категории */}
        <div className="flex items-center gap-3 overflow-x-auto pb-8 no-scrollbar scroll-smooth">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`flex items-center gap-2 px-6 py-3.5 rounded-2xl whitespace-nowrap transition-all border-2 font-bold text-sm ${
                selectedCategory === cat.id 
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-xl shadow-indigo-600/20' 
                : 'bg-white text-gray-500 border-gray-50 hover:border-indigo-100'
              }`}
            >
              <span className="text-xl">{cat.icon}</span> {cat.name}
            </button>
          ))}
        </div>

        {/* Сетка товаров */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-8">
          {filteredProducts.map((p) => (
            <ProductCard 
              key={p.id} 
              product={p} 
              onClick={setSelectedProduct}
              isAdmin={isAdmin}
              onEdit={(prod) => { setEditingProduct(prod); setShowProductForm(true); }}
              onDelete={(id) => setProducts(prev => prev.filter(item => item.id !== id))}
            />
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="text-center py-24 bg-white rounded-[48px] border border-dashed border-gray-200">
            <Layout className="w-16 h-16 text-gray-200 mx-auto mb-4" />
            <h3 className="text-xl font-black text-gray-400 uppercase tracking-widest">Ничего не найдено</h3>
          </div>
        )}
      </main>

      {/* Окно "Поделиться" */}
      {showShareModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl">
          <div className="absolute inset-0" onClick={() => setShowShareModal(false)} />
          <div className="relative bg-white w-full max-w-xl rounded-[48px] shadow-2xl p-10 flex flex-col items-center animate-in zoom-in duration-300">
            <button onClick={() => setShowShareModal(false)} className="absolute top-8 right-8 p-3 hover:bg-gray-100 rounded-full text-gray-400"><X /></button>
            
            <div className="w-20 h-20 bg-indigo-600 text-white rounded-3xl flex items-center justify-center mb-8 shadow-2xl shadow-indigo-600/30">
              <Globe className="w-10 h-10" />
            </div>

            <h2 className="text-3xl font-black mb-4">Ваш сайт в эфире</h2>
            <p className="text-gray-500 text-center mb-10 max-w-sm">Отправьте эту ссылку клиентам. Она содержит весь ваш ассортимент.</p>

            <div className="w-full space-y-4">
              <button 
                onClick={copyToClipboard}
                className={`w-full py-5 rounded-2xl font-black text-lg flex items-center justify-center gap-3 transition-all active:scale-95 ${
                  isLinkCopied ? 'bg-green-500 text-white' : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-xl shadow-indigo-500/20'
                }`}
              >
                {isLinkCopied ? <CheckCircle2 className="w-6 h-6" /> : <Copy className="w-6 h-6" />}
                {isLinkCopied ? 'Скопировано!' : 'Копировать ссылку'}
              </button>

              <div className="p-5 bg-indigo-50 border border-indigo-100 rounded-[24px] flex items-start gap-4">
                <AlertCircle className="w-6 h-6 text-indigo-500 shrink-0" />
                <p className="text-xs text-indigo-900 leading-tight">
                  Если вы добавили новые товары, обязательно нажмите <b>«Обновить ссылку»</b> в панели админа перед копированием.
                </p>
              </div>
            </div>

            <div className="mt-10 p-4 bg-white border-8 border-gray-50 rounded-[48px]">
              <img 
                src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(URLStorage.getCurrentUrl())}&color=4f46e5&margin=2`} 
                alt="QR" 
                className="w-44 h-44"
              />
            </div>
          </div>
        </div>
      )}

      {/* Гайд по GitHub Pages */}
      {showGithubGuide && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
          <div className="relative bg-white w-full max-w-2xl rounded-[48px] shadow-2xl p-10 max-h-[90vh] overflow-y-auto no-scrollbar">
            <button onClick={() => setShowGithubGuide(false)} className="absolute top-8 right-8 p-3 hover:bg-gray-100 rounded-full text-gray-400"><X /></button>
            
            <h2 className="text-3xl font-black mb-8 flex items-center gap-4">
              <Github className="w-10 h-10 text-gray-900" /> Запуск на GitHub
            </h2>

            <div className="space-y-4">
              {[
                { step: 1, title: 'Создайте репозиторий', desc: 'Назовите его "catalog" на github.com' },
                { step: 2, title: 'Загрузите все файлы', desc: 'Перетащите index.html, App.tsx и папки в окно GitHub' },
                { step: 3, title: 'Включите Pages', desc: 'В Settings -> Pages выберите Branch: main и нажмите Save' }
              ].map((item) => (
                <div key={item.step} className="p-6 bg-gray-50 rounded-[32px] border border-gray-100 flex gap-5 items-start">
                  <div className="w-10 h-10 bg-indigo-600 text-white rounded-full flex items-center justify-center font-black shrink-0">{item.step}</div>
                  <div>
                    <h4 className="font-black text-gray-900">{item.title}</h4>
                    <p className="text-sm text-gray-500">{item.desc}</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-300 ml-auto mt-2" />
                </div>
              ))}
            </div>

            <div className="mt-8 p-6 bg-indigo-600 text-white rounded-[32px] shadow-xl shadow-indigo-200">
              <h4 className="font-black mb-2 flex items-center gap-2"><Server className="w-5 h-5" /> Почему это стабильно?</h4>
              <p className="text-sm opacity-90 leading-relaxed">
                GitHub хранит ваш код на профессиональных серверах. Ваш каталог будет доступен 24/7, быстро загружаться и иметь бесплатный SSL-сертификат (замочек в браузере).
              </p>
            </div>

            <button onClick={() => setShowGithubGuide(false)} className="mt-8 w-full py-5 bg-gray-900 text-white rounded-2xl font-black text-lg active:scale-95 transition-all">
              Понятно, иду на GitHub
            </button>
          </div>
        </div>
      )}

      {/* Стандартные модалки Админа (логин, форма товара) */}
      {showLogin && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-sm rounded-[32px] p-10 shadow-2xl animate-in zoom-in duration-200">
            <h2 className="text-2xl font-black mb-8 text-center">Вход в панель</h2>
            <form onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              if (f.get('login') === 'admin' && f.get('pass') === 'admin') { setIsAdmin(true); setShowLogin(false); }
              else alert('Логин: admin, Пароль: admin');
            }} className="space-y-4">
              <input name="login" placeholder="Логин" required className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none border-2 border-transparent focus:border-indigo-500/20" />
              <input name="pass" type="password" placeholder="Пароль" required className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none border-2 border-transparent focus:border-indigo-500/20" />
              <button type="submit" className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black shadow-lg shadow-indigo-500/20">Войти</button>
            </form>
          </div>
        </div>
      )}

      {showProductForm && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-white w-full max-w-2xl rounded-[48px] p-10 shadow-2xl relative max-h-[90vh] overflow-y-auto no-scrollbar">
            <button onClick={() => setShowProductForm(false)} className="absolute top-8 right-8 p-3 hover:bg-gray-100 rounded-full text-gray-400"><X /></button>
            <h2 className="text-3xl font-black mb-10">{editingProduct ? 'Редактировать' : 'Новый товар'}</h2>
            <form onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              const p: Product = {
                id: editingProduct?.id || Date.now().toString(),
                name: f.get('name') as string,
                description: f.get('description') as string,
                price: Number(f.get('price')),
                category: f.get('category') as string,
                image: (f.get('image') as string) || `https://picsum.photos/seed/${Date.now()}/600/600`,
                tags: (f.get('tags') as string).split(',').map(t => t.trim()),
              };
              if (editingProduct) setProducts(prev => prev.map(old => old.id === p.id ? p : old));
              else setProducts(prev => [p, ...prev]);
              setShowProductForm(false);
            }} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <input name="name" defaultValue={editingProduct?.name} placeholder="Название" required className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none" />
                <input name="price" type="number" defaultValue={editingProduct?.price} placeholder="Цена (₸)" required className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none" />
              </div>
              <select name="category" defaultValue={editingProduct?.category} className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none">
                {CATEGORIES.filter(c => c.id !== 'all').map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <textarea name="description" defaultValue={editingProduct?.description} placeholder="Описание" className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none h-32 resize-none" />
              <input name="image" defaultValue={editingProduct?.image} placeholder="Ссылка на фото" className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none" />
              <input name="tags" defaultValue={editingProduct?.tags.join(', ')} placeholder="Теги через запятую" className="w-full px-6 py-4 bg-gray-50 rounded-2xl outline-none" />
              <button type="submit" className="w-full py-5 bg-indigo-600 text-white rounded-[24px] text-xl font-black shadow-2xl hover:bg-indigo-700 transition-all">
                {editingProduct ? 'Сохранить' : 'Добавить'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Детальный просмотр */}
      {selectedProduct && (
        <div className="fixed inset-0 z-[150] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/95 backdrop-blur-md">
          <div className="bg-white w-full max-w-5xl sm:rounded-[48px] rounded-t-[48px] overflow-hidden flex flex-col md:flex-row relative animate-in slide-in-from-bottom duration-300">
            <button onClick={() => setSelectedProduct(null)} className="absolute top-8 right-8 p-3 bg-white/80 backdrop-blur-md rounded-full shadow-xl z-10 hover:bg-white"><X /></button>
            <div className="md:w-1/2 h-[40vh] md:h-auto bg-gray-50">
              <img src={selectedProduct.image} className="w-full h-full object-cover" alt={selectedProduct.name} />
            </div>
            <div className="p-10 md:p-16 md:w-1/2 flex flex-col bg-white overflow-y-auto no-scrollbar">
              <div className="flex gap-2 mb-6">
                {selectedProduct.tags.map(tag => (
                  <span key={tag} className="px-4 py-1.5 bg-indigo-50 text-indigo-600 text-[10px] font-black uppercase tracking-widest rounded-full">#{tag}</span>
                ))}
              </div>
              <h2 className="text-4xl font-black mb-6 leading-tight text-gray-900">{selectedProduct.name}</h2>
              <p className="text-gray-500 text-lg leading-relaxed mb-10">{selectedProduct.description}</p>
              <div className="mt-auto bg-[#F8FAFC] p-8 rounded-[32px] flex flex-col sm:flex-row justify-between items-center gap-6 border border-gray-100">
                <p className="text-4xl font-black text-indigo-600">{selectedProduct.price.toLocaleString('ru-RU')} ₸</p>
                <button onClick={() => setSelectedProduct(null)} className="w-full sm:w-auto px-12 py-5 bg-indigo-600 text-white rounded-2xl font-black text-lg">Закрыть</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <footer className="bg-white border-t border-gray-100 py-20 mt-20 text-center opacity-30 grayscale transition-all hover:opacity-100 hover:grayscale-0">
        <div className="max-w-7xl mx-auto px-4 flex flex-col items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-black text-xl">S</div>
            <span className="text-xl font-black">SmartCatalog</span>
          </div>
          <p className="text-xs font-medium tracking-widest uppercase">Ваша витрина онлайн • {new Date().getFullYear()}</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
