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
  return (
    <div style={{ minHeight: '100dvh', background: '#f1f5f9', padding: '10px 12px 80px' }}>
      <div className="no-print" style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 60, background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(10px)', borderBottom: '1px solid var(--line-soft)', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: 10, background: 'var(--brand)', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 900 }}>M</div>
          <div>
            <div style={{ fontWeight: 900, fontSize: '1.05rem', color: 'var(--brand)' }}>Facture {order.orderNumber}</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--muted)', fontWeight: 700 }}>Marché B2B — {st?.phone || '0707 296 123'}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-outline btn-sm" onClick={onClose} style={{ fontSize: '0.82rem' }}>
            <Icon name="x" size={16} style={{ width: 16, height: 16, marginRight: 6 }} /> Fermer
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => window.print()} style={{ fontSize: '0.82rem', padding: '0.55rem 1rem' }}>
            <Icon name="printer" size={16} style={{ width: 16, height: 16, marginRight: 6 }} /> Imprimer / PDF
          </button>
        </div>
      </div>
      <div style={{ paddingTop: 80 }}>
        <div id="invoice-paper" className="invoice-paper" style={{ display: 'block', maxWidth: '210mm', margin: '0 auto', background: '#fff', border: '2px solid #000', boxShadow: 'none' }}>
          <div className="invoice-print">
            <div className="invoice-header">
              <div className="logo">{st?.companyName?.charAt(0) || 'M'}</div>
              <h1>{st?.companyName || 'Marché B2B'}</h1>
              <div className="sub">{st?.tagline || 'Fruits & Légumes en Gros'}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--muted)', marginTop: 4, fontWeight: 800 }}>{st?.phone || '0707 296 123'} • {st?.city || 'Casablanca'} • ICE: {st?.ice || '—'}</div>
            </div>
            <div className="invoice-meta">
              <div><strong>N° Facture:</strong> <span>{order.orderNumber}</span></div>
              <div><strong>TEL:</strong> <span>{st?.phone || '0707 296 123'}</span></div>
              <div><strong>DATE:</strong> <span>{new Date(order.createdAt).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' })}</span></div>
            </div>
            <div className="invoice-billed">
              <h3>Facturé à</h3>
              <div className="row"><span className="lbl">Raison sociale:</span> <span className="val">{b.businessName}</span></div>
              <div className="row"><span className="lbl">Téléphone:</span> <span className="val">{b.phone || order.customerPhone}</span></div>
              <div className="row"><span className="lbl">ICE:</span> <span className="val">{b.ice || '—'}</span></div>
              <div className="row"><span className="lbl">Commande via:</span> <span className="val">{order.viaPhone || order.source === 'phone' ? 'Téléphone' : 'Site Web'}</span></div>
            </div>
            <table className="invoice-table">
              <thead>
                <tr>
                  <th style={{ width: 40 }}>#</th>
                  <th className="text-left">Désignation</th>
                  <th style={{ width: 60, textAlign: 'center' }}>Qté</th>
                  <th style={{ width: 90, textAlign: 'right' }}>Prix U.</th>
                  <th style={{ width: 100, textAlign: 'right' }}>Total</th>
                </tr>
              </thead>
              <tbody>
                {items.map((it: any) => (
                  <tr key={it.n}>
                    <td style={{ textAlign: 'center', fontWeight: 800 }}>{it.n}</td>
                    <td className="text-left">{it.designation}</td>
                    <td style={{ textAlign: 'center' }}>{it.qte}</td>
                    <td style={{ textAlign: 'right' }}>{it.pu.toFixed(2)} DH</td>
                    <td style={{ textAlign: 'right', fontWeight: 800 }}>{it.total.toFixed(2)} DH</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="invoice-totals">
              <table>
                <thead>
                  <tr>
                    <th style={{ width: 200 }}>TOTAL HT</th>
                    <th style={{ width: 120 }}>TVA</th>
                    <th style={{ width: 120 }}>TOTAL TTC</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>{order.subtotal.toFixed(2)} DH</td>
                    <td>0.00 DH</td>
                    <td className="ttc">{order.total.toFixed(2)} DH</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="invoice-notes">
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                <Icon name="check-circle" size={14} style={{ color: 'var(--brand)' }} />
                <span style={{ fontWeight: 800, fontSize: '0.78rem' }}>Facture officielle générée par Marché B2B</span>
              </div>
              <p style={{ fontSize: '0.7rem', color: 'var(--muted)', margin: 0, lineHeight: 1.5 }}>
                Cette facture a été émise pour la commande n°{order.orderNumber} passée le {new Date(order.createdAt).toLocaleDateString('fr-FR')}. Toute commande est confirmée par téléphone. Merci de votre confiance.
              </p>
            </div>
          </div>
        </div>
        {pi && (
          <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--muted)' }}>
            <Icon name="file-text" size={40} style={{ color: '#cbd5e1', marginBottom: '1rem' }} />
            <h3>Impression de la facture...</h3>
            <p>La fenêtre d impression devrait s ouvrir. Sinon, cliquez sur "Imprimer / PDF".</p>
            <button className="btn btn-primary" onClick={() => window.print()} style={{ marginTop: '1rem', padding: '0.8rem 1.5rem' }}>
              <Icon name="printer" size={18} style={{ width: 18, height: 18, marginRight: 8 }} /> Imprimer maintenant
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
