export type PageRoute =
  | 'home'
  | 'about'
  | 'kitchen'
  | 'building'
  | 'brands'
  | 'contact'
  | 'account'
  | 'admin';

export type DivisionId = 'kitchen_home' | 'building_solutions' | 'sanitaryware';

export type UserRole =
  | 'super_admin'
  | 'sales_manager'
  | 'operations'
  | 'support'
  | 'customer';

export type AdminPermission =
  | 'analytics'
  | 'crm'
  | 'orders'
  | 'catalog'
  | 'distributors'
  | 'tasks'
  | 'employees'
  | 'cms';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  permissions: AdminPermission[];
  companyName?: string;
  gstin?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  active: boolean;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  division: DivisionId;
  description: string;
}

export interface Brand {
  id: string;
  name: string;
  origin: string;
  tier: 'Flagship House' | 'Strategic Partner' | 'OEM Specialist';
  specialty: string;
  foundedYear: number;
  partnershipStatus: 'active' | 'pending' | 'archived';
  website: string;
  description: string;
  featured: boolean;
  logoInitials: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  slug: string;
  division: DivisionId;
  category: string;
  brandId: string;
  brandName: string;
  priceInr: number;
  mrpInr: number;
  stock: number;
  finish: string;
  dimensions: string;
  material: string;
  warrantyYears: number;
  featured: boolean;
  imageUrl: string;
  specs: Record<string, string>;
  description: string;
  createdAt: string;
}

export interface OrderItem {
  productId: string;
  sku: string;
  name: string;
  finish: string;
  quantity: number;
  unitPriceInr: number;
  totalInr: number;
  imageUrl: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  state: string;
  pincode: string;
  gstin?: string;
  items: OrderItem[];
  subtotalInr: number;
  gstInr: number;
  shippingInr: number;
  totalInr: number;
  paymentMethod: 'razorpay' | 'cod';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignatureVerified?: boolean;
  orderStatus: 'placed' | 'confirmed' | 'dispatched' | 'delivered' | 'cancelled';
  createdAt: string;
}

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  enquiryType: 'general' | 'business' | 'distributor' | 'whatsapp';
  divisionInterest: string;
  budgetRange: string;
  message: string;
  status: 'new' | 'contacted' | 'qualified' | 'proposal' | 'won' | 'lost';
  assignedTo: string;
  source: string;
  createdAt: string;
  updatedAt: string;
}

export interface Distributor {
  id: string;
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  region: string;
  tier: 'Flagship' | 'Regional' | 'Authorized';
  annualCommitmentInr: number;
  activeShowrooms: number;
  status: 'pending' | 'active' | 'suspended';
  brandPartnerships: string[];
  createdAt: string;
}

export interface FollowUpTask {
  id: string;
  title: string;
  description: string;
  relatedLeadId?: string;
  relatedDistributorId?: string;
  assignedTo: string;
  dueDate: string;
  priority: 'high' | 'medium' | 'low';
  status: 'pending' | 'in_progress' | 'completed';
  createdAt: string;
}

export interface SiteContent {
  brandName: string;
  heroEyebrow: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroCtaLabel: string;
  heroImageUrl: string;
  aboutVision: string;
  aboutMission: string;
  aboutProfile: string;
  aboutImageUrl: string;
  kitchenBannerTitle: string;
  kitchenBannerSubtitle: string;
  kitchenImageUrl: string;
  buildingBannerTitle: string;
  buildingBannerSubtitle: string;
  buildingImageUrl: string;
  showroomImageUrl: string;
  whatsappNumber: string;
  contactEmail: string;
  contactPhone: string;
  hqAddress: string;
  freeShippingThresholdInr: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}
