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
  history?: TrackingEvent[];
}

export interface AdminUser {
  uid: string;
  email?: string;
  isAdmin: boolean;
}

export interface CustomerProfile {
  uid: string;
  fullName: string;
  email: string;
  phone?: string;
  company?: string;
  address?: string;
  role: 'customer' | 'admin';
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

export interface DashboardStats {
  totalShipments: number;
  inTransit: number;
  delivered: number;
  pending: number;
  delayed: number;
}
