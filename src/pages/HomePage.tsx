import React, { useEffect, useState } from 'react';
import { Product } from '../types';
import { store } from '../services/store';
import { Icon } from '../components/Icon';
import { ProductCard } from '../components/ProductCard';

interface HomePageProps { navigate: (p: string) => void; sc: (c: string) => void; sco: (o: boolean) => void; cu: any; }

export const HomePage: React.FC<HomePageProps> = ({ navigate, sc, sco, cu }) => {
  const [p, sp] = useState(gp().filter(p => p.isAvailable));
  const [cs, scs] = useState(gc().filter(c => c.isActive));
  const [q, sq] = useState('');
  useEffect(() => { sp(gp().filter(p => p.isAvailable)); scs(gc().filter(c => c.isActive)); }, []);
  const f = p.filter(p => { if (!q.trim()) return true; const qq = q.toLowerCase(); return p.name.toLowerCase().includes(qq) || p.description.toLowerCase().includes(qq) || (p.origin || '').toLowerCase().includes(qq); });
  return React.createElement('div', { className: 'page' },
    React.createElement('form', { onSubmit: e => e.preventDefault(), style: { marginBottom: '1rem', position: 'relative' } },
      React.createElement('div', { style: { position: 'relative' } },
        React.createElement(Icon, { name: 'search', size: 18, style: { position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' } }),
        React.createElement('input', { type: 'text', placeholder: 'Rechercher un produit (tomate, oignon, menthe...)', value: q, onChange: e => sq(e.target.value), className: 'form-input', style: { width: '100%', padding: '0.85rem 1rem 0.85rem 3.2rem', border: '1.5px solid var(--line-soft)', borderRadius: 14, background: '#fff', color: 'var(--ink)', fontSize: '0.92rem' } })),
      React.createElement('button', { type: 'button', onClick: () => navigate('catalog'), className: 'btn btn-outline btn-sm', style: { marginTop: 8, fontSize: '0.82rem' } },
        React.createElement(Icon, { name: 'store', size: 14 }), ' Tout le catalogue'
      )
    ),
    React.createElement('section', { className: 'hero' },
      React.createElement('div', { style: { position: 'relative', zIndex: 2 } },
        React.createElement('h1', null, 'Commandez en gros par téléphone ou en ligne'),
        React.createElement('p', null, 'Fruits, légumes et herbes aromatiques pour les professionnels CHR. Chaque commande est confirmée par appel et accompagnée de sa facture officielle.'),
        React.createElement('div', { className: 'hero-cta' },
          React.createElement('a', { href: 'tel:0707296123', className: 'phone-chip' }, React.createElement(Icon, { name: 'phone', size: 18 }), React.createElement('span', null, 'Appeler la direction : 0707 296 123'))
        )
      )
    ),
    cs.length > 0 && React.createElement('section', { style: { marginBottom: '1.25rem' } },
      React.createElement('div', { className: 'section-title' }, React.createElement(Icon, { name: 'store', size: 18, style: { color: 'var(--brand)' } }), ' Nos rayons'),
      React.createElement('div', { className: 'grid-2', style: { gridTemplateColumns: 'repeat(2,1fr)' } },
        cs.map(c => React.createElement('button', { key: c.id, onClick: () => { sc(c.id); navigate('catalog'); },
          style: { display: 'flex', alignItems: 'center', gap: 12, padding: '1rem 1.1rem', background: '#fff', border: '1px solid var(--line-soft)', borderRadius: 14, color: 'var(--ink)', fontWeight: 800, fontSize: '0.9rem', width: '100%' } },
          React.createElement('img', { src: c.imageUrl, alt: c.name, style: { width: 44, height: 44, borderRadius: 12, objectFit: 'cover', background: '#f1f5f9' } }),
          React.createElement('div', { style: { flex: 1, minWidth: 0 } },
            React.createElement('div', { style: { fontWeight: 800, color: 'var(--brand)' } }, c.name),
            React.createElement('div', { style: { fontSize: '0.72rem', color: 'var(--muted)' } }, c.description)
          ),
          React.createElement(Icon, { name: 'chevron-right', size: 16, style: { color: 'var(--muted)' } })
        ))
      ))
    ),
    React.createElement('section', null,
      React.createElement('div', { className: 'section-title', style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } },
        React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 8 } },
          React.createElement(Icon, { name: 'clock', size: 18, style: { color: 'var(--brand)' } }), ' Produits populaires'
        ),
        f.length > 0 && React.createElement('button', { onClick: () => navigate('catalog'), className: 'btn btn-outline btn-sm', style: { fontSize: '0.8rem' } },
          React.createElement('span', null, 'Voir tout'), React.createElement(Icon, { name: 'arrow-right', size: 14 })
        )
      ),
      f.length === 0 ? React.createElement('div', { className: 'empty' },
        React.createElement(Icon, { name: 'phone', size: 48, style: { color: '#cbd5e1' } }),
        React.createElement('h3', null, 'Aucun produit trouvé'),
        React.createElement('p', null, 'Essayez un autre mot clé ou appelez la direction au 0707 296 123.')
      ) : React.createElement('div', { className: 'grid-2', style: { gridTemplateColumns: 'repeat(2,1fr)' } },
        f.slice(0, 6).map(pp => React.createElement(ProductCard, { key: pp.id, product: pp, onAddToCart: () => { store.addToCart(pp, pp.minimumQuantity); sco(true); } }))
      ))
    )
  );
};
function gp() { return store.getProductsSync(); }
function gc() { return store.getCategoriesSync ? store.getCategoriesSync() : []; }
