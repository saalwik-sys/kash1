
import React from 'react';
import { ChevronRight, Edit3, Trash2 } from 'lucide-react';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onClick: (product: Product) => void;
  isAdmin?: boolean;
  onEdit?: (product: Product) => void;
  onDelete?: (id: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onClick, isAdmin, onEdit, onDelete }) => {
  return (
    <div 
      className="group bg-white rounded-2xl sm:rounded-3xl border border-gray-100 overflow-hidden hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-300 flex flex-col relative"
    >
      {/* Admin Quick Actions */}
      {isAdmin && (
        <div className="absolute top-2 left-2 z-10 flex gap-1 sm:gap-2">
          <button 
            onClick={(e) => { e.stopPropagation(); onEdit?.(product); }}
            className="p-1.5 sm:p-2 bg-white/90 backdrop-blur-sm rounded-lg sm:rounded-xl text-indigo-600 shadow-sm hover:bg-indigo-600 hover:text-white transition-all"
          >
            <Edit3 className="w-3.5 h-3.5 sm:w-4 h-4" />
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); onDelete?.(product.id); }}
            className="p-1.5 sm:p-2 bg-white/90 backdrop-blur-sm rounded-lg sm:rounded-xl text-red-600 shadow-sm hover:bg-red-600 hover:text-white transition-all"
          >
            <Trash2 className="w-3.5 h-3.5 sm:w-4 h-4" />
          </button>
        </div>
      )}

      <div className="relative aspect-square overflow-hidden cursor-pointer" onClick={() => onClick(product)}>
        <img 
          src={product.image} 
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
      </div>
      
      <div className="p-3 sm:p-5 flex-1 flex flex-col cursor-pointer" onClick={() => onClick(product)}>
        <div className="mb-1 sm:mb-2">
          <h3 className="text-sm sm:text-lg font-bold text-gray-900 group-hover:text-indigo-600 transition-colors line-clamp-1">
            {product.name}
          </h3>
        </div>
        
        <p className="text-gray-500 text-[11px] sm:text-sm line-clamp-2 mb-2 sm:mb-4 flex-1">
          {product.description}
        </p>
        
        <div className="flex items-center justify-between mt-auto">
          <span className="text-sm sm:text-xl font-bold text-indigo-600">
            {product.price.toLocaleString('ru-RU')} ₸
          </span>
          <div className="hidden xs:flex items-center text-indigo-600 font-semibold text-[10px] sm:text-sm">
            <span className="hidden sm:inline">Подробнее</span> <ChevronRight className="w-3 h-3 sm:w-4 h-4" />
          </div>
        </div>
      </div>
    </div>
  );
};