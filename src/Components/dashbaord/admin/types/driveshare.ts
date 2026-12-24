export type UserRole = "CUSTOMER" | "OWNER" | "ADMIN";
export type AccountStatus = "Active" | "Blocked" | "Pending";
export type VehicleApprovalStatus = "Pending" | "Approved" | "Rejected";
export type BookingStatus = "Pending" | "Confirmed" | "Active" | "Completed" | "Cancelled";
export type PaymentStatus = "Paid" | "Processing" | "Failed" | "Refunded";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: AccountStatus;
  tripsOrFleet: number;
  joinedAt: string;
}

export interface AdminVehicle {
  id: string;
  name: string;
  ownerName: string;
  category: string;
  dailyPrice: number;
  seats: number;
  transmission: "Automatic" | "Manual";
  fuel: "EV" | "Hybrid" | "Petrol";
  location: string;
  image: string;
  approvalStatus: VehicleApprovalStatus;
}

export interface BookingDraft {
  vehicleId: string;
  pickupDate: string;
  returnDate: string;
  pickupLocation: string;
  driverName: string;
  driverEmail: string;
  driverPhone: string;
  licenseNumber: string;
  addInsurance: boolean;
  addChildSeat: boolean;
  paymentGateway: "SSLCommerz Sandbox" | "Card" | "Mobile Banking";
  transactionRef?: string;
}