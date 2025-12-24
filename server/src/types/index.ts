import { Request } from 'express';

type UserType = 'PATIENT' | 'DRIVER' | 'PROFESSIONAL' | 'ADMIN';
type UserStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'PENDING_VERIFICATION';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    userType: string;
    status?: string;
  };
}

export interface LocationData {
  driverId: string;
  missionId: string;
  latitude: number;
  longitude: number;
  timestamp: number;
}

export interface OrderJoinData {
  orderId: string;
  userId: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginationParams {
  page: number;
  limit: number;
  skip: number;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData extends LoginCredentials {
  firstName: string;
  lastName: string;
  phone?: string;
  userType: UserType;
}

export interface OAuthData {
  provider: string;
  providerId: string;
  email: string;
  firstName?: string;
  lastName?: string;
  profileImage?: string;
}

export interface ProfessionalRegistration {
  businessName: string;
  businessType: 'PHARMACY' | 'DOCTOR' | 'CLINIC';
  licenseNumber: string;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
  phone?: string;
  website?: string;
}

export interface CreateOrderData {
  pharmacyId: string;
  items: OrderItemData[];
  deliveryType: 'PICKUP' | 'DELIVERY';
  deliveryAddress?: string;
  deliveryLatitude?: number;
  deliveryLongitude?: number;
  notes?: string;
}

export interface OrderItemData {
  medicineName: string;
  dosage: string;
  form: string;
  quantity: number;
  unitPrice: number;
}

export interface PaymentData {
  orderId?: string;
  subscriptionId?: string;
  amount: number;
  paymentMethod: 'WAVE' | 'ORANGE_MONEY' | 'FREE_MONEY' | 'CARD';
  phoneNumber?: string;
}

export interface SubscriptionData {
  plan: 'PLAN_3_MONTHS' | 'PLAN_6_MONTHS' | 'PLAN_12_MONTHS';
  autoRenew?: boolean;
}
