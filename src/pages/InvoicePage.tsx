import React, { useEffect, useState } from 'react';
import { store } from '../services/store';
import { Icon } from '../components/Icon';

interface InvoicePageProps { order: any | null; client: any | null; onClose: () => void; }

export const InvoicePage: React.FC<InvoicePageProps> = ({ order, client, onClose }) => {
  const [st, sst] = useState<any>(null);
  const [pi, spi] = useState(false);
  useEffect(() => { sst(store.getCompanySettingsSync ? store.getCompanySettingsSync() : null); }, []);
  useEffect(() => { if (order) { setTimeout(() => { spi(true); window.print(); }, 300); } }, [order]);
  if (!order) return null;
  const b = client || { businessName: order.businessName || order.customerName || 'Client', phone: order.customerPhone, ice: order.customerIce };
  const items = order.items.map((it: any, i: number) => ({ n: i + 1, designation: it.productNameSnapshot, qte: it.quantity, pu: it.unitPriceSnapshot, total: it.lineTotal }));
  return React.createElement('div', { style: { minHeight: '100dvh', background: '#f1f5f9', padding: '10px 12px 80px' } },
    React.createElement('div', { className: 'no-print', style: { position: 'fixed', top: 0, left: 0, right: 0, zIndex: 60, background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(10px)', borderBottom: '1px solid var(--line-soft)', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px' } },
      React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 10 } },
        React.createElement('div', { style: { width: 32, height: 32, borderRadius: 10, background: 'var(--brand)', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 900 } }, 'M'),
        React.createElement('div', null,
          React.createElement('div', { style: { fontWeight: 900, fontSize: '1.05rem', color: 'var(--brand)' } }, 'Facture ' + order.orderNumber),
          React.createElement('div', { style: { fontSize: '0.72rem', color: 'var(--muted)', fontWeight: 700 } }, 'Marché B2B — ' + (st?.phone || '0707 296 123'))
        )
      ),
      React.createElement('div', { style: { display: 'flex', gap: 8 } },
        React.createElement('button', { className: 'btn btn-outline btn-sm', onClick: onClose, style: { fontSize: '0.82rem' } },
          React.createElement(Icon, { name: 'x', size: 16, style: { width: 16, height: 16, marginRight: 6 } }), ' Fermer'
        ),
        React.createElement('button', { className: 'btn btn-primary btn-sm', onClick: () => window.print(), style: { fontSize: '0.82rem', padding: '0.55rem 1rem' } },
          React.createElement(Icon, { name: 'printer', size: 16, style: { width: 16, height: 16, marginRight: 6 } }), ' Imprimer / PDF'
        )
      )
    ),
    React.createElement('div', { style: { paddingTop: 80 } },
      React.createElement('div', { id: 'invoice-paper', className: 'invoice-paper', style: { display: 'block', maxWidth: '210mm', margin: '0 auto', background: '#fff', border: '2px solid #000', boxShadow: 'none' } },
        React.createElement('div', { className: 'invoice-print' },
          React.createElement('div', { className: 'invoice-header' },
            React.createElement('div', { className: 'logo' }), st?.companyName?.charAt(0) || 'M',
            React.createElement('h1', null, st?.companyName || 'Marché B2B'),
            React.createElement('div', { className: 'sub' }, st?.tagline || 'Fruits & Légumes en Gros'),
            React.createElement('div', { style: { fontSize: '0.72rem', color: 'var(--muted)', marginTop: 4, fontWeight: 800 } },
              st?.phone || '0707 296 123' + ' • ' + st?.city || 'Casablanca' + ' • ICE: ' + st?.ice || '—'
            )
          ),
          React.createElement('div', { className: 'invoice-meta' },
            React.createElement('div', null, React.createElement('strong', null, 'N° Facture:'), React.createElement('span', null, order.orderNumber)),
            React.createElement('div', null, React.createElement('strong', null, 'TEL:'), React.createElement('span', null, st?.phone || '0707 296 123')),
            React.createElement('div', null, React.createElement('strong', null, 'DATE:'), React.createElement('span', null, new Date(order.createdAt).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' })))
          ),
          React.createElement('div', { className: 'invoice-billed' },
            React.createElement('h3', null, 'Facturé à'),
            React.createElement('div', { className: 'row' }, React.createElement('span', { className: 'lbl' }, 'Raison sociale:'), React.createElement('span', { className: 'val' }, b.businessName)),
            React.createElement('div', { className: 'row' }, React.createElement('span', { className: 'lbl' }, 'Téléphone:'), React.createElement('span', { className: 'val' }, b.phone || order.customerPhone)),
            React.createElement('div', { className: 'row' }, React.createElement('span', { className: 'lbl' }, 'ICE:'), React.createElement('span', { className: 'val' }, b.ice || '—')),
            React.createElement('div', { className: 'row' }, React.createElement('span', { className: 'lbl' }, 'Commande via:'), React.createElement('span', { className: 'val' }, order.viaPhone || order.source === 'phone' ? 'Téléphone' : 'Site Web'))
          ),
          React.createElement('table', { className: 'invoice-table' },
            React.createElement('thead', React.createElement('tr',
              React.createElement('th', { style: { width: 40 } }, '#'),
              React.createElement('th', { className: 'text-left' }, 'Désignation'),
              React.createElement('th', { style: { width: 60, textAlign: 'center' } }, 'Qté'),
              React.createElement('th', { style: { width: 90, textAlign: 'right' } }, 'Prix U.'),
              React.createElement('th', { style: { width: 100, textAlign: 'right' } }, 'Total')
            )),
            React.createElement('tbody', items.map((it: any) => React.createElement('tr', { key: it.n },
              React.createElement('td', { style: { textAlign: 'center', fontWeight: 800 } }, it.n),
              React.createElement('td', { className: 'text-left' }, it.designation),
              React.createElement('td', { style: { textAlign: 'center' } }, it.qte),
              React.createElement('td', { style: { textAlign: 'right' } }, it.pu.toFixed(2) + ' DH'),
              React.createElement('td', { style: { textAlign: 'right', fontWeight: 800 } }, it.total.toFixed(2) + ' DH')
            )))
          ),
          React.createElement('div', { className: 'invoice-totals' },
            React.createElement('table',
              React.createElement('thead', React.createElement('tr',
                React.createElement('th', { style: { width: 200 } }, 'TOTAL HT'),
                React.createElement('th', { style: { width: 120 } }, 'TVA'),
                React.createElement('th', { style: { width: 120 } }, 'TOTAL TTC')
              )),
              React.createElement('tbody', React.createElement('tr',
                React.createElement('td', null, order.subtotal.toFixed(2) + ' DH'),
                React.createElement('td', null, '0.00 DH'),
                React.createElement('td', { className: 'ttc' }, order.total.toFixed(2) + ' DH')
              ))
            )
          ),
          React.createElement('div', { className: 'invoice-notes' },
            React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 } },
              React.createElement(Icon, { name: 'check-circle', size: 14, style: { color: 'var(--brand)' } }),
              React.createElement('span', { style: { fontWeight: 800, fontSize: '0.78rem' } }, 'Facture officielle générée par Marché B2B')
            ),
            React.createElement('p', { style: { fontSize: '0.7rem', color: 'var(--muted)', margin: 0, lineHeight: 1.5 } },
              'Cette facture a été émise pour la commande n°' + order.orderNumber + ' passée le ' + new Date(order.createdAt).toLocaleDateString('fr-FR') + '. Toute commande est confirmée par téléphone. Merci de votre confiance.'
            )
          )
        )
      ),
      pi && React.createElement('div', { style: { padding: '2rem 1rem', textAlign: 'center', color: 'var(--muted)' } },
        React.createElement(Icon, { name: 'file-text', size: 40, style: { color: '#cbd5e1', marginBottom: '1rem' } }),
        React.createElement('h3', null, 'Impression de la facture...'),
        React.createElement('p', null, 'La fenêtre d impression devrait s ouvrir. Sinon, cliquez sur "Imprimer / PDF".'),
        React.createElement('button', { className: 'btn btn-primary', onClick: () => window.print(), style: { marginTop: '1rem', padding: '0.8rem 1.5rem' } },
          React.createElement(Icon, { name: 'printer', size: 18, style: { width: 18, height: 18, marginRight: 8 } }), ' Imprimer maintenant'
        )
      )
    )
  );
};
