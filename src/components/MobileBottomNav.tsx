import React from 'react';
import { UserProfile } from '../types';
import { Icon } from './Icon';

interface MobileBottomNavProps {
  page: string;
  cu: UserProfile | null;
  navigate: (p: string) => void;
  setCartOpen: (o: boolean) => void;
  co: boolean;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  page, cu, navigate, setCartOpen, co,
}) => {
  const ia = cu?.role === 'admin'; const ic = cu?.role === 'customer';
  const items = [
    { k: 'home', l: 'Accueil', i: 'home', a: page === 'home' },
    { k: 'catalog', l: 'Catalogue', i: 'store', a: page === 'catalog' },
    { k: 'cart', l: 'Panier', i: 'shopping-cart', a: page === 'cart', b: co },
    ...(ia ? [{ k: 'admin', l: 'Direction', i: 'building', a: page === 'admin' }] : []),
    ...(ic ? [{ k: 'client-dashboard', l: 'Compte', i: 'user', a: page === 'client-dashboard' }] : []),
  ];
  return (
    <nav className="mobile-nav">
      {items.map(it => (
        <button
          key={it.k}
          className={`nav-item ${it.a ? 'active' : ''}`}
          onClick={() => { it.k === 'cart' ? setCartOpen(!co) : navigate(it.k); }}
          title={it.l}
        >
          <Icon name={it.i} size={20} />
          <span>{it.l}</span>
        </button>
      ))}
    </nav>
  );
};
