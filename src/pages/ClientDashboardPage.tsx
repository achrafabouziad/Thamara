import React, { useEffect, useState } from 'react';
import { store } from '../services/store';
import { Icon } from '../components/Icon';

interface ClientDashboardPageProps { navigate: (p: string) => void; sco: (o: boolean) => void; sio: (o: any, c: any) => void; cu: any; }

export const ClientDashboardPage: React.FC<ClientDashboardPageProps> = ({ navigate, sco, sio, cu }) => {
  const [o, so] = useState(go()); const [bz, sbz] = useState(currentBusiness());
  useEffect(() => { sbz(currentBusiness()); const load = () => { const all = go(); const ph = np(cu?.phone || ''); const mine = all.filter((o: any) => np(o.customerPhone || '') === ph || o.customerId === cu?.id || o.businessId === bz?.id); mine.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()); so(mine); }; load(); const u = store.subscribe(load); return u; }, [cu, bz]);
  const pc = o.filter((o: any) => o.status === 'pending').length;
  return React.createElement('div', { className: 'page' },
    React.createElement('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--brand)', borderRadius: 20, padding: '1.1rem 1.25rem', color: '#fff', marginBottom: '1.25rem', boxShadow: '0 8px 24px -4px rgb(6,95,70,0.25)' } },
      React.createElement('div', null,
        React.createElement('div', { style: { fontSize: '0.75rem', fontWeight: 900, letterSpacing: '0.06em', textTransform: 'uppercase', opacity: 0.9, marginBottom: 4 } }, 'Mon Compte Professionnel'),
        React.createElement('div', { style: { fontWeight: 900, fontSize: '1.05rem' } }, bz?.businessName || cu?.fullName || 'Client'),
        React.createElement('div', { style: { fontSize: '0.78rem', opacity: 0.9, marginTop: 4, display: 'flex', alignItems: 'center', gap: 6 } },
          React.createElement(Icon, { name: 'phone', size: 14, style: { width: 14, height: 14 } }),
          React.createElement('span', null, bz?.phone || cu?.phone || '')
        )
      ),
      React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 8 } },
        React.createElement('a', { href: `tel:${bz?.phone || cu?.phone}`, className: 'btn btn-outline btn-sm', style: { borderColor: 'rgba(255,255,255,0.6)', color: '#fff' } },
          React.createElement(Icon, { name: 'phone', size: 16, style: { width: 16, height: 16 } }), ' Appeler'
        ),
        React.createElement('a', { href: `https://wa.me/${np(bz?.phone || cu?.phone || '')}`, target: '_blank', rel: 'noopener noreferrer', className: 'btn btn-sm', style: { background: '#25d366', color: '#fff', fontSize: '0.78rem', padding: '0.5rem 0.85rem' } }, 'WhatsApp')
      )
    ),
    React.createElement('div', { className: 'admin-kpis', style: { marginBottom: '1.25rem' } },
      React.createElement('div', { className: 'kpi-card' },
        React.createElement('div', { style: { width: 40, height: 40, borderRadius: 12, background: '#eff6ff', color: '#0369a1', display: 'grid', placeItems: 'center', fontSize: '1.1rem' } }, React.createElement(Icon, { name: 'shopping-bag', size: 20 })),
        React.createElement('div', null, React.createElement('div', { className: 'v' }, o.length), React.createElement('div', { className: 'l' }, 'Commandes'))
      ),
      React.createElement('div', { className: 'kpi-card' },
        React.createElement('div', { style: { width: 40, height: 40, borderRadius: 12, background: '#fef3c7', color: '#b45309', display: 'grid', placeItems: 'center', fontSize: '1.1rem' } }, React.createElement(Icon, { name: 'clock', size: 20 })),
        React.createElement('div', null, React.createElement('div', { className: 'v' }, pc), React.createElement('div', { className: 'l' }, 'En attente'))
      )
    ),
    React.createElement('div', { className: 'admin-section' },
      React.createElement('div', { className: 'admin-section-title' }, React.createElement(Icon, { name: 'file-text', size: 18, style: { color: 'var(--brand)', marginRight: 8 } }), ' Mes commandes récentes'),
      o.length === 0 ? React.createElement('div', { className: 'empty', style: { padding: '2rem 1rem' } },
        React.createElement(Icon, { name: 'shopping-bag', size: 48, style: { color: '#cbd5e1' } }),
        React.createElement('h3', null, 'Aucune commande pour le moment'),
        React.createElement('p', null, 'Passez votre première commande depuis le catalogue ou appelez la direction directement.'),
        React.createElement('div', { style: { marginTop: '1.25rem', display: 'flex', gap: 8, flexDirection: 'column' } },
          React.createElement('button', { className: 'btn btn-primary btn-full', onClick: () => navigate('catalog') },
            React.createElement('span', null, 'Voir le catalogue'), React.createElement(Icon, { name: 'arrow-right', size: 16 })
          ),
          React.createElement('a', { href: `tel:${bz?.phone || cu?.phone}`, className: 'btn btn-outline btn-full' },
            React.createElement(Icon, { name: 'phone', size: 16 }), ' Commander par téléphone'
          )
        )
      ) : React.createElement('div', { className: 'table-wrap' },
        React.createElement('table', { className: 'data' },
          React.createElement('thead', React.createElement('tr',
            React.createElement('th', null, 'N° Commande'),
            React.createElement('th', { style: { textAlign: 'center' } }, 'Total'),
            React.createElement('th', { style: { textAlign: 'center' } }, 'Statut'),
            React.createElement('th', { style: { textAlign: 'center' } }, 'Action')
          )),
          React.createElement('tbody', o.slice(0, 8).map((o: any) => React.createElement('tr', { key: o.id },
            React.createElement('td', null,
              React.createElement('div', { style: { fontWeight: 800 } }, o.orderNumber),
              React.createElement('div', { style: { fontSize: '0.75rem', color: 'var(--muted)' } }, new Date(o.createdAt).toLocaleDateString('fr-FR'))
            ),
            React.createElement('td', { style: { textAlign: 'center' } },
              React.createElement('strong', null, o.total.toFixed(2) + ' DH')
            ),
            React.createElement('td', { style: { textAlign: 'center' } },
              React.createElement('span', { className: `badge ${o.status === 'pending' ? 'badge-pending' : 'badge-info'}` }, o.status.charAt(0).toUpperCase() + o.status.slice(1))
            ),
            React.createElement('td', { style: { textAlign: 'center' } },
              React.createElement('button', { className: 'btn btn-outline btn-sm', onClick: () => sio(o, bz || null), style: { padding: '0.35rem 0.7rem', fontSize: '0.72rem' } },
                React.createElement(Icon, { name: 'file-text', size: 14, style: { width: 14, height: 14, marginRight: 4 } }), 'Facture'
              )
            )
          )))
        )
      )
    ),
    React.createElement('div', { className: 'admin-section', style: { marginTop: '1rem' } },
      React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 10, background: '#fff', border: '1px solid var(--line-soft)', borderRadius: 16, padding: '1rem 1.1rem', boxShadow: 'var(--shadow)' } },
        React.createElement(Icon, { name: 'users', size: 26, style: { color: 'var(--brand)', width: 26, height: 26 } }),
        React.createElement('div', { style: { flex: 1, minWidth: 0 } },
          React.createElement('div', { style: { fontWeight: 800, color: 'var(--ink)' } }, bz?.contactName || cu?.fullName),
          React.createElement('div', { style: { fontSize: '0.78rem', color: 'var(--muted)', marginTop: 2 } }, (bz?.businessType || 'Professionnel') + ' • ' + (bz?.city || 'Casablanca'))
        ),
        React.createElement('div', { style: { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 } },
          React.createElement('a', { href: `tel:${bz?.phone || cu?.phone}`, style: { display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800, color: 'var(--brand)', fontSize: '0.88rem' } },
            React.createElement(Icon, { name: 'phone', size: 16, style: { width: 16, height: 16 } }),
            React.createElement('span', null, bz?.phone || cu?.phone)
          ),
          React.createElement('p', { style: { fontSize: '0.72rem', color: 'var(--muted)', margin: 0, lineHeight: 1.4 } }, 'Chaque commande est confirmée par appel téléphonique avant validation.')
        )
      )
    )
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
