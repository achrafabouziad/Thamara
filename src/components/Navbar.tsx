import React from 'react';
import { UserProfile } from '../types';
import { Icon } from './Icon';

interface NavbarProps {
  currentUser: UserProfile | null;
  page: string;
  navigate: (p: string) => void;
  setCartOpen: (o: boolean) => void;
  cartOpen: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser, page, navigate, setCartOpen, cartOpen,
}) => {
  return (
    <header className="topbar">
      <div className="brand">
        <div className="brand-mark">M</div>
        <div>
          <div style={{ fontWeight: 900, fontSize: '1.05rem', letterSpacing: '-0.01em' }}>Marché B2B</div>
          <div style={{ fontSize: '0.72rem', opacity: 0.85, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Fruits & Légumes en Gros</div>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <button className="icon-btn" onClick={() => navigate('home')} title="Accueil" style={{ background: page === 'home' ? 'var(--brand)' : 'var(--line-soft)', color: page === 'home' ? '#fff' : 'var(--ink)' }}>
          <Icon name="home" size={16} />
        </button>
        {currentUser && (
          <>
            <button className="icon-btn" onClick={() => navigate('catalog')} title="Catalogue" style={{ background: page === 'catalog' ? 'var(--brand)' : 'var(--line-soft)', color: page === 'catalog' ? '#fff' : 'var(--ink)' }}>
              <Icon name="store" size={16} />
            </button>
            <button className={`icon-btn cart ${cartOpen ? 'cart-open' : ''}`} onClick={() => setCartOpen(!cartOpen)} title="Panier">
              <Icon name="shopping-cart" size={16} />
            </button>
          </>
        )}
        <button className="icon-btn" onClick={() => { (currentUser?.role || 'customer') === 'admin' ? navigate('admin') : navigate('client-dashboard'); }} title="Compte">
          <Icon name="user" size={16} />
        </button>
        <button className="icon-btn" onClick={() => { try { localStorage.removeItem('marche_b2b_current_user'); localStorage.removeItem('marche_b2b_current_business'); } catch {} window.location.reload(); }} title="Déconnexion" style={{ color: 'var(--danger)', borderColor: '#fecaca' }}>
          <Icon name="log-out" size={16} />
        </button>
      </div>
    </header>
  );
};
