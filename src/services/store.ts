import type {
  UserProfile, UserRole, Business, Category, Product, Order, CompanySettings,
  CartItem, OrderStatus, ApprovalStatus, BusinessType,
} from '../types';

const PREFIX = 'marche_b2b_';
const KEY_USER = `${PREFIX}current_user`;
const KEY_BUSINESS = `${PREFIX}current_business`;
const KEY_PRODUCTS = `${PREFIX}products`;
const KEY_CATEGORIES = `${PREFIX}categories`;
const KEY_ORDERS = `${PREFIX}orders`;
const KEY_BUSINESSES = `${PREFIX}all_businesses`;
const KEY_SETTINGS = `${PREFIX}settings`;
const KEY_CART = `${PREFIX}cart`;
const KEY_FAVORITES = `${PREFIX}favorites`;
const KEY_LOCAL_IMAGES = `${PREFIX}local_images`;

export const ADMIN_PHONE = '0707296123';

function getStored<T>(key: string, def: T): T {
  try { const i = localStorage.getItem(key); return i ? JSON.parse(i) : def; } catch { return def; }
}
function setStored<T>(key: string, v: T): void { try { localStorage.setItem(key, JSON.stringify(v)); } catch {} }

export function generateUUID(): string {
  return crypto.randomUUID?.() || 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0; const v = c === 'x' ? r : (r & 0x3) | 0x8; return v.toString(16);
  });
}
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
export function setLocalImage(id: string, url: string): void {
  try { const imgs = getStored<Record<string, string>>(KEY_LOCAL_IMAGES, {}); imgs[id] = url; setStored(KEY_LOCAL_IMAGES, imgs); } catch {}
}
export function getLocalImage(id: string): string | null {
  try { return getStored<Record<string, string>>(KEY_LOCAL_IMAGES, {})[id] || null; } catch { return null; }
}
export function removeLocalImage(id: string): void {
  try { const imgs = getStored<Record<string, string>>(KEY_LOCAL_IMAGES, {}); delete imgs[id]; setStored(KEY_LOCAL_IMAGES, imgs); } catch {}
}

class StoreService {
  private currentUser: UserProfile | null = null;
  private currentBusiness: Business | null = null;
  private cart: CartItem[] = [];
  private listeners: Set<() => void> = new Set();
  private memoryProducts: Product[] = [];
  private memoryCategories: Category[] = [];

  constructor() { this.init(); if (typeof window !== 'undefined') window.addEventListener('storage', () => this.notify()); }
  private init() {
    const p = getStored<Product[]>(KEY_PRODUCTS, []);
    if (!p || p.length < 5) { setStored(KEY_PRODUCTS, INITIAL_PRODUCTS); this.memoryProducts = [...INITIAL_PRODUCTS]; for (const p of INITIAL_PRODUCTS) if (p.imageUrl && !getLocalImage(p.id)) setLocalImage(p.id, p.imageUrl); }
    else this.memoryProducts = p;
    const c = getStored<Category[]>(KEY_CATEGORIES, []);
    if (!c || c.length === 0) { setStored(KEY_CATEGORIES, INITIAL_CATEGORIES); this.memoryCategories = [...INITIAL_CATEGORIES]; }
    else this.memoryCategories = c;
    if (!localStorage.getItem(KEY_SETTINGS)) setStored(KEY_SETTINGS, INITIAL_COMPANY_SETTINGS);
    if (!localStorage.getItem(KEY_CART)) setStored(KEY_CART, []);
    this.cart = getStored<CartItem[]>(KEY_CART, []);
  }
  public subscribe(l: () => void): () => void { this.listeners.add(l); return () => this.listeners.delete(l); }
  public notify() { this.listeners.forEach(l => l()); }
  public getCurrentUser(): UserProfile | null { return this.currentUser; }
  public getCurrentBusiness(): Business | null { return this.currentBusiness; }
  public async loginByPhone(phone: string, password: string): Promise<{ success: boolean; role: UserRole; error?: string }> {
    const norm = normalizePhone(phone);
    if (!norm) return { success: false, role: 'customer', error: 'Téléphone invalide.' };
    if (!password) return { success: false, role: 'customer', error: 'Mot de passe requis.' };
    if (norm === normalizePhone(ADMIN_PHONE) && password === 'admin123') {
      const now = new Date().toISOString();
      this.currentUser = { id: 'admin-001', fullName: 'Direction', phone: ADMIN_PHONE, role: 'admin', createdAt: now, lastSeenAt: now };
      this.currentBusiness = null;
      setStored(KEY_USER, this.currentUser); setStored(KEY_BUSINESS, null); this.notify();
      return { success: true, role: 'admin' };
    }
    const bizs = getStored<Business[]>(KEY_BUSINESSES, []);
    const biz = bizs.find(b => normalizePhone(b.phone || '') === norm && b.password === password);
    if (!biz) return { success: false, role: 'customer', error: 'Téléphone ou mot de passe incorrect.' };
    if (biz.approvalStatus === 'rejected') return { success: false, role: 'customer', error: 'Compte désactivé.' };
    const now = new Date().toISOString();
    this.currentUser = { id: biz.ownerId, fullName: biz.contactName || biz.businessName, phone: biz.phone || '', role: 'customer', createdAt: biz.createdAt, lastSeenAt: now };
    this.currentBusiness = { ...biz, lastSeenAt: now };
    setStored(KEY_USER, this.currentUser); setStored(KEY_BUSINESS, this.currentBusiness); this.notify();
    return { success: true, role: 'customer' };
  }
  public async registerClient(params: { fullName: string; phone: string; password: string; businessName: string; businessType: BusinessType; city: string; contactName?: string }): Promise<{ success: boolean; error?: string }> {
    const norm = normalizePhone(params.phone);
    if (!norm || norm.length < 11) return { success: false, error: 'Téléphone invalide.' };
    if (!params.password || params.password.length < 6) return { success: false, error: 'Mot de passe (6+).' };
    const bizs = getStored<Business[]>(KEY_BUSINESSES, []);
    if (bizs.some(b => normalizePhone(b.phone || '') === norm)) return { success: false, error: 'Déjà inscrit.' };
    const biz: Business = {
      id: generateUUID(), ownerId: generateUUID(), businessName: params.businessName.trim(),
      businessType: params.businessType, city: params.city.trim(), approvalStatus: 'pending', createdAt: new Date().toISOString(),
      contactName: params.contactName || params.fullName, phone: params.phone, password: params.password,
    };
    bizs.push(biz); setStored(KEY_BUSINESSES, bizs); this.notify();
    return { success: true };
  }
  public async logout(): Promise<void> {
    this.currentUser = null; this.currentBusiness = null;
    localStorage.removeItem(KEY_USER); localStorage.removeItem(KEY_BUSINESS); this.notify();
  }
  public getProducts(): Promise<Product[]> { return Promise.resolve([...this.memoryProducts]); }
  public getProductsSync(): Product[] { return [...this.memoryProducts]; }
  public getProduct(id: string): Product | undefined { return this.memoryProducts.find(p => p.id === id); }
  public async saveProduct(product: Product): Promise<void> {
    const i = this.memoryProducts.findIndex(p => p.id === product.id);
    if (i >= 0) this.memoryProducts[i] = { ...product, updatedAt: new Date().toISOString() };
    else this.memoryProducts.push({ ...product, createdAt: new Date().toISOString() });
    setStored(KEY_PRODUCTS, this.memoryProducts);
    if (product.imageUrl && product.imageUrl.startsWith('data:')) setLocalImage(product.id, product.imageUrl);
    this.notify();
  }
  public async deleteProduct(id: string): Promise<void> {
    this.memoryProducts = this.memoryProducts.filter(p => p.id !== id);
    setStored(KEY_PRODUCTS, this.memoryProducts); removeLocalImage(id); this.notify();
  }
  public async updateProductPrice(id: string, price: number, isAvailable: boolean): Promise<void> {
    const p = this.memoryProducts.find(x => x.id === id);
    if (p) { p.price = price; p.isAvailable = isAvailable; setStored(KEY_PRODUCTS, this.memoryProducts); this.notify(); }
  }
  public getCategories(): Promise<Category[]> { return Promise.resolve([...this.memoryCategories]); }
  public getCategoriesSync(): Category[] { return [...this.memoryCategories]; }
  public getCompanySettings(): Promise<CompanySettings> { return Promise.resolve(getStored<CompanySettings>(KEY_SETTINGS, INITIAL_COMPANY_SETTINGS)); }
  public getCompanySettingsSync(): CompanySettings { return getStored<CompanySettings>(KEY_SETTINGS, INITIAL_COMPANY_SETTINGS); }
  public getBusinesses(): Promise<Business[]> { return Promise.resolve(getStored<Business[]>(KEY_BUSINESSES, [])); }
  public getBusinessesSync(): Business[] { return getStored<Business[]>(KEY_BUSINESSES, []); }
  public async updateBusinessStatus(id: string, status: ApprovalStatus): Promise<void> {
    const list = getStored<Business[]>(KEY_BUSINESSES, []);
    const b = list.find(x => x.id === id);
    if (b) { b.approvalStatus = status; setStored(KEY_BUSINESSES, list); this.notify(); }
  }
  public async deleteBusiness(id: string): Promise<void> {
    setStored(KEY_BUSINESSES, getStored<Business[]>(KEY_BUSINESSES, []).filter(x => x.id !== id)); this.notify();
  }
  public getOrders(): Promise<Order[]> { return Promise.resolve(getStored<Order[]>(KEY_ORDERS, [])); }
  public getOrdersSync(): Order[] { return getStored<Order[]>(KEY_ORDERS, []); }
  public async saveOrder(order: Order): Promise<void> {
    const list = getStored<Order[]>(KEY_ORDERS, []); const i = list.findIndex(o => o.id === order.id);
    if (i >= 0) list[i] = order; else list.push(order);
    setStored(KEY_ORDERS, list); this.notify();
  }
  public async deleteOrder(id: string): Promise<void> {
    setStored(KEY_ORDERS, getStored<Order[]>(KEY_ORDERS, []).filter(o => o.id !== id)); this.notify();
  }
  public async updateOrderStatus(id: string, status: OrderStatus): Promise<void> {
    const list = getStored<Order[]>(KEY_ORDERS, []); const o = list.find(x => x.id === id);
    if (o) { o.status = status; o.updatedAt = new Date().toISOString(); setStored(KEY_ORDERS, list); this.notify(); }
  }
  public getCart(): CartItem[] { return [...this.cart]; }
  public addToCart(product: Product, quantity: number): void {
    const ex = this.cart.find(i => i.product.id === product.id);
    if (ex) ex.quantity += quantity; else this.cart.push({ product, quantity });
    setStored(KEY_CART, this.cart); this.notify();
  }
  public removeFromCart(productId: string): void {
    this.cart = this.cart.filter(i => i.product.id !== productId);
    setStored(KEY_CART, this.cart); this.notify();
  }
  public clearCart(): void { this.cart = []; setStored(KEY_CART, []); this.notify(); }
  public setCartQuantity(productId: string, quantity: number): void {
    const item = this.cart.find(i => i.product.id === productId);
    if (item) item.quantity = Math.max(0, quantity);
    this.cart = this.cart.filter(i => i.quantity > 0);
    setStored(KEY_CART, this.cart); this.notify();
  }
  public getFavorites(): string[] { return getStored<string[]>(KEY_FAVORITES, []); }
  public toggleFavorite(productId: string): void {
    const favs = this.getFavorites();
    if (favs.includes(productId)) { const i = favs.indexOf(productId); favs.splice(i, 1); }
    else favs.push(productId);
    setStored(KEY_FAVORITES, favs); this.notify();
  }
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
  companyName: 'Marché B2B', tagline: 'Fruits & Légumes en Gros', phone: '0707296123', whatsapp: '0707296123',
  email: '', address: '', city: 'Casablanca', minOrderDefault: 0, ice: '', rc: '', ifCode: '', patente: '',
  cnss: '', capital: '', rib: '',
};
