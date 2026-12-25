import React, { useState } from 'react';
import { store } from '../services/store';
import { Icon } from '../components/Icon';

interface AuthPageProps { im?: 'login' | 'register'; os: ({ user, role }: { user: any; role: 'admin' | 'customer' }) => void; bn?: string; ap?: string; }

export const AuthPage: React.FC<AuthPageProps> = ({ im = 'login', os, bn = 'Marché B2B', ap = '0707296123' }) => {
  const [m, sm] = useState<'login' | 'register'>(im);
  const [ph, sph] = useState(''); const [pw, spw] = useState('');
  const [fn, sfn] = useState(''); const [bn2, sbn2] = useState(''); const [bt, sbt] = useState<'restaurant' | 'cafe' | 'hotel' | 'caterer' | 'other'>('restaurant');
  const [ct, sct] = useState('Casablanca'); const [cn, scn] = useState('');
  const [lg, slg] = useState(false); const [er, ser] = useState<string | null>(null); const [sm2, ssm] = useState<string | null>(null);

  const hl = async (e: React.FormEvent) => {
    e.preventDefault(); ser(null); ssm(null); slg(true);
    setTimeout(async () => {
      const r = await store.loginByPhone(ph, pw);
      if (r.success) { os({ user: store.getCurrentUser(), role: r.role }); }
      else ser(r.error || 'Erreur de connexion.');
      slg(false);
    }, 100);
  };

  const hr = async (e: React.FormEvent) => {
    e.preventDefault(); ser(null); ssm(null); slg(true);
    setTimeout(async () => {
      const r = await store.registerClient({ fullName: fn, phone: ph, password: pw, businessName: bn2, businessType: bt, city: ct, contactName: cn || fn });
      if (r.success) { ssm('Compte créé en attente de validation par la direction.'); setTimeout(() => sm('login'), 2500); }
      else ser(r.error || 'Erreur lors de l inscription.');
      slg(false);
    }, 100);
  };

  return (
    <div style={{ minHeight: '100dvh', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '10px 16px' }}>
      <div style={{ width: '100%', maxWidth: 430, background: '#fff', borderRadius: '24px', boxShadow: '0 20px 40px -8px rgb(0 0 0 / 0.12)', border: '1px solid var(--line-soft)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <div style={{ background: 'linear-gradient(135deg, var(--brand), #044532)', color: '#fff', padding: '2rem 1.5rem 1.75rem', textAlign: 'center' }}>
          <div style={{ width: 48, height: 48, borderRadius: 14, background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', fontSize: '1.5rem' }}>M</div>
          <div style={{ fontSize: '1.35rem', fontWeight: 900, letterSpacing: '-0.02em', marginBottom: '4px' }}>{bn}</div>
          <div style={{ fontSize: '0.82rem', opacity: 0.9, fontWeight: 700 }}>{m === 'login' ? 'Connexion par téléphone' : 'Création de compte professionnel'}</div>
        </div>
        {m === 'login' && (
          <div style={{ padding: '1rem 1.5rem', background: '#eff6ff', borderBottom: '1px solid #bfdbfe' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.78rem', color: '#0369a1', fontWeight: 800 }}>
              <Icon name="shield-check" size={14} />
              <span>Direction : {ap} • mot de passe admin123</span>
            </div>
          </div>
        )}
        <form style={{ padding: '1.5rem' }} onSubmit={m === 'login' ? hl : hr}>
          {er && (
            <div style={{ background: '#fef2f2', color: '#b91c1c', padding: '0.7rem 0.9rem', borderRadius: 10, fontSize: '0.82rem', fontWeight: 800, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Icon name="alert-circle" size={16} />
              <span>{er}</span>
            </div>
          )}
          {sm2 && (
            <div style={{ background: '#f0fdf4', color: '#15803d', padding: '0.7rem 0.9rem', borderRadius: 10, fontSize: '0.82rem', fontWeight: 800, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Icon name="check-circle" size={16} />
              <span>{sm2}</span>
            </div>
          )}
          <div className="form-field">
            <label className="label">Numéro de téléphone</label>
            <input type="tel" placeholder="06 12 34 56 78" value={ph} onChange={e => sph(e.target.value)} autoComplete="tel" />
          </div>
          {m === 'login' && (
            <div className="form-field">
              <label className="label">Mot de passe</label>
              <input type="password" placeholder="••••••" value={pw} onChange={e => spw(e.target.value)} autoComplete="current-password" />
            </div>
          )}
          {m === 'register' && (
            <>
              <div className="form-field">
                <label className="label">Nom complet / Responsable</label>
                <input type="text" placeholder="Ahmed Bennani" value={fn} onChange={e => sfn(e.target.value)} />
              </div>
              <div className="form-field">
                <label className="label">Nom de l établissement</label>
                <input type="text" placeholder="Restaurant La Palmeraie" value={bn2} onChange={e => sbn2(e.target.value)} />
              </div>
              <div className="form-field">
                <label className="label">Type d établissement</label>
                <select value={bt} onChange={e => sbt(e.target.value as any)}>
                  <option value="restaurant">Restaurant</option>
                  <option value="cafe">Café</option>
                  <option value="hotel">Hôtel</option>
                  <option value="caterer">Traiteur</option>
                  <option value="other">Autre</option>
                </select>
              </div>
              <div className="form-field">
                <label className="label">Ville</label>
                <input type="text" value={ct} onChange={e => sct(e.target.value)} placeholder="Casablanca" />
              </div>
              <div className="form-field">
                <label className="label">Nom du contact (optionnel)</label>
                <input type="text" value={cn} onChange={e => scn(e.target.value)} placeholder="Même responsable que ci-dessus" />
              </div>
              <div className="form-field">
                <label className="label">Mot de passe</label>
                <input type="password" placeholder="•••••• (min 6)" value={pw} onChange={e => spw(e.target.value)} />
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--muted)', marginBottom: '1rem' }}>Votre compte sera validé par la direction. Vous recevrez un appel de confirmation.</p>
            </>
          )}
          <button className="btn btn-primary btn-full" disabled={lg} style={{ fontSize: '0.95rem', padding: '0.9rem 1.5rem', marginBottom: '0.75rem' }}>
            {lg ? 'Chargement...' : m === 'login' ? 'Se connecter' : 'Créer mon compte'}
          </button>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontSize: '0.82rem', color: 'var(--muted)' }}>
            {m === 'login' ? (
              <>
                <span>Pas de compte ?</span>
                <button type="button" onClick={() => { sm('register'); ser(null); ssm(null); }} style={{ color: 'var(--brand)', fontWeight: 900, padding: 0 }}>S'inscrire</button>
              </>
            ) : (
              <>
                <span>Déjà inscrit ?</span>
                <button type="button" onClick={() => { sm('login'); ser(null); ssm(null); }} style={{ color: 'var(--brand)', fontWeight: 900, padding: 0 }}>Se connecter</button>
              </>
            )}
          </div>
        </form>
        <div style={{ padding: '1rem 1.5rem 1.5rem', borderTop: '1px solid var(--line-soft)', background: '#f8fafc' }}>
          <p style={{ fontSize: '0.78rem', color: 'var(--muted)', textAlign: 'center', marginBottom: '10px', lineHeight: 1.5 }}>Toutes les commandes et factures sont liées à votre numéro de téléphone. La direction vous contactera pour confirmer votre commande.</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center', fontSize: '0.82rem', fontWeight: 800, color: 'var(--brand)' }}>
            <Icon name="phone" size={16} />
            <span>{ap}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
