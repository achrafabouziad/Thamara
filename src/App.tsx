import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { CartDrawer } from './components/CartDrawer';
import { store } from './services/store';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { AuthPage } from './pages/AuthPage';
import { ClientDashboardPage } from './pages/ClientDashboardPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { InvoicePage } from './pages/InvoicePage';

const TAB_ORDER: Record<string, number> = { home: 0, catalog: 1, favorites: 1.5, 'client-dashboard': 2, auth: 2, admin: 3, invoice: 2 };

export function App() {
  const [cu, scu] = useState<any>(store.getCurrentUser());
  const [pg, spg] = useState<string>('home');
  const [sd, ssd] = useState<'from-right' | 'from-left' | 'fade'>('fade');
  const [co, sco] = useState(false);
  const [cat, scat] = useState<string>('all');
  const [io, sio] = useState<any>(null);
  const [ic, sic] = useState<any>(null);

  useEffect(() => {
    const unsub = store.subscribe(() => scu(store.getCurrentUser()));
    scu(store.getCurrentUser());
    return unsub;
  }, []);

  const nav = (p: string) => {
    sco(false);
    const pr = TAB_ORDER[pg] ?? 0;
    const nx = TAB_ORDER[p] ?? 0;
    ssd(nx > pr ? 'from-right' : nx < pr ? 'from-left' : 'fade');
    spg(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const hl = ({ user, role }: { user: any; role: 'admin' | 'customer' }) => { scu(user); if (role === 'admin') spg('admin'); else spg('client-dashboard'); };

  const hoi = (order: any | null, client: any | null) => { sio(order); sic(client); spg('invoice'); };

  return React.createElement('div', { className: 'app' },
    React.createElement(Navbar, { cu, page: pg, navigate: nav, setCartOpen: (o: boolean) => sco(o), cartOpen: co }),
    React.createElement('main', { className: 'main-router', style: { position: 'relative', minHeight: 'calc(100dvh - 64px - 70px)' } },
      React.createElement('div', { key: pg, className: `page-wrapper page-slide-${sd}`, style: { position: 'absolute', inset: 0, width: '100%', display: 'flex', flexDirection: 'column' } },
        pg === 'home' && React.createElement(HomePage, { navigate: nav, sc: scat, sco: () => sco(true), cu }),
        pg === 'catalog' && React.createElement(CatalogPage, { cat: cat, navigate: nav, sco: () => sco(true), cu }),
        pg === 'auth' && React.createElement(AuthPage, { im: 'login', os: hl }),
        pg === 'client-dashboard' && React.createElement(ClientDashboardPage, { navigate: nav, sco: () => sco(true), sio: hoi, cu }),
        pg === 'admin' && cu?.role === 'admin' && React.createElement(AdminDashboardPage, { navigate: nav, cu }),
        pg === 'admin' && cu?.role !== 'admin' && React.createElement('div', { style: { padding: '3rem 1rem', textAlign: 'center', color: '#cbd5e1' } },
          React.createElement('h3', null, 'Accès réservé à la direction'),
          React.createElement('p', null, 'Connectez-vous en tant qu administrateur.'),
          React.createElement('button', { className: 'btn btn-primary', onClick: () => nav('auth') }, 'Se connecter')
        ),
        pg === 'invoice' && React.createElement(InvoicePage, { order: io, client: ic, onClose: () => { sio(null); sic(null); nav('client-dashboard'); } })
      )
    ),
    React.createElement(CartDrawer, { isOpen: co, setCartOpen: (o: boolean) => sco(o), oc: () => { sco(false); nav('client-dashboard'); } }),
    React.createElement(MobileBottomNav, { page: pg, cu, navigate: nav, setCartOpen: (o: boolean) => sco(o), co: co })
  );
}

export default App;
