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
  const vb = 'var(--brand)', vl = 'var(--line-soft)', vi = 'var(--ink)';
  return React.createElement('header', { className: 'topbar' },
    React.createElement('div', { className: 'brand' },
      React.createElement('div', { className: 'brand-mark' }, 'M'),
      React.createElement('div', null,
        React.createElement('div', { style: { fontWeight: 900, fontSize: '1.05rem', letterSpacing: '-0.01em' } }, 'Marché B2B'),
        React.createElement('div', { style: { fontSize: '0.72rem', opacity: 0.85, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' } }, 'Fruits & Légumes en Gros')
      )
    ),
    React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: '6px' } },
      React.createElement('button', { className: 'icon-btn', onClick: () => navigate('home'), title: 'Accueil', style: { background: page === 'home' ? vb : vl, color: page === 'home' ? '#fff' : vi } }, React.createElement(Icon, { name: 'home', size: 16 })),
      currentUser && React.createElement(React.Fragment, null,
        React.createElement('button', { className: 'icon-btn', onClick: () => navigate('catalog'), title: 'Catalogue', style: { background: page === 'catalog' ? vb : vl, color: page === 'catalog' ? '#fff' : vi } }, React.createElement(Icon, { name: 'store', size: 16 })),
        React.createElement('button', { className: `icon-btn cart ${cartOpen ? 'cart-open' : ''}`, onClick: () => setCartOpen(!co), title: 'Panier' }, React.createElement(Icon, { name: 'shopping-cart', size: 16 }))
      ),
      e('button',{className:'icon-btn',onClick:()=>{currentUser.role==='admin'?navigate('admin'):navigate('client-dashboard')},title:'Compte'},React.createElement(Icon,{name:'user',size:16})),
      e('button',{className:'icon-btn',onClick:lgo,title:'Déconnexion',style:{color:'var(--danger)',borderColor:'#fecaca'}},e(Icon,{name:'log-out',size:16}))
    )
  );
};
function lgo() { try { localStorage.removeItem('marche_b2b_current_user'); localStorage.removeItem('marche_b2b_current_business'); } catch {} window.location.reload(); }
