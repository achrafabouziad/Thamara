import React, { useState, useEffect } from 'react';
import { store } from '../services/store';
import { ProductUnit, BusinessType } from '../types';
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
  const [ac, sac] = useState(false);
  const [ipmo, sipmo] = useState(false);
  const [ep, sep] = useState<any>(null);
  const [pf, spf] = useState({ name: '', categoryId: 'cat-legumes', description: '', imageUrl: '', unit: 'caisse', price: 50, minimumQuantity: 1, isAvailable: true, origin: 'Maroc', badge: '' });
  const [ip, sip] = useState<string | null>(null);
  const [spv, sspv] = useState(false);
  const [io, sio] = useState<any>(null);
  const [ic, sic] = useState<any>(null);
  const [iio, siio] = useState(false);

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

  const po = o.filter((o: any) => o.status === 'pending').length;
  const pc = bz.filter((b: any) => b.approvalStatus === 'pending').length;
  const tr = o.reduce((s, o) => s + o.total, 0);

  const oac = () => { scf({ businessName: '', contactName: '', phone: '', businessType: 'restaurant', city: 'Casablanca', password: '' }); sicmo(true); };
  const hsc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cf.businessName.trim() || !cf.contactName.trim() || !cf.phone.trim() || !cf.password) { alert('Veuillez remplir le nom, le responsable, le téléphone et le mot de passe.'); return; }
    sac(true);
    setTimeout(() => {
      store.registerClient({ fullName: cf.contactName, phone: cf.phone, password: cf.password, businessName: cf.businessName, businessType: cf.businessType as BusinessType, city: cf.city, contactName: cf.contactName });
      sicmo(false); sac(false);
    }, 100);
  };
  const oap = () => { sep(null); spf({ name: '', categoryId: 'cat-legumes', description: '', imageUrl: '', unit: 'caisse', price: 50, minimumQuantity: 1, isAvailable: true, origin: 'Maroc', badge: '' }); sip(null); sipmo(true); };
  const oep = (p: any) => { sep(p); spf({ ...p, imageUrl: getLI(p.id) || p.imageUrl, origin: p.origin || 'Maroc', badge: p.badge || '' }); sip(getLI(p.id) || p.imageUrl || null); sipmo(true); };
  const hic = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return;
    if (f.size > 10 * 1024 * 1024) { alert('Image trop lourde (max 10 Mo).'); return; }
    const reader = new FileReader(); reader.onload = () => { const r = reader.result as string; sip(r); spf(prev => ({ ...prev, imageUrl: r })); }; reader.readAsDataURL(f);
  };
  const hsp = (e: React.FormEvent) => {
    e.preventDefault(); if (!pf.name.trim() || !pf.price) return;
    sspv(true);
    setTimeout(() => {
      const prod = { id: ep ? ep.id : 'prod-' + Date.now(), categoryId: pf.categoryId, name: pf.name.trim(), description: pf.description || '', imageUrl: pf.imageUrl || 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80', unit: pf.unit as ProductUnit, price: Number(pf.price), minimumQuantity: Number(pf.minimumQuantity) || 1, isAvailable: Boolean(pf.isAvailable), origin: pf.origin || 'Maroc', badge: pf.badge || undefined, createdAt: ep?.createdAt || new Date().toISOString(), updatedAt: new Date().toISOString() };
      if (prod.imageUrl && prod.imageUrl.startsWith('data:')) { const imgs = JSON.parse(localStorage.getItem('marche_b2b_local_images') || '{}'); imgs[prod.id] = prod.imageUrl; localStorage.setItem('marche_b2b_local_images', JSON.stringify(imgs)); }
      const ps = store.getProductsSync ? store.getProductsSync() : []; const i = ps.findIndex((p: any) => p.id === prod.id);
      if (i >= 0) ps[i] = { ...prod, updatedAt: new Date().toISOString() }; else ps.push({ ...prod, createdAt: new Date().toISOString() });
      localStorage.setItem('marche_b2b_products', JSON.stringify(ps));
      spp(ps); sipmo(false); sip(null); sspv(false);
    }, 100);
  };
  const hdp = (id: string) => { if (!confirm('Supprimer ce produit du catalogue ?')) return; const ps = (store.getProductsSync ? store.getProductsSync() : []).filter((p: any) => p.id !== id); localStorage.setItem('marche_b2b_products', JSON.stringify(ps)); spp(ps); store.notify(); };
  const hus = (id: string, status: any) => { store.updateOrderStatus(id, status); };
  const hdo = (id: string) => { if (!confirm('Supprimer cette commande ?')) return; store.deleteOrder(id); };
  const hac = (id: string) => { store.updateBusinessStatus(id, 'approved'); };
  const hdc = (id: string) => { if (!confirm('Supprimer ce client ?')) return; store.deleteBusiness(id); };
  const iofo = (o: any) => { const b = bz.find((b: any) => b.id === o.businessId || np(b.phone || '') === np(o.customerPhone || '')); sio(o); sic(b || null); siio(true); };
  const ogifc = (b: any) => { const co = o.filter((o: any) => { if (o.businessId && o.businessId === b.id) return true; if (np(o.customerPhone || '') && np(b.phone || '') && np(o.customerPhone || '') === np(b.phone || '')) return true; return false; }); if (co.length === 0) { alert('Aucune commande pour ce client.'); return; } sic(b); sio(co[0]); siio(true); };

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

  return (
    <div className="admin-shell">
      <header className="admin-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--brand)', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: '1.2rem' }}>M</div>
          <div>
            <div className="admin-title">Tableau de Bord — Direction</div>
            <div className="admin-sub">Gestion clients, commandes, produits et factures • {cu?.phone || '0707296123'}</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--muted)' }}>{new Date().toLocaleDateString('fr-FR', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })}</span>
          <button className="btn btn-outline btn-sm" onClick={() => { storeLogout(); navigate('home'); }} style={{ fontSize: '0.78rem', padding: '0.45rem 0.9rem' }}>
            <Icon name="lock" size={14} style={{ width: 14, height: 14, marginRight: 6 }} /> Déconnexion
          </button>
        </div>
      </header>
      <div className="admin-content">
        <div className="admin-kpis">
          <div className="kpi-card"><div className="ic clients"><Icon name="users" size={20} /></div><div><div className="v">{bz.length}</div><div className="l">Clients inscrits</div></div></div>
          <div className="kpi-card"><div className="ic orders"><Icon name="shopping-bag" size={20} /></div><div><div className="v">{o.length}</div><div className="l">Commandes</div></div></div>
          <div className="kpi-card"><div className="ic revenue"><Icon name="wallet" size={20} /></div><div><div className="v">{tr.toFixed(0)} DH</div><div className="l">Chiffre d affaires</div></div></div>
          <div className="kpi-card"><div className="ic products"><Icon name="package" size={20} /></div><div><div className="v">{pp.length}</div><div className="l">Produits au catalogue</div></div></div>
        </div>
        {(pc > 0 || po > 0) && (
          <div style={{ display: 'flex', gap: 8, marginBottom: '1.1rem', flexWrap: 'wrap' }}>
            {pc > 0 && <div className="alert alert-info" style={{ fontSize: '0.82rem', padding: '0.65rem 0.9rem' }}><Icon name="alert-circle" size={16} /><span>{pc} client(s) en attente de validation</span></div>}
            {po > 0 && <div className="alert alert-info" style={{ fontSize: '0.82rem', padding: '0.65rem 0.9rem' }}><Icon name="clock" size={16} /><span>{po} commande(s) en attente</span></div>}
          </div>
        )}
        <div className="admin-tabs">
          {TABS.map(t => (
            <button key={t.id} className={`admin-tab ${at === t.id ? 'active' : ''}`} onClick={() => sat(t.id)}>
              <Icon name={t.icon} size={16} />
              <span>{t.label}</span>
            </button>
          ))}
        </div>
        {at === 'clients' && (
          <div className="admin-section">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: 10 }}>
              <div className="admin-section-title"><Icon name="users" size={18} style={{ color: 'var(--brand)', marginRight: 8 }} /> Clients Professionnels</div>
              <button className="btn btn-primary btn-sm" onClick={oac} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.82rem' }}>
                <Icon name="plus" size={14} style={{ width: 14, height: 14 }} /> Nouveau client
              </button>
            </div>
            <div className="table-wrap">
              <table className="data">
                <thead>
                  <tr>
                    <th style={{ width: 52 }}>Avatar</th>
                    <th>Établissement</th>
                    <th>Responsable</th>
                    <th style={{ minWidth: 140 }}>Téléphone</th>
                    <th>Ville</th>
                    <th style={{ width: 110 }}>Statut</th>
                    <th style={{ width: 150 }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {bz.map((b: any) => {
                    const initials = (b.contactName || b.businessName || 'C').split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2);
                    return (
                      <tr key={b.id}>
                        <td style={{ width: 52, padding: '0.75rem 0.6rem' }}>
                          <div style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--brand-light)', color: 'var(--brand)', display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: '1rem', border: '2px solid var(--brand)' }}>{initials}</div>
                        </td>
                        <td style={{ padding: '0.75rem 0.6rem' }}>
                          <div style={{ fontWeight: 800, color: 'var(--ink)' }}>{b.businessName}</div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{b.businessType}</div>
                        </td>
                        <td style={{ padding: '0.75rem 0.6rem', fontSize: '0.84rem', color: 'var(--ink)' }}>{b.contactName || '—'}</td>
                        <td style={{ padding: '0.75rem 0.6rem' }}>
                          <a href={`tel:${b.phone}`} style={{ color: 'var(--brand)', fontWeight: 800, fontSize: '0.86rem', display: 'flex', alignItems: 'center', gap: 4 }}>
                            <Icon name="phone" size={14} style={{ width: 14, height: 14 }} />
                            <span>{b.phone}</span>
                          </a>
                          {b.phone && (
                            <a href={`https://wa.me/${np(b.phone)}`} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.7rem', background: '#25d366', color: '#fff', padding: '0.12rem 0.45rem', borderRadius: 8, marginLeft: 6, fontWeight: 800 }}>WhatsApp</a>
                          )}
                        </td>
                        <td style={{ padding: '0.75rem 0.6rem', fontSize: '0.84rem', color: 'var(--ink)' }}>{b.city}</td>
                        <td style={{ padding: '0.75rem 0.6rem' }}>
                          <span className={`badge ${b.approvalStatus === 'approved' ? 'badge-success' : b.approvalStatus === 'pending' ? 'badge-pending' : 'badge-danger'}`}>{b.approvalStatus === 'approved' ? 'Approuvé' : b.approvalStatus === 'pending' ? 'En attente' : 'Désactivé'}</span>
                        </td>
                        <td style={{ padding: '0.75rem 0.6rem', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          {b.approvalStatus === 'pending' && (
                            <button className="btn btn-sm" onClick={() => hac(b.id)} style={{ background: '#16a34a', color: '#fff', fontSize: '0.7rem', padding: '0.3rem 0.65rem', borderRadius: 8 }}>Approuver</button>
                          )}
                          <button className="btn btn-outline btn-sm" onClick={() => ogifc(b)} style={{ fontSize: '0.7rem', padding: '0.3rem 0.65rem', borderRadius: 8 }}>
                            <Icon name="file-text" size={12} style={{ width: 12, height: 12, marginRight: 4 }} />
                            Facture
                          </button>
                          <button className="btn btn-sm" onClick={() => hdc(b.id)} style={{ color: 'var(--danger)', fontSize: '0.7rem', padding: '0.3rem 0.65rem', borderRadius: 8, border: '1px solid #fecaca', background: '#fef2f2' }}>Supprimer</button>
                        </td>
                      </tr>
                    );
                  })}
                  {bz.length === 0 && (
                    <tr>
                      <td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: 'var(--muted)' }}>
                        <Icon name="users" size={40} style={{ opacity: 0.3, marginBottom: '1rem' }} />
                        <div>Aucun client inscrit</div>
                        <div style={{ fontSize: '0.78rem', marginTop: 4 }}>Ajoutez un client par téléphone depuis le bouton ci-dessus.</div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
function storeLogout() {
  try {
    localStorage.removeItem('marche_b2b_current_user');
    localStorage.removeItem('marche_b2b_current_business');
  } catch {}
  window.location.reload();
}
