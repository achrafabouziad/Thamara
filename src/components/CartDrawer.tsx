import React, { useEffect, useState } from 'react';
import { store } from '../services/store';
import { Icon } from './Icon';

interface CartDrawerProps { isOpen: boolean; setCartOpen: (o: boolean) => void; oc: () => void; }

export const CartDrawer: React.FC<CartDrawerProps> = ({ isOpen, setCartOpen, oc }) => {
  const [c, sc] = useState(gcrt());
  useEffect(() => { sc(gcrt()); const u = store.subscribe(() => sc(gcrt())); return u; }, []);
  const t = c.reduce((s, i) => s + i.product.price * i.quantity, 0);
  const n = c.reduce((s, i) => s + i.quantity, 0);
  if (!isOpen) return null;
  return React.createElement('div', {
    className: 'cart-drawer-overlay',
    style: { position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(15,23,42,0.45)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
    onClick: () => setCartOpen(false),
  },
    React.createElement('div', {
      className: 'cart-drawer',
      style: { position: 'absolute', bottom: 0, left: 0, right: 0, background: '#fff', borderTop: '1px solid var(--line-soft)', borderRadius: 'var(--radius) var(--radius) 0 0', boxShadow: '0 -10px 30px -6px rgb(0 0 0 / 0.15)', maxHeight: '85dvh', display: 'flex', flexDirection: 'column', overflow: 'hidden' },
      onClick: e => e.stopPropagation(),
    },
      React.createElement('div', { style: { padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--line-soft)', background: '#fff' } },
        React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: '8px' } },
          React.createElement(Icon, { name: 'shopping-cart', size: 22, style: { color: 'var(--brand)' } }),
          React.createElement('h3', { style: { fontSize: '1.05rem', fontWeight: 900, color: 'var(--ink)' } }, 'Votre Panier')
        ),
        React.createElement('button', { className: 'icon-btn', onClick: () => setCartOpen(false), style: { padding: 0, width: 32, height: 32 } }, React.createElement(Icon, { name: 'x', size: 20 }))
      ),
      c.length === 0 ? React.createElement('div', { style: { padding: '2.5rem 1rem', textAlign: 'center', color: 'var(--muted)' } },
        React.createElement('div', { style: { width: 56, height: 56, borderRadius: '50%', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', color: '#94a3b8' } },
          React.createElement(Icon, { name: 'shopping-cart', size: 26 })
        ),
        React.createElement('p', { style: { fontWeight: 800, fontSize: '0.95rem', marginBottom: '6px' } }, 'Votre panier est vide'),
        React.createElement('p', { style: { fontSize: '0.82rem' } }, 'Parcourez le catalogue et ajoutez des produits.'),
        React.createElement('div', { style: { marginTop: '1.25rem' } },
          React.createElement('button', { className: 'btn btn-primary btn-full', onClick: () => setCartOpen(false), style: { fontSize: '0.9rem', padding: '0.8rem 1.5rem' } },
            React.createElement('span', null, 'Voir le catalogue'), React.createElement(Icon, { name: 'arrow-right', size: 16 }))
        )
      ) : React.createElement('div', { style: { flex: 1, overflowY: 'auto', padding: '0.75rem 1rem' } },
        c.map(i => React.createElement('div', {
          key: i.product.id,
          style: { display: 'flex', alignItems: 'center', gap: 10, padding: '0.75rem 0', borderBottom: '1px solid var(--line-soft)', background: '#fff' },
        },
          React.createElement('img', { src: i.product.imageUrl, alt: i.product.name, style: { width: 56, height: 56, borderRadius: 10, objectFit: 'cover', background: '#f1f5f9' } }),
          React.createElement('div', { style: { flex: 1, minWidth: 0 } },
            React.createElement('div', { style: { fontWeight: 800, fontSize: '0.9rem', color: 'var(--ink)', marginBottom: '2px' } }, i.product.name),
            React.createElement('div', { style: { fontSize: '0.76rem', color: 'var(--muted)' } }, i.product.unit + ' • ' + (i.product.origin || 'Maroc'))
          ),
          React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.85rem', fontWeight: 800, color: 'var(--brand)' } }, (i.product.price * i.quantity).toFixed(2) + ' DH'),
          React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 6 } },
            React.createElement('button', { onClick: () => { store.setCartQuantity(i.product.id, i.quantity - 1); sc(gcrt()); }, style: { width: 28, height: 28, borderRadius: 8, border: '1px solid var(--line-soft)', background: '#fff', display: 'grid', placeItems: 'center', fontWeight: 900, color: 'var(--ink)' } }, '−'),
            React.createElement('span', { style: { fontWeight: 800, minWidth: 18, textAlign: 'center', color: 'var(--ink)' } }, i.quantity),
            React.createElement('button', { onClick: () => { store.setCartQuantity(i.product.id, i.quantity + 1); sc(gcrt()); }, style: { width: 28, height: 28, borderRadius: 8, border: '1px solid var(--line-soft)', background: '#fff', display: 'grid', placeItems: 'center', fontWeight: 900, color: 'var(--ink)' } }, '+')
          )
        )
      ))
      ,
      React.createElement('div', { style: { padding: '1rem 1.25rem', borderTop: '1px solid var(--line-soft)', background: '#fff' } },
        React.createElement('div', { style: { display: 'flex', justifyContent: 'space-between', fontWeight: 900, fontSize: '1.1rem', color: 'var(--ink)', marginBottom: '0.5rem' } },
          React.createElement('span', null, 'Total'),
          React.createElement('span', null, t.toFixed(2) + ' DH')
        ),
        n > 0 && React.createElement('button', { className: 'btn btn-primary btn-full', onClick: oc, style: { marginTop: '6px', fontSize: '0.92rem', padding: '0.85rem 1.5rem' } },
          React.createElement('span', null, 'Passer la commande (' + n + ')')
        )
      )
    )
  );
};
function gcrt() { return store.getCart(); }
