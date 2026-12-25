import type { UserProfile, UserRole, Business, Category, Product, Order, CompanySettings, CartItem, OrderStatus, ApprovalStatus, BusinessType } from '../types';

const PREFIX = 'marche_b2b_';
function gs<T>(key: string, def: T): T { try { const i = localStorage.getItem(key); return i ? JSON.parse(i) : def; } catch { return def; } }
function ss<T>(key: string, v: T): void { try { localStorage.setItem(key, JSON.stringify(v)); } catch {} }

export const ADMIN_PHONE = '0707296123';

export function generateUUID(): string { return crypto.randomUUID?.() || 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; const v = c === 'x' ? r : (r & 0x3) | 0x8; return v.toString(16); }); }
export function normalizePhone(raw: string): string {
  let d = (raw || '').replace(/[^0-9]/g, '');
  if (!d) return '';
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith('2120') && d.length === 13) d = '212' + d.slice(4);
  if (d.startsWith('0') && d.length === 10) return '212' + d.slice(1);
  if ((d.startsWith('6') || d.startsWith('7') || d.startsWith('5')) && d.length === 9) return '212' + d;
  return d;
}

export function compressImageFile(file: File, maxSize = 800, quality = 0.8): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader(); reader.readAsDataURL(file);
    reader.onload = (ev) => {
      const img = new Image(); img.src = ev.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let w = img.width, h = img.height;
        if (w > maxSize || h > maxSize) { const r = Math.min(maxSize / w, maxSize / h); w *= r; h *= r; }
        canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext('2d'); if (!ctx) return reject(new Error('Canvas non disponible'));
        ctx.drawImage(img, 0, 0, w, h); resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
    };
    reader.onerror = reject;
  });
}
export function setLocalImage(id: string, url: string): void { try { const imgs = gs(PREFIX + 'local_images', {}); imgs[id] = url; ss(PREFIX + 'local_images', imgs); } catch {} }
export function getLocalImage(id: string): string | null { try { return gs(PREFIX + 'local_images', {})[id] || null; } catch { return null; } }

class StoreService {
  private currentUser: UserProfile | null = null;
  private currentBusiness: Business | null = null;
  private cart: CartItem[] = [];
  private listeners: Set<() => void> = new Set();
  private memoryProducts: Product[] = [];
  private memoryCategories: Category[] = [];

  constructor() { this.init(); if (typeof window !== 'undefined') window.addEventListener('storage', () => this.notify()); }
  private init() {
    const p = gs<Product[]>(PREFIX + 'products', []);
    if (!p || p.length < 5) { ss(PREFIX + 'products', INITIAL_PRODUCTS); this.memoryProducts = [...INITIAL_PRODUCTS]; for (const p of INITIAL_PRODUCTS) if (p.imageUrl && !getLocalImage(p.id)) setLocalImage(p.id, p.imageUrl); }
    else this.memoryProducts = p;
    const c = gs<Category[]>(PREFIX + 'categories', []);
    if (!c || c.length === 0) { ss(PREFIX + 'categories', INITIAL_CATEGORIES); this.memoryCategories = [...INITIAL_CATEGORIES]; }
    else this.memoryCategories = c;
    if (!localStorage.getItem(PREFIX + 'settings')) ss(PREFIX + 'settings', INITIAL_COMPANY_SETTINGS);
    if (!localStorage.getItem(PREFIX + 'cart')) ss(PREFIX + 'cart', []);
    this.cart = gs<CartItem[]>(PREFIX + 'cart', []);
  }
  public subscribe(l: () => void): () => void { this.listeners.add(l); return () => this.listeners.delete(l); }
  public notify() { this.listeners.forEach(l => l()); }
  public getCurrentUser(): UserProfile | null { return this.currentUser; }
  public getCurrentBusiness(): Business | null { return this.currentBusiness; }
  public async loginByPhone(phone: string, password: string): Promise<{ success: boolean; role: UserRole; error?: string }> {
    const n = normalizePhone(phone);
    if (!n) return { success: false, role: 'customer', error: 'Téléphone invalide.' };
    if (!password) return { success: false, role: 'customer', error: 'Mot de passe requis.' };
    if (n === normalizePhone(ADMIN_PHONE) && password === 'admin123') {
      const now = new Date().toISOString();
      this.currentUser = { id: 'admin-001', fullName: 'Direction', phone: ADMIN_PHONE, role: 'admin', createdAt: now, lastSeenAt: now };
      this.currentBusiness = null;
      ss(PREFIX + 'current_user', this.currentUser); ss(PREFIX + 'current_business', null); this.notify();
      return { success: true, role: 'admin' };
    }
    const bizs = gs<Business[]>(PREFIX + 'all_businesses', []);
    const b = bizs.find(b => np(b.phone || '') === n && b.password === password);
    if (!b) return { success: false, role: 'customer', error: 'Téléphone ou mot de passe incorrect.' };
    if (b.approvalStatus === 'rejected') return { success: false, role: 'customer', error: 'Compte désactivé.' };
    const now = new Date().toISOString();
    this.currentUser = { id: b.ownerId, fullName: b.contactName || b.businessName, phone: b.phone || '', role: 'customer', createdAt: b.createdAt, lastSeenAt: now };
    this.currentBusiness = { ...b, lastSeenAt: now };
    ss(PREFIX + 'current_user', this.currentUser); ss(PREFIX + 'current_business', this.currentBusiness); this.notify();
    return { success: true, role: 'customer' };
  }
  public async registerClient(params: { fullName: string; phone: string; password: string; businessName: string; businessType: BusinessType; city: string; contactName?: string }): Promise<{ success: boolean; error?: string }> {
    const n = np(p.phone);
    if (!n || n.length < 11) return { success: false, error: 'Téléphone invalide.' };
    if (!p.password || p.password.length < 6) return { success: false, error: 'Mot de passe (6+).' };
    const bizs = gs<Business[]>(PREFIX + 'all_businesses', []);
    if (bizs.some(b => np(b.phone || '') === n)) return { success: false, error: 'Déjà inscrit.' };
    const b: Business = { id: crypto.randomUUID(), ownerId: crypto.randomUUID(), businessName: p.businessName.trim(), businessType: p.businessType, city: p.city.trim(), approvalStatus: 'pending', createdAt: new Date().toISOString(), contactName: p.contactName || p.fullName, phone: p.phone, password: p.password };
    bizs.push(b); ss(PREFIX + 'all_businesses', bizs); this.notify();
    return { success: true };
  }
  public async logout(): Promise<void> { this.currentUser = null; this.currentBusiness = null; localStorage.removeItem(PREFIX + 'current_user'); localStorage.removeItem(PREFIX + 'current_business'); this.notify(); }
  public getProducts(): Promise<Product[]> { return Promise.resolve([...this.memoryProducts]); }
  public getProductsSync(): Product[] { return [...this.memoryProducts]; }
  public getProduct(id: string): Product | undefined { return this.memoryProducts.find(p => p.id === id); }
  public async saveProduct(product: Product): Promise<void> {
    const i = this.memoryProducts.findIndex(p => p.id === product.id);
    if (i >= 0) this.memoryProducts[i] = { ...product, updatedAt: new Date().toISOString() };
    else this.memoryProducts.push({ ...product, createdAt: new Date().toISOString() });
    ss(PREFIX + 'products', this.memoryProducts);
    if (product.imageUrl && product.imageUrl.startsWith('data:')) setLocalImage(product.id, product.imageUrl);
    this.notify();
  }
  public async deleteProduct(id: string): Promise<void> { this.memoryProducts = this.memoryProducts.filter(p => p.id !== id); ss(PREFIX + 'products', this.memoryProducts); this.notify(); }
  public async updateProductPrice(id: string, price: number, isAvailable: boolean): Promise<void> { const p = this.memoryProducts.find(x => x.id === id); if (p) { p.price = price; p.isAvailable = isAvailable; ss(PREFIX + 'products', this.memoryProducts); this.notify(); } }
  public getCategories(): Promise<Category[]> { return Promise.resolve([...this.memoryCategories]); }
  public getCategoriesSync(): Category[] { return [...this.memoryCategories]; }
  public getCompanySettings(): Promise<CompanySettings> { return Promise.resolve(gs(PREFIX + 'settings', INITIAL_COMPANY_SETTINGS)); }
  public getCompanySettingsSync(): CompanySettings { return gs(PREFIX + 'settings', INITIAL_COMPANY_SETTINGS); }
  public async saveCompanySettings(s: CompanySettings): Promise<void> { ss(PREFIX + 'settings', s); this.notify(); }
  public getBusinesses(): Promise<Business[]> { return Promise.resolve(gs(PREFIX + 'all_businesses', [])); }
  public getBusinessesSync(): Business[] { return gs(PREFIX + 'all_businesses', []); }
  public getOrders(): Promise<Order[]> { return Promise.resolve(gs(PREFIX + 'orders', [])); }
  public getOrdersSync(): Order[] { return gs(PREFIX + 'orders', []); }
  public async saveOrder(order: Order): Promise<void> { const l = gs(PREFIX + 'orders', []); const i = l.findIndex(o => o.id === order.id); if (i >= 0) l[i] = order; else l.push(order); ss(PREFIX + 'orders', l); this.notify(); }
  public async deleteOrder(id: string): Promise<void> { ss(PREFIX + 'orders', gs(PREFIX + 'orders', []).filter(o => o.id !== id)); this.notify(); }
  public async updateOrderStatus(id: string, status: OrderStatus): Promise<void> { const l = gs(PREFIX + 'orders', []); const o = l.find(x => x.id === id); if (o) { o.status = status; o.updatedAt = new Date().toISOString(); ss(PREFIX + 'orders', l); this.notify(); } }
  public async updateBusinessStatus(id: string, status: ApprovalStatus): Promise<void> { const l = gs(PREFIX + 'all_businesses', []); const b = list.find(x => x.id === id); if (b) { b.approvalStatus = status; ss(PREFIX + 'all_businesses', l); this.notify(); } }
  public async deleteBusiness(id: string): Promise<void> { ss(PREFIX + 'all_businesses', gs(PREFIX + 'all_businesses', []).filter(x => x.id !== id)); this.notify(); }
  public getCart(): CartItem[] { return [...this.cart]; }
  public addToCart(product: Product, quantity: number): void { const ex = this.cart.find(i => i.product.id === product.id); if (ex) ex.quantity += quantity; else this.cart.push({ product, quantity }); ss(PREFIX + 'cart', this.cart); this.notify(); }
  public removeFromCart(productId: string): void { this.cart = this.cart.filter(i => i.product.id !== productId); ss(PREFIX + 'cart', this.cart); this.notify(); }
  public clearCart(): void { this.cart = []; ss(PREFIX + 'cart', []); this.notify(); }
  public setCartQuantity(productId: string, quantity: number): void { const item = this.cart.find(i => i.product.id === productId); if (item) item.quantity = Math.max(0, quantity); this.cart = this.cart.filter(i => i.quantity > 0); ss(PREFIX + 'cart', this.cart); this.notify(); }
  public getFavorites(): string[] { return gs(PREFIX + 'favorites', []); }
  public toggleFavorite(productId: string): void { const favs = this.getFavorites(); if (favs.includes(productId)) { const i = favs.indexOf(productId); favs.splice(i, 1); } else favs.push(productId); ss(PREFIX + 'favorites', favs); this.notify(); }
  public isFavorite(productId: string): boolean { return this.getFavorites().includes(productId); }
}

export const store = new StoreService();

const INITIAL_CATEGORIES: Category[] = [
  { id: 'cat-legumes', name: 'Légumes Frais', slug: 'legumes', description: 'Légumes maraîchers.', imageUrl: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80', isActive: true },
  { id: 'cat-fruits', name: 'Fruits de Saison', slug: 'fruits', description: 'Fruits de saison.', imageUrl: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?auto=format&fit=crop&w=800&q=80', isActive: true },
  { id: 'cat-herbes', name: 'Herbes Aromatiques', slug: 'herbes-aromatiques', description: 'Herbes aromatiques.', imageUrl: 'https://images.unsplash.com/photo-1515543237350-b3eea1ec8082?auto=format&fit=crop&w=800&q=80', isActive: true },
  { id: 'cat-saison', name: 'Saisonniers & Rares', slug: 'saisonniers', description: 'Produits saisonniers.', imageUrl: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5c317?auto=format&fit=crop&w=800&q=80', isActive: true },
];
const INITIAL_PRODUCTS: Product[] = [
  { id: 'p1', categoryId: 'cat-legumes', name: 'Tomates Rondes Extra (Caisse)', description: 'Tomates fermes.', imageUrl: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=800&q=80', unit: 'caisse', price: 85, minimumQuantity: 2, isAvailable: true, origin: 'Souss-Massa', badge: 'Incontournable' },
  { id: 'p2', categoryId: 'cat-legumes', name: 'Pommes de Terre (Caisse)', description: 'Variété Spunta/Nicola.', imageUrl: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=800&q=80', unit: 'caisse', price: 110, minimumQuantity: 1, isAvailable: true, origin: 'Saïss', badge: 'Top Vente' },
  { id: 'p3', categoryId: 'cat-legumes', name: 'Oignons Jaunes Secs', description: 'Oignons de conservation.', imageUrl: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=800&q=80', unit: 'caisse', price: 75, minimumQuantity: 1, isAvailable: true, origin: 'Meknès-Fès' },
  { id: 'p4', categoryId: 'cat-fruits', name: 'Bananes Marocaines (Carton)', description: 'Bananes douces.', imageUrl: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=800&q=80', unit: 'carton', price: 180, minimumQuantity: 1, isAvailable: true, origin: 'Tamri', badge: 'Produit Local' },
  { id: 'p5', categoryId: 'cat-fruits', name: 'Oranges à Jus (Caisse)', description: 'Idéales pour bars.', imageUrl: 'https://images.unsplash.com/photo-1547514701-42782101795e?auto=format&fit=crop&w=800&q=80', unit: 'caisse', price: 90, minimumQuantity: 2, isAvailable: true, origin: 'Beni Mellal' },
  { id: 'p6', categoryId: 'cat-herbes', name: 'Menthe Fraîche', description: 'Menthe de Meknès.', imageUrl: 'https://images.unsplash.com/photo-1628556270448-4d4e4148e1b1?auto=format&fit=crop&w=800&q=80', unit: 'botte', price: 3, minimumQuantity: 10, isAvailable: true, origin: 'Chaouia', badge: 'Fleuron National' },
];
const INITIAL_COMPANY_SETTINGS: CompanySettings = {
  companyName: 'Marché B2B', tagline: 'Fruits & Légumes en Gros', phone: '0707296123', whatsapp: '0707296123', email: '', address: '', city: 'Casablanca', minOrderDefault: 0, ice: '', rc: '', ifCode: '', patente: '', cnss: '', capital: '', rib: '',
};
