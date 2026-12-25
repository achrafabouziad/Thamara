import React, { useState, useEffect } from 'react';
import { store } from '../services/store';
import { Icon } from '../components/Icon';

interface AdminDashboardPageProps { navigate: (p: string) => void; cu: any; }

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({ navigate, cu }) => {
  const [at, sat] = useState('clients');
  const [o, so] = useState<any[]>([]);
  const [bz, sbz] = useState<any[]>([]);
  const [pp, spp] = useState<any[]>([]);
  const [st, sst] = useState<any>(null);
  const [icmo, sicmo] = useState(false);
  const [cf, scf] = useState({ businessName: '', contactName: '', phone: '', businessType: 'restaurant', city: 'Casablanca', password: '' });
  const [addingClient, setAddingClient] = useState(false);
  const [ipmo, sipmo] = useState(false);
  const [ep, sep] = useState<any>(null);
  const [pf, spf] = useState({ name: '', categoryId: 'cat-legumes', description: '', imageUrl: '', unit: 'caisse', price: 50, minimumQuantity: 1, isAvailable: true, origin: 'Maroc', badge: '' });
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [invoiceOrder, setInvoiceOrder] = useState<any>(null);
  const [invoiceClient, setInvoiceClient] = useState<any>(null);
  const [invoiceOpen, setInvoiceOpen] = useState(false);

  useEffect(() => {
    const load = () => {
      so(store.getOrdersSync ? store.getOrdersSync() : []);
      sbz(store.getBusinessesSync ? store.getBusinessesSync() : []);
      spp(store.getProductsSync ? store.getProductsSync() : []);
      sst(store.getCompanySettingsSync ? store.getCompanySettingsSync() : null);
    };
    load();
    const u = store.subscribe(load);
    return u;
  }, []);

  const pendingOrders = o.filter((o: any) => o.status === 'pending').length;
  const pendingClients = bz.filter((b: any) => b.approvalStatus === 'pending').length;
  const totalRevenue = o.reduce((s, o) => s + o.total, 0);

  const openAddClient = () => { scf({ businessName: '', contactName: '', phone: '', businessType: 'restaurant', city: 'Casablanca', password: '' }); sicmo(true); };
  const handleSaveClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cf.businessName.trim() || !cf.contactName.trim() || !cf.phone.trim() || !cf.password) { alert('Veuillez remplir le nom, le responsable, le téléphone et le mot de passe.'); return; }
    setAddingClient(true);
    setTimeout(() => {
      store.registerClient({ fullName: cf.contactName, phone: cf.phone, password: cf.password, businessName: cf.businessName, businessType: cf.businessType, city: cf.city, contactName: cf.contactName });
      sicmo(false); setAddingClient(false);
    }, 100);
  };

  const openAddProduct = () => { sep(null); spf({ name: '', categoryId: 'cat-legumes', description: '', imageUrl: '', unit: 'caisse', price: 50, minimumQuantity: 1, isAvailable: true, origin: 'Maroc', badge: '' }); sip(null); sipmo(true); };
  const openEditProduct = (p: any) => { sep(p); spf({ ...p, imageUrl: getLI(p.id) || p.imageUrl, origin: p.origin || 'Maroc', badge: p.badge || '' }); sip(getLI(p.id) || p.imageUrl || null); sipmo(true); };
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return;
    if (f.size > 10 * 1024 * 1024) { alert('Image trop lourde (max 10 Mo).'); return; }
    const reader = new FileReader(); reader.onload = () => { const r = reader.result as string; sip(r); spf(prev => ({ ...prev, imageUrl: r })); }; reader.readAsDataURL(f);
  };
  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault(); if (!pf.name.trim() || !pf.price) return;
    setAddingClient(true);
    setTimeout(() => {
      const prod = { id: ep ? ep.id : 'prod-' + Date.now(), categoryId: pf.categoryId, name: pf.name.trim(), description: pf.description || '', imageUrl: pf.imageUrl || 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80', unit: pf.unit, price: Number(pf.price), minimumQuantity: Number(pf.minimumQuantity) || 1, isAvailable: Boolean(pf.isAvailable), origin: pf.origin || 'Maroc', badge: pf.badge || undefined, createdAt: ep?.createdAt || new Date().toISOString(), updatedAt: new Date().toISOString() };
      if (prod.imageUrl && prod.imageUrl.startsWith('data:')) { const imgs = JSON.parse(localStorage.getItem('marche_b2b_local_images') || '{}'); imgs[prod.id] = prod.imageUrl; localStorage.setItem('marche_b2b_local_images', JSON.stringify(imgs)); }
      const ps = store.getProductsSync ? store.getProductsSync() : []; const i = ps.findIndex((p: any) => p.id === prod.id);
      if (i >= 0) ps[i] = { ...prod, updatedAt: new Date().toISOString() }; else ps.push({ ...prod, createdAt: new Date().toISOString() });
      localStorage.setItem('marche_b2b_products', JSON.stringify(ps));
      spp(ps); sipmo(false); sip(null); setAddingClient(false);
    }, 100);
  };
  const handleDeleteProduct = (id: string) => { if (!confirm('Supprimer ce produit du catalogue ?')) return; const ps = (store.getProductsSync ? store.getProductsSync() : []).filter((p: any) => p.id !== id); localStorage.setItem('marche_b2b_products', JSON.stringify(ps)); spp(ps); store.notify(); };
  const handleUpdateStatus = (id: string, status: any) => { store.updateOrderStatus(id, status); };
  const handleDeleteOrder = (id: string) => { if (!confirm('Supprimer cette commande ?')) return; store.deleteOrder(id); };
  const handleApproveClient = (id: string) => { store.updateBusinessStatus(id, 'approved'); };
  const handleDeleteClient = (id: string) => { if (!confirm('Supprimer ce client ?')) return; store.deleteBusiness(id); };
  const openInvoiceForOrder = (o: any) => { const b = bz.find((b: any) => b.id === o.businessId || np(b.phone || '') === np(o.customerPhone || '')); sio(o); setInvoiceClient(b || null); setInvoiceOpen(true); };
  const openGlobalInvoiceForClient = (b: any) => { const co = o.filter((o: any) => { if (o.businessId && o.businessId === b.id) return true; if (np(o.customerPhone || '') && np(b.phone || '') && np(o.customerPhone || '') === np(b.phone || '')) return true; return false; }); if (co.length === 0) { alert('Aucune commande pour ce client.'); return; } setInvoiceClient(b); setInvoiceOrder(co[0]); setInvoiceOpen(true); };

  function np(raw: string): string {
    let d = (raw || '').replace(/[^0-9]/g, '');
    if (!d) return '';
    if (d.startsWith('00')) d = d.slice(2);
    if (d.startsWith('2120') && d.length === 13) d = '212' + d.slice(4);
    if (d.startsWith('0') && d.length === 10) return '212' + d.slice(1);
    if ((d.startsWith('6') || d.startsWith('7') || d.startsWith('5')) && d.length === 9) return '212' + d;
    return d;
  }
  function getLI(id: string): string | null {
    try { return JSON.parse(localStorage.getItem('marche_b2b_local_images') || '{}')[id] || null; } catch { return null; }
  }

  const TABS = [
    { id: 'clients', label: 'Clients', icon: 'users' },
    { id: 'orders', label: 'Commandes', icon: 'shopping-bag' },
    { id: 'products', label: 'Produits', icon: 'package' },
    { id: 'invoices', label: 'Factures', icon: 'file-text' },
    { id: 'prices', label: 'Mercuriale', icon: 'calendar' },
    { id: 'settings', label: 'Entreprise', icon: 'sliders-horizontal' },
  ];

  return React.createElement('div', { className: 'admin-shell' },
    React.createElement('header', { className: 'admin-header' },
      React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 10 } },
        React.createElement('div', { style: { width: 34, height: 34, borderRadius: 10, background: 'var(--brand)', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: '1.2rem' } }, 'M'),
        React.createElement('div', null,
          React.createElement('div', { className: 'admin-title' }, 'Tableau de Bord — Direction'),
          React.createElement('div', { className: 'admin-sub' }, 'Gestion clients, commandes, produits et factures • ' + (cu?.phone || '0707296123'))
        )
      ),
      React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 8 } },
        React.createElement('span', { style: { fontSize: '0.78rem', fontWeight: 800, color: 'var(--muted)' } }, new Date().toLocaleDateString('fr-FR', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })),
        React.createElement('button', { className: 'btn btn-outline btn-sm', onClick: () => { storeLogout(); navigate('home'); }, style: { fontSize: '0.78rem', padding: '0.45rem 0.9rem' } },
          React.createElement(Icon, { name: 'lock', size: 14, style: { width: 14, height: 14, marginRight: 6 } }), ' Déconnexion'
        )
      )
    ),
    React.createElement('div', { className: 'admin-content' },
      React.createElement('div', { className: 'admin-kpis' },
        React.createElement('div', { className: 'kpi-card' }, React.createElement('div', { className: 'ic clients' }, React.createElement(Icon, { name: 'users', size: 20 })), React.createElement('div', null, React.createElement('div', { className: 'v' }, bz.length), React.createElement('div', { className: 'l' }, 'Clients inscrits'))),
        React.createElement('div', { className: 'kpi-card' }, React.createElement('div', { className: 'ic orders' }, React.createElement(Icon, { name: 'shopping-bag', size: 20 })), React.createElement('div', null, React.createElement('div', { className: 'v' }, o.length), React.createElement('div', { className: 'l' }, 'Commandes'))),
        React.createElement('div', { className: 'kpi-card' }, React.createElement('div', { className: 'ic revenue' }, React.createElement(Icon, { name: 'wallet', size: 20 })), React.createElement('div', null, React.createElement('div', { className: 'v' }, totalRevenue.toFixed(0) + ' DH'), React.createElement('div', { className: 'l' }, 'Chiffre d affaires'))),
        React.createElement('div', { className: 'kpi-card' }, React.createElement('div', { className: 'ic products' }, React.createElement(Icon, { name: 'package', size: 20 })), React.createElement('div', null, React.createElement('div', { className: 'v' }, pp.length), React.createElement('div', { className: 'l' }, 'Produits au catalogue')))
      ),
      (pendingClients > 0 || pendingOrders > 0) && React.createElement('div', { style: { display: 'flex', gap: 8, marginBottom: '1.1rem', flexWrap: 'wrap' } },
        pendingClients > 0 && React.createElement('div', { className: 'alert alert-info', style: { fontSize: '0.82rem', padding: '0.65rem 0.9rem' } }, React.createElement(Icon, { name: 'alert-circle', size: 16 }), React.createElement('span', null, pendingClients + ' client(s) en attente de validation')),
        pendingOrders > 0 && React.createElement('div', { className: 'alert alert-info', style: { fontSize: '0.82rem', padding: '0.65rem 0.9rem' } }, React.createElement(Icon, { name: 'clock', size: 16 }), React.createElement('span', null, pendingOrders + ' commande(s) en attente'))
      ),
      React.createElement('div', { className: 'admin-tabs' },
        TABS.map(t => React.createElement('button', { key: t.id, className: `admin-tab ${at === t.id ? 'active' : ''}`, onClick: () => sat(t.id) },
          React.createElement(Icon, { name: t.icon, size: 16 }),
          React.createElement('span', null, t.label)
        ))
      ),
      at === 'clients' && React.createElement('div', { className: 'admin-section' },
        React.createElement('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: 10 } },
          React.createElement('div', { className: 'admin-section-title' }, React.createElement(Icon, { name: 'users', size: 18, style: { color: 'var(--brand)', marginRight: 8 } }), ' Clients Professionnels'),
          React.createElement('button', { className: 'btn btn-primary btn-sm', onClick: openAddClient, style: { display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.82rem' } },
            React.createElement(Icon, { name: 'plus', size: 14, style: { width: 14, height: 14 } }), ' Nouveau client'
          )
        ),
        React.createElement('div', { className: 'table-wrap' },
          React.createElement('table', { className: 'data' },
            React.createElement('thead', React.createElement('tr',
              React.createElement('th', { style: { width: 52 } }, 'Avatar'),
              React.createElement('th', null, 'Établissement'),
              React.createElement('th', null, 'Responsable'),
              React.createElement('th', { style: { minWidth: 140 } }, 'Téléphone'),
              React.createElement('th', null, 'Ville'),
              React.createElement('th', { style: { width: 110 } }, 'Statut'),
              React.createElement('th', { style: { width: 150 } }, 'Action')
            )),
            React.createElement('tbody', bz.map((b: any) => {
              const initials = (b.contactName || b.businessName || 'C').split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2);
              return React.createElement('tr', { key: b.id },
                React.createElement('td', { style: { width: 52, padding: '0.75rem 0.6rem' } },
                  React.createElement('div', { style: { width: 40, height: 40, borderRadius: 10, background: 'var(--brand-light)', color: 'var(--brand)', display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: '1rem', border: '2px solid var(--brand)' } }, initials)
                ),
                React.createElement('td', { style: { padding: '0.75rem 0.6rem' } },
                  React.createElement('div', { style: { fontWeight: 800, color: 'var(--ink)' } }, b.businessName),
                  React.createElement('div', { style: { fontSize: '0.72rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.04em' } }, b.businessType)
                ),
                React.createElement('td', { style: { padding: '0.75rem 0.6rem', fontSize: '0.84rem', color: 'var(--ink)' } }, b.contactName || '—'),
                React.createElement('td', { style: { padding: '0.75rem 0.6rem' } },
                  React.createElement('a', { href: `tel:${b.phone}`, style: { color: 'var(--brand)', fontWeight: 800, fontSize: '0.86rem', display: 'flex', alignItems: 'center', gap: 4 } },
                    React.createElement(Icon, { name: 'phone', size: 14, style: { width: 14, height: 14 } }),
                    React.createElement('span', null, b.phone)
                  ),
                  b.phone && React.createElement('a', { href: `https://wa.me/${np(b.phone)}`, target: '_blank', rel: 'noopener noreferrer', style: { fontSize: '0.7rem', background: '#25d366', color: '#fff', padding: '0.12rem 0.45rem', borderRadius: 8, marginLeft: 6, fontWeight: 800 } }, 'WhatsApp')
                ),
                React.createElement('td', { style: { padding: '0.75rem 0.6rem', fontSize: '0.84rem', color: 'var(--ink)' } }, b.city),
                React.createElement('td', { style: { padding: '0.75rem 0.6rem' } },
                  React.createElement('span', { className: `badge ${b.approvalStatus === 'approved' ? 'badge-success' : b.approvalStatus === 'pending' ? 'badge-pending' : 'badge-danger'}` }, b.approvalStatus === 'approved' ? 'Approuvé' : b.approvalStatus === 'pending' ? 'En attente' : 'Désactivé')
                ),
                React.createElement('td', { style: { padding: '0.75rem 0.6rem', display: 'flex', gap: 6, flexWrap: 'wrap' } },
                  b.approvalStatus === 'pending' &&
                  React.createElement('button', { className: 'btn btn-sm', onClick: () => handleApproveClient(b.id), style: { background: '#16a34a', color: '#fff', fontSize: '0.7rem', padding: '0.3rem 0.65rem', borderRadius: 8 } }, 'Approuver'),
                  React.createElement('button', { className: 'btn btn-outline btn-sm', onClick: () => openGlobalInvoiceForClient(b), style: { fontSize: '0.7rem', padding: '0.3rem 0.65rem', borderRadius: 8 } },
                    React.createElement(Icon, { name: 'file-text', size: 12, style: { width: 12, height: 12, marginRight: 4 } }), 'Facture'
                  ),
                  React.createElement('button', { className: 'btn btn-sm', onClick: () => handleDeleteClient(b.id), style: { color: 'var(--danger)', fontSize: '0.7rem', padding: '0.3rem 0.65rem', borderRadius: 8, border: '1px solid #fecaca', background: '#fef2f2' } }, 'Supprimer')
                )
              )
            )
          }),
          bz.length === 0 && React.createElement('tr', { colSpan: 7, style: { textAlign: 'center', padding: '2rem', color: 'var(--muted)' } },
            React.createElement(Icon, { name: 'users', size: 40, style: { opacity: 0.3, marginBottom: '1rem' } }),
            React.createElement('div', null, 'Aucun client inscrit'),
            React.createElement('div', { style: { fontSize: '0.78rem', marginTop: 4 } }, 'Ajoutez un client par téléphone depuis le bouton ci-dessus.')
          )
        )
      )
    )
  )
}

function storeLogout() { try { localStorage.removeItem('marche_b2b_current_user'); localStorage.removeItem('marche_b2b_current_business'); } catch {} window.location.reload(); }
