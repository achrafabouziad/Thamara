import React, { useEffect, useState } from 'react';
import { Product } from '../types';
import { store } from '../services/store';
import { Icon } from '../components/Icon';
import { ProductCard } from '../components/ProductCard';

interface CatalogPageProps { cat?: string; navigate: (p: string) => void; sco: (o: boolean) => void; cu: any; }

export const CatalogPage: React.FC<CatalogPageProps> = ({ cat = 'all', navigate, sco, cu }) => {
  const [p, sp] = useState(gp().filter(p => p.isAvailable));
  const [cs, scs] = useState(gc().filter(c => c.isActive));
  const [ac, setac] = useState(cat);
  const [q, sq] = useState('');
  useEffect(() => { sp(gp().filter(p => p.isAvailable)); scs(gc().filter(c => c.isActive)); }, []);
  const f = p.filter(p => { if (ac !== 'all' && p.categoryId !== ac) return false; if (!q.trim()) return true; const qq = q.toLowerCase(); return p.name.toLowerCase().includes(qq) || p.description.toLowerCase().includes(qq); });
  return (
    <div className="page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, marginBottom: '1rem', flexWrap: 'wrap' }}>
        <div className="section-title" style={{ marginBottom: 0 }}>
          <Icon name="store" size={20} style={{ color: 'var(--brand)', marginRight: 8 }} /> Catalogue
        </div>
        <a href="tel:0707296123" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.82rem', fontWeight: 800, color: 'var(--brand)', background: 'var(--brand-light)', padding: '0.55rem 1rem', borderRadius: 12, border: '1px solid #bbf7d0' }}>
          <Icon name="phone" size={16} />
          <span>Commander par téléphone</span>
        </a>
      </div>
      <form onSubmit={e => e.preventDefault()} style={{ position: 'relative', marginBottom: '1rem' }}>
        <div style={{ position: 'relative' }}>
          <Icon name="search" size={18} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
          <input type="text" placeholder="Rechercher un produit..." value={q} onChange={e => sq(e.target.value)} style={{ width: '100%', padding: '0.85rem 1rem 0.85rem 3.2rem', border: '1.5px solid var(--line-soft)', borderRadius: 14, background: '#fff', color: 'var(--ink)', fontSize: '0.92rem' }} />
          {q.trim() && (
            <button type="button" onClick={() => sq('')} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer' }}>×</button>
          )}
        </div>
      </form>
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 8, marginBottom: '1rem', scrollbarWidth: 'none' }}>
        <button onClick={() => setac('all')} className={`cat-pill ${ac === 'all' ? 'active' : ''}`} style={{ padding: '0.55rem 1rem', borderRadius: 20, border: '1.5px solid', fontSize: '0.78rem', fontWeight: 800, background: ac === 'all' ? 'var(--brand)' : '#fff', color: ac === 'all' ? '#fff' : 'var(--ink)', borderColor: ac === 'all' ? 'var(--brand)' : 'var(--line-soft)', whiteSpace: 'nowrap' }}>Tous les produits</button>
        {cs.map(c => (
          <button key={c.id} onClick={() => setac(c.id)} className="cat-pill" style={{ padding: '0.55rem 1rem', borderRadius: 20, border: '1.5px solid', fontSize: '0.78rem', fontWeight: 800, background: ac === c.id ? 'var(--brand)' : '#fff', color: ac === c.id ? '#fff' : 'var(--ink)', borderColor: ac === c.id ? 'var(--brand)' : 'var(--line-soft)', whiteSpace: 'nowrap' }}>
            {c.name}
          </button>
        ))}
      </div>
      {f.length === 0 ? (
        <div className="empty"><Icon name="phone" size={48} /><h3>Aucun produit</h3><p>Appelez la direction au 0707 296 123 pour passer votre commande directement par téléphone.</p><button className="btn btn-primary" onClick={() => navigate('home')} style={{ marginTop: '1rem', padding: '0.75rem 1.5rem' }}><span>Retour à l accueil</span> <Icon name="arrow-right" size={16} /></button></div>
      ) : (
        <div className="grid-2" style={{ gridTemplateColumns: 'repeat(2,1fr)' }}>
          {f.map(pp => (
            <ProductCard key={pp.id} product={pp} onAddToCart={() => { store.addToCart(pp, pp.minimumQuantity); sco(true); }} />
          ))}
        </div>
      )}
    </div>
  );
};
function gp() { return store.getProductsSync(); }
function gc() { return store.getCategoriesSync ? store.getCategoriesSync() : []; }
