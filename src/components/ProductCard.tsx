import React from 'react';
import { Product } from '../types';
import { store } from '../services/store';
import { Icon } from './Icon';

interface ProductCardProps { product: Product; onAddToCart: () => void; }

export const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart }) => {
  const isFav = store.isFavorite(product.id);
  const img = getLI(product.id) || product.imageUrl;
  return React.createElement('article', { className: 'product-card' },
    React.createElement('img', { src: img, alt: product.name, className: 'thumb', onError: (e: any) => { (e.target as HTMLImageElement).src = product.imageUrl; } }),
    React.createElement('div', { className: 'body' },
      React.createElement('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 6 } },
        React.createElement('div', { className: 'name', style: { display: '-webkit-box', overflow: 'hidden', textOverflow: 'ellipsis', WebkitLineClamp: 2 } }, product.name),
        product.badge && React.createElement('span', { className: 'badge badge-brand' }, product.badge)
      ),
      React.createElement('div', { className: 'origin' }, React.createElement(Icon, { name: 'map-pin', size: 10, style: { verticalAlign: 'middle', marginRight: 4, color: 'var(--brand)' } }), product.origin || 'Maroc'),
      React.createElement('div', { style: { fontSize: '0.76rem', color: 'var(--muted)', marginTop: 4, lineHeight: 1.4, display: '-webkit-box', overflow: 'hidden', textOverflow: 'ellipsis', WebkitLineClamp: 2 } }, product.description),
      React.createElement('div', { className: 'price-row' },
        React.createElement('div', null,
          React.createElement('span', { className: 'price' }, product.price.toFixed(2) + ' DH'),
          React.createElement('span', { className: 'unit' }, '/' + product.unit)
        ),
        React.createElement('span', { className: `badge ${product.isAvailable ? 'badge-success' : 'badge-danger'}` }, product.isAvailable ? 'Disponible' : 'Rupture')
      ),
      React.createElement('div', { className: 'actions' },
        React.createElement('button', { className: 'btn-add', disabled: !product.isAvailable, onClick: onAddToCart, style: { opacity: product.isAvailable ? 1 : 0.5 } },
          React.createElement(Icon, { name: 'plus', size: 14 }), ' Ajouter'
        ),
        React.createElement('button', { className: `btn-fav ${isFav ? 'active' : ''}`, onClick: () => { store.toggleFavorite(product.id); }, title: 'Favoris' },
          React.createElement(Icon, { name: 'heart', size: 16, color: isFav ? 'var(--danger)' : 'var(--muted)' }))
        )
      )
    )
  );
};
function getLI(id: string): string | null { try { return JSON.parse(localStorage.getItem('marche_b2b_local_images') || '{}')[id] || null; } catch { return null; } }
