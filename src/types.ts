export type UserRole = 'admin' | 'customer';
export type BusinessType = 'restaurant' | 'cafe' | 'hotel' | 'caterer' | 'other';
export type ApprovalStatus = 'pending' | 'approved' | 'rejected' | 'suspended';
export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'cancelled';
export type ProductUnit = 'kg' | 'caisse' | 'carton' | 'botte' | 'piece';

export interface UserProfile {
  id: string; fullName: string; phone: string; role: UserRole; createdAt: string; lastSeenAt?: string;
}
export interface Business {
  id: string; ownerId: string; businessName: string; businessType: BusinessType; city: string;
  approvalStatus: ApprovalStatus; createdAt: string; contactName?: string; phone?: string; email?: string;
  ice?: string; lastSeenAt?: string; password?: string;
}
export interface Category {
  id: string; name: string; slug: string; description?: string; imageUrl: string; isActive: boolean;
}
export interface Product {
  id: string; categoryId: string; name: string; description: string; imageUrl: string; unit: ProductUnit;
  price: number; minimumQuantity: number; isAvailable: boolean; origin?: string; badge?: string;
  createdAt?: string; updatedAt?: string;
}
export interface CartItem { product: Product; quantity: number; }
export interface OrderItem {
  id?: string; orderId?: string; productId: string; productNameSnapshot: string; unitSnapshot: ProductUnit;
  unitPriceSnapshot: number; quantity: number; lineTotal: number;
}
export interface Order {
  id: string; orderNumber: string; customerId: string; customerName?: string; customerPhone?: string;
  customerUsername?: string; customerIce?: string; businessId?: string; businessName?: string;
  businessType?: BusinessType; status: OrderStatus; subtotal: number; total: number;
  customerNotes?: string; rejectionReason?: string; items: OrderItem[]; createdAt: string; updatedAt: string;
  viaPhone?: boolean; source?: 'web' | 'phone';
}
export interface CompanySettings {
  companyName: string; tagline: string; phone: string; whatsapp: string; email: string; address: string;
  city?: string; minOrderDefault: number; ice: string; rc: string; ifCode: string; patente: string;
  cnss: string; capital: string; rib: string;
}
export interface CreateManualOrderItem {
  productId: string; productName: string; unit: string; unitPrice: number; quantity: number;
}
export interface CreateManualOrderParams {
  businessId?: string; businessName?: string; customerName: string; customerPhone: string;
  customerUsername?: string; customerIce?: string; status?: OrderStatus; customerNotes?: string;
  items: CreateManualOrderItem[]; viaPhone?: boolean;
}
