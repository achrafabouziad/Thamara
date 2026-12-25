import React, { useEffect, useState } from 'react';
import { store } from '../services/store';
import { Icon } from '../components/Icon';

interface ClientDashboardPageProps { navigate: (p: string) => void; sco: (o: boolean) => void; sio: (o: any, c: any) => void; cu: any; }

export const ClientDashboardPage: React.FC<ClientDashboardPageProps> = ({ navigate, sco, sio, cu }) => {
  const [o, so] = useState(go()); const [bz, sbz] = useState(currentBusiness());
  useEffect(() => { sbz(currentBusiness()); const load = () => { const all = go(); const ph = np(cu?.phone || ''); const mine = all.filter((o: any) => np(o.customerPhone || '') === ph || o.customerId === cu?.id || o.businessId === bz?.id); mine.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()); so(mine); }; load(); const u = store.subscribe(load); return u; }, [cu, bz]);
  const pc = o.filter((o: any) => o.status === 'pending').length;
  return (
    <div className="page">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--brand)', borderRadius: 20, padding: '1.1rem 1.25rem', color: '#fff', marginBottom: '1.25rem', boxShadow: '0 8px 24px -4px rgb(6,95,70,0.25)' }}>
        <div>
          <div style={{ fontSize: '0.75rem', fontWeight: 900, letterSpacing: '0.06em', textTransform: 'uppercase', opacity: 0.9, marginBottom: 4 }}>Mon Compte Professionnel</div>
          <div style={{ fontWeight: 900, fontSize: '1.05rem' }}>{bz?.businessName || cu?.fullName || 'Client'}</div>
          <div style={{ fontSize: '0.78rem', opacity: 0.9, marginTop: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Icon name="phone" size={14} style={{ width: 14, height: 14 }} />
            <span>{bz?.phone || cu?.phone || ''}</span>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <a href={`tel:${bz?.phone || cu?.phone}`} className="btn btn-outline btn-sm" style={{ borderColor: 'rgba(255,255,255,0.6)', color: '#fff' }}>
            <Icon name="phone" size={16} style={{ width: 16, height: 16 }} /> Appeler
          </a>
          <a href={`https://wa.me/${np(bz?.phone || cu?.phone || '')}`} target="_blank" rel="noopener noreferrer" className="btn btn-sm" style={{ background: '#25d366', color: '#fff', fontSize: '0.78rem', padding: '0.5rem 0.85rem' }}>WhatsApp</a>
        </div>
      </div>
      <div className="admin-kpis" style={{ marginBottom: '1.25rem' }}>
        <div className="kpi-card">
          <div style={{ width: 40, height: 40, borderRadius: 12, background: '#eff6ff', color: '#0369a1', display: 'grid', placeItems: 'center', fontSize: '1.1rem' }}>
            <Icon name="shopping-bag" size={20} />
          </div>
          <div>
            <div className="v">{o.length}</div>
            <div className="l">Commandes</div>
          </div>
        </div>
        <div className="kpi-card">
          <div style={{ width: 40, height: 40, borderRadius: 12, background: '#fef3c7', color: '#b45309', display: 'grid', placeItems: 'center', fontSize: '1.1rem' }}>
            <Icon name="clock" size={20} />
          </div>
          <div>
            <div className="v">{pc}</div>
            <div className="l">En attente</div>
          </div>
        </div>
      </div>
      <div className="admin-section">
        <div className="admin-section-title"><Icon name="file-text" size={18} style={{ color: 'var(--brand)', marginRight: 8 }} /> Mes commandes récentes</div>
        {o.length === 0 ? (
          <div className="empty" style={{ padding: '2rem 1rem' }}>
            <Icon name="shopping-bag" size={48} style={{ color: '#cbd5e1' }} />
            <h3>Aucune commande pour le moment</h3>
            <p>Passez votre première commande depuis le catalogue ou appelez la direction directement.</p>
            <div style={{ marginTop: '1.25rem', display: 'flex', gap: 8, flexDirection: 'column' }}>
              <button className="btn btn-primary btn-full" onClick={() => navigate('catalog')}>
                <span>Voir le catalogue</span> <Icon name="arrow-right" size={16} />
              </button>
              <a href={`tel:${bz?.phone || cu?.phone}`} className="btn btn-outline btn-full">
                <Icon name="phone" size={16} /> Commander par téléphone
              </a>
            </div>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>N° Commande</th>
                  <th style={{ textAlign: 'center' }}>Total</th>
                  <th style={{ textAlign: 'center' }}>Statut</th>
                  <th style={{ textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {o.slice(0, 8).map((o: any) => (
                  <tr key={o.id}>
                    <td>
                      <div style={{ fontWeight: 800 }}>{o.orderNumber}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{new Date(o.createdAt).toLocaleDateString('fr-FR')}</div>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <strong>{o.total.toFixed(2)} DH</strong>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span className={`badge ${o.status === 'pending' ? 'badge-pending' : 'badge-info'}`}>{o.status.charAt(0).toUpperCase() + o.status.slice(1)}</span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <button className="btn btn-outline btn-sm" onClick={() => sio(o, bz || null)} style={{ padding: '0.35rem 0.7rem', fontSize: '0.72rem' }}>
                        <Icon name="file-text" size={14} style={{ width: 14, height: 14, marginRight: 4 }} />
                        Facture
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <div className="admin-section" style={{ marginTop: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: '#fff', border: '1px solid var(--line-soft)', borderRadius: 16, padding: '1rem 1.1rem', boxShadow: 'var(--shadow)' }}>
          <Icon name="users" size={26} style={{ color: 'var(--brand)', width: 26, height: 26 }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 800, color: 'var(--ink)' }}>{bz?.contactName || cu?.fullName}</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--muted)', marginTop: 2 }}>{(bz?.businessType || 'Professionnel') + ' • ' + (bz?.city || 'Casablanca')}</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
            <a href={`tel:${bz?.phone || cu?.phone}`} style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800, color: 'var(--brand)', fontSize: '0.88rem' }}>
              <Icon name="phone" size={16} style={{ width: 16, height: 16 }} />
              <span>{bz?.phone || cu?.phone}</span>
            </a>
            <p style={{ fontSize: '0.72rem', color: 'var(--muted)', margin: 0, lineHeight: 1.4 }}>Chaque commande est confirmée par appel téléphonique avant validation.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
function go() { return store.getOrdersSync ? store.getOrdersSync() : []; }
function currentBusiness() { return store.getCurrentBusiness(); }
function np(raw: string): string {
  let d = (raw || '').replace(/[^0-9]/g, '');
  if (!d) return '';
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith('2120') && d.length === 13) d = '212' + d.slice(4);
  if (d.startsWith('0') && d.length === 10) return '212' + d.slice(1);
  if ((d.startsWith('6') || d.startsWith('7') || d.startsWith('5')) && d.length === 9) return '212' + d;
  return d;
}
