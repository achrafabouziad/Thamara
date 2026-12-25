import React, { useState } from 'react';
import { store } from '../services/store';
import { Icon } from '../components/Icon';

interface AuthPageProps { im?: 'login' | 'register'; os: ({ user, role }: { user: any; role: 'admin' | 'customer' }) => void; bn?: string; ap?: string; }

export const AuthPage: React.FC<AuthPageProps> = ({ im = 'login', os, bn = 'Marché B2B', ap = '0707296123' }) => {
  const [m, sm] = useState<'login' | 'register'>(im);
  const [ph, sph] = useState(''); const [pw, spw] = useState('');
  const [fn, sfn] = useState(''); const [bn2, sbn2] = useState(''); const [bt, sbt] = useState('restaurant');
  const [ct, sct] = useState('Casablanca'); const [cn, scn] = useState('');
  const [lg, slg] = useState(false); const [er, ser] = useState<string | null>(null); const [sm2, ssm] = useState<string | null>(null);

  const hl = e => { e.preventDefault(); ser(null); ssm(null); slg(true); setTimeout(async () => { const r = await store.loginByPhone(ph, pw); if (r.success) os({ user: store.getCurrentUser(), role: r.role }); else ser(r.error || 'Erreur de connexion.'); slg(false); }, 100); };

  const hr = e => { e.preventDefault(); ser(null); ssm(null); slg(true); setTimeout(async () => { const r = await store.registerClient({ fullName: fn, phone: ph, password: pw, businessName: bn2, businessType: bt, city: ct, contactName: cn || fn }); if (r.success) { ssm('Compte créé en attente de validation par la direction.'); setTimeout(() => sm('login'), 2500); } else ser(r.error || 'Erreur lors de l inscription.'); slg(false); }, 100); };

  return React.createElement('div', { style: { minHeight: '100dvh', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '10px 16px' } },
    React.createElement('div', { style: { width: '100%', maxWidth: 430, background: '#fff', borderRadius: '24px', boxShadow: '0 20px 40px -8px rgb(0 0 0 / 0.12)', border: '1px solid var(--line-soft)', overflow: 'hidden', display: 'flex', flexDirection: 'column' } },
      React.createElement('div', { style: { background: 'linear-gradient(135deg, var(--brand), #044532)', color: '#fff', padding: '2rem 1.5rem 1.75rem', textAlign: 'center' } },
        React.createElement('div', { style: { width: 48, height: 48, borderRadius: 14, background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', fontSize: '1.5rem' } }, 'M'),
        React.createElement('div', { style: { fontSize: '1.35rem', fontWeight: 900, letterSpacing: '-0.02em', marginBottom: '4px' } }, bn),
        React.createElement('div', { style: { fontSize: '0.82rem', opacity: 0.9, fontWeight: 700 } }, m === 'login' ? 'Connexion par téléphone' : 'Création de compte professionnel')
      ),
      m === 'login' && React.createElement('div', { style: { padding: '1rem 1.5rem', background: '#eff6ff', borderBottom: '1px solid #bfdbfe' } },
        React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.78rem', color: '#0369a1', fontWeight: 800 } },
          React.createElement(Icon, { name: 'shield-check', size: 14 }),
          React.createElement('span', null, 'Direction : ' + ap + ' • mot de passe admin123')
        )
      ),
      React.createElement('form', { style: { padding: '1.5rem' }, onSubmit: m === 'login' ? hl : hr },
        er && React.createElement('div', { style: { background: '#fef2f2', color: '#b91c1c', padding: '0.7rem 0.9rem', borderRadius: 10, fontSize: '0.82rem', fontWeight: 800, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 8 } }, React.createElement(Icon, { name: 'alert-circle', size: 16 }), React.createElement('span', null, er)),
        sm2 && React.createElement('div', { style: { background: '#f0fdf4', color: '#15803d', padding: '0.7rem 0.9rem', borderRadius: 10, fontSize: '0.82rem', fontWeight: 800, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 8 } }, React.createElement(Icon, { name: 'check-circle', size: 16 }), React.createElement('span', null, sm2)),
        React.createElement('div', { className: 'form-field' }, React.createElement('label', { className: 'label' }, 'Numéro de téléphone'), React.createElement('input', { type: 'tel', placeholder: '06 12 34 56 78', value: ph, onChange: e => sph(e.target.value), autoComplete: 'tel' })),
        m === 'login' && React.createElement('div', { className: 'form-field' }, React.createElement('label', { className: 'label' }, 'Mot de passe'), React.createElement('input', { type: 'password', placeholder: '••••••', value: pw, onChange: e => spw(e.target.value), autoComplete: 'current-password' })),
        m === 'register' && React.createElement(React.Fragment, null,
          React.createElement('div', { className: 'form-field' }, React.createElement('label', { className: 'label' }, 'Nom complet / Responsable'), React.createElement('input', { type: 'text', placeholder: 'Ahmed Bennani', value: fn, onChange: e => sfn(e.target.value) })),
          React.createElement('div', { className: 'form-field' }, React.createElement('label', { className: 'label' }, 'Nom de l établissement'), React.createElement('input', { type: 'text', placeholder: 'Restaurant La Palmeraie', value: bn2, onChange: e => sbn2(e.target.value) })),
          React.createElement('div', { className: 'form-field' }, React.createElement('label', { className: 'label' }, 'Type d établissement'), React.createElement('select', { value: bt, onChange: e => sbt(e.target.value as any) },
            React.createElement('option', { value: 'restaurant' }, 'Restaurant'), React.createElement('option', { value: 'cafe' }, 'Café'), React.createElement('option', { value: 'hotel' }, 'Hôtel'), React.createElement('option', { value: 'caterer' }, 'Traiteur'), React.createElement('option', { value: 'other' }, 'Autre')
          )),
          React.createElement('div', { className: 'form-field' }, React.createElement('label', { className: 'label' }, 'Ville'), React.createElement('input', { type: 'text', value: ct, onChange: e => sct(e.target.value), placeholder: 'Casablanca' })),
          React.createElement('div', { className: 'form-field' }, React.createElement('label', { className: 'label' }, 'Nom du contact (optionnel)'), React.createElement('input', { type: 'text', value: cn, onChange: e => scn(e.target.value), placeholder: 'Même responsable que ci-dessus' })),
          React.createElement('div', { className: 'form-field' }, React.createElement('label', { className: 'label' }, 'Mot de passe'), React.createElement('input', { type: 'password', placeholder: '•••••• (min 6)', value: pw, onChange: e => spw(e.target.value) })),
          React.createElement('p', { style: { fontSize: '0.78rem', color: 'var(--muted)', marginBottom: '1rem' } }, 'Votre compte sera validé par la direction. Vous recevrez un appel de confirmation.')
        ),
        React.createElement('button', { className: 'btn btn-primary btn-full', disabled: lg, style: { fontSize: '0.95rem', padding: '0.9rem 1.5rem', marginBottom: '0.75rem' } },
          lg ? 'Chargement...' : m === 'login' ? 'Se connecter' : 'Créer mon compte'
        ),
        React.createElement('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontSize: '0.82rem', color: 'var(--muted)' } },
          m === 'login' ? React.createElement(React.Fragment, null,
            React.createElement('span', null, 'Pas de compte ?'),
            React.createElement('button', { type: 'button', onClick: () => { sm('register'); ser(null); ssm(null); }, style: { color: 'var(--brand)', fontWeight: 900, padding: 0 } }, 'S\'inscrire')
          ) : React.createElement(React.Fragment, null,
            React.createElement('span', null, 'Déjà inscrit ?'),
            React.createElement('button', { type: 'button', onClick: () => { sm('login'); ser(null); ssm(null); }, style: { color: 'var(--brand)', fontWeight: 900, padding: 0 } }, 'Se connecter')
          )
        )
      ),
      React.createElement('div', { style: { padding: '1rem 1.5rem 1.5rem', borderTop: '1px solid var(--line-soft)', background: '#f8fafc' } },
        React.createElement('p', { style: { fontSize: '0.78rem', color: 'var(--muted)', textAlign: 'center', marginBottom: '10px', lineHeight: 1.5 } }, 'Toutes les commandes et factures sont liées à votre numéro de téléphone. La direction vous contactera pour confirmer votre commande.'),
        React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center', fontSize: '0.82rem', fontWeight: 800, color: 'var(--brand)' } },
          React.createElement(Icon, { name: 'phone', size: 16 }),
          React.createElement('span', null, ap)
        )
      )
    )
  );
};
