export type ShipmentStatus =
  | 'Shipment Created'
  | 'Processing'
  | 'Picked Up'
  | 'In Transit'
  | 'Arrived at Facility'
  | 'Departed Facility'
  | 'Customs Clearance'
  | 'Out for Delivery'
  | 'Delivered'
  | 'On Hold'
  | 'Delayed'
  | 'Exception';

export type AdminRole = 'super_admin' | 'admin';

export interface TrackingEvent {
  id: string;
  status: ShipmentStatus;
  location: string;
  description: string;
  timestamp: string; // ISO date string
  date: string; // Formatted date e.g. "08 Aug 2026"
  time: string; // Formatted time e.g. "10:30 AM"
  image?: string;
  note?: string;
}

export interface Shipment {
  id: string;
  trackingNumber: string;
  senderName: string;
  senderPhone?: string;
  senderAddress?: string;
  recipientName: string;
  recipientPhone?: string;
  recipientAddress?: string;
  originCountry: string;
  originCity: string;
  originFacility: string;
  destinationCountry: string;
  destinationCity: string;
  destinationFacility: string;
  shipmentType: string;
  packageDescription: string;
  weight?: string;
  dimensions?: string;
  estimatedDelivery: string;
  currentLocation: string;
  currentStatus: ShipmentStatus;
  shipmentImage?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  createdByAdminId?: string;
  history?: TrackingEvent[];
}

export type AdminAccessScope = 'all' | 'own';

export interface AdminAccount {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  slug?: string;
  accessScope?: AdminAccessScope;
  hasPasscode?: boolean;
  status: 'Active' | 'Suspended';
  createdAt: string;
  lastLoginAt?: string;
  createdBy?: string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  slug?: string;
  accessScope?: AdminAccessScope;
  isAdmin: boolean;
  isSuperAdmin: boolean;
}

export interface ResolvedAdminPanel {
  exists: boolean;
  type: 'super_admin' | 'admin';
  name: string;
  slug: string;
  suspended?: boolean;
}

export interface CustomerProfile {
  uid: string;
  fullName: string;
  email: string;
  phone?: string;
  company?: string;
  address?: string;
  role: 'customer';
  status: 'Active' | 'VIP' | 'Suspended';
  createdAt: string;
  notes?: string;
  trackingNumbers?: string[];
}

export interface ChatMessage {
  id: string;
  sender: 'customer' | 'admin';
  senderName: string;
  text: string;
  timestamp: string;
}

export interface SupportChatSession {
  chatId: string;
  userId: string;
  userName: string;
  userEmail: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadAdmin: boolean;
  unreadCustomer: boolean;
  status: 'open' | 'resolved' | 'pending';
}

export interface PickupRequest {
  id: string;
  ticketId: string;
  contactName: string;
  company?: string;
  email: string;
  phone?: string;
  streetAddress: string;
  city: string;
  postalCode?: string;
  country: string;
  pickupDate: string;
  timeWindow: string;
  packagesCount: number;
  totalWeightKg: number;
  instructions?: string;
  status: 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';
  createdAt: string;
}

export interface DeliveryPreference {
  id: string;
  referenceId: string;
  trackingNumber: string;
  actionType: string;
  note?: string;
  deliveryTimeWindow?: string;
  status: 'Pending' | 'Applied' | 'Completed' | 'Cancelled';
  createdAt: string;
}

export interface SupportContact {
  phone: string;
  email: string;
  updatedAt?: string;
}

export interface AppConfig {
  adminPath: string;
  storageMode: 'upstash' | 'memory';
  cloudinaryEnabled: boolean;
  supportContact: SupportContact;
}

export interface IntegrationStatus {
  storageMode: 'upstash' | 'memory';
  upstashConfigured: boolean;
  upstashConnected: boolean;
  cloudinaryConfigured: boolean;
  cloudinaryFolder: string;
  adminPath: string;
  envAuthConfigured: boolean;
  sessionSecretConfigured: boolean;
}

export interface DashboardStats {
  totalShipments: number;
  inTransit: number;
  delivered: number;
  pending: number;
  delayed: number;
}
