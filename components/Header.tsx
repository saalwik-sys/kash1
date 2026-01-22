
import React, { useState } from 'react';
import { Search, Menu, Sparkles, UserLock, LogOut, Smartphone } from 'lucide-react';

interface HeaderProps {
  onSearch: (query: string) => void;
  isAiSearching: boolean;
  isAdmin: boolean;
  onAdminLogin: () => void;
  onAdminLogout: () => void;
  onOpenMobileTest: () => void;
}

export const Header: React.FC<HeaderProps> = ({ 
  onSearch, 
  isAiSearching, 
  isAdmin, 
  onAdminLogin, 
  onAdminLogout,
  onOpenMobileTest
}) => {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(query);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Logo */}
        <div className="flex items-center gap-2 cursor-pointer group flex-shrink-0" onClick={() => window.location.hash = ''}>
          <div className="w-9 h-9 sm:w-10 sm:h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-lg sm:text-xl group-hover:bg-indigo-700 transition-colors">
            S
          </div>
          <span className="text-lg sm:text-xl font-bold tracking-tight hidden sm:block">Smart</span>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSubmit} className="flex-1 max-w-xl relative">
          <div className="relative group">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск..."
              className="w-full pl-9 sm:pl-10 pr-10 py-2 sm:py-2.5 bg-gray-100 border-none rounded-xl sm:rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:bg-white transition-all outline-none"
            />
            <Search className="absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 h-5" />
            
            <button 
              type="submit"
              className={`absolute right-1.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg transition-colors ${isAiSearching ? 'bg-indigo-100 text-indigo-600' : 'hover:bg-gray-200 text-gray-500'}`}
            >
              {isAiSearching ? <Sparkles className="w-4 h-4 sm:w-5 h-5 animate-pulse" /> : <Search className="w-4 h-4 sm:w-5 h-5" />}
            </button>
          </div>
        </form>

        {/* Actions */}
        <div className="flex items-center gap-1 sm:gap-2">
          {/* Кнопка для вызова QR-кода - теперь всегда видна */}
          <button 
            onClick={onOpenMobileTest}
            className="flex p-2 sm:px-4 sm:py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-xl sm:rounded-2xl transition-all items-center gap-2 border border-indigo-100 shadow-sm active:scale-95"
            title="Открыть на смартфоне"
          >
            <Smartphone className="w-5 h-5 sm:w-6 h-6" />
            <span className="hidden md:block text-xs font-black uppercase tracking-wider">Тест</span>
          </button>

          {isAdmin ? (
            <button 
              onClick={onAdminLogout}
              className="p-2 sm:p-2.5 hover:bg-red-50 text-red-500 rounded-xl sm:rounded-2xl transition-colors"
            >
              <LogOut className="w-5 h-5 sm:w-6 h-6" />
            </button>
          ) : (
            <button 
              onClick={onAdminLogin}
              className="p-2 sm:p-2.5 hover:bg-gray-100 text-gray-500 rounded-xl sm:rounded-2xl transition-colors"
            >
              <UserLock className="w-5 h-5 sm:w-6 h-6" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
