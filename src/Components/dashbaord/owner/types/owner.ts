export type VehicleStatus = "Available" | "Rented" | "Unpublished";

export type BookingStatus =
  | "Pending Approval"
  | "Approved"
  | "Rejected"
  | "Active"
  | "Completed";

export type PaymentStatus = "Paid" | "Pending" | "Refunded";

export interface Vehicle {
  id: string;
  name: string;
  brand: string;
  model: string;
  year: number;
  category: string;
  registrationInfo: string;
  description: string;
  dailyPrice: number;
  location: string;
  transmission: "Automatic" | "Manual";
  fuelType: "Electric" | "Hybrid" | "Petrol" | "Diesel";
  seatingCapacity: number;
  features: string[];
  images: string[];
  status: VehicleStatus;
  trips: number;
  rating: number;
  reviewsCount: number;
}

export interface Booking {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  vehicleId: string;
  vehicleName: string;
  startDate: string;
  endDate: string;
  durationDays: number;
  totalAmount: number;
  paymentStatus: PaymentStatus;
  status: BookingStatus;
  pickupLocation: string;
  notes?: string;
}

export interface PayoutRecord {
  id: string;
  date: string;
  method: string;
  reference: string;
  amount: number;
  status: "Completed" | "Processing" | "Failed";
}

export interface OwnerReview {
  id: string;
  customerName: string;
  vehicleName: string;
  rating: number;
  comment: string;
  date: string;
  reply?: string;
}