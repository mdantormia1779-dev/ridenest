export type BookingStatus = 'Active' | 'Confirmed' | 'Completed' | 'Cancelled';
export type PaymentStatus = 'Paid' | 'Pending' | 'Refunded';

export interface CustomerBooking {
  id: string;
  vehicleId: string;
  vehicleName: string;
  vehicleType: string;
  thumbnail: string;
  rentalDates: string;
  pickupLocation: string;
  totalAmount: number;
  bookingStatus: BookingStatus;
  paymentStatus: PaymentStatus;
}

export const CUSTOMER_STATS = {
  totalBookings: 14,
  activeRentals: 2,
  completedRentals: 11,
  totalSpending: 2480,
};

export const CUSTOMER_BOOKINGS: CustomerBooking[] = [
  {
    id: 'RN-1042',
    vehicleId: '1',
    vehicleName: 'Porsche Taycan 4S',
    vehicleType: 'Electric Sedan',
    thumbnail:
      'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=400&q=80',
    rentalDates: 'Oct 12 - Oct 16, 2026',
    pickupLocation: 'Downtown Station',
    totalAmount: 740,
    bookingStatus: 'Active',
    paymentStatus: 'Paid',
  },
  {
    id: 'RN-1048',
    vehicleId: '5',
    vehicleName: 'BMW R 1250 GS Adventure',
    vehicleType: 'Motorcycle',
    thumbnail:
      'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=400&q=80',
    rentalDates: 'Oct 20 - Oct 23, 2026',
    pickupLocation: 'Downtown Station',
    totalAmount: 375,
    bookingStatus: 'Confirmed',
    paymentStatus: 'Paid',
  },
  {
    id: 'RN-1029',
    vehicleId: '4',
    vehicleName: 'Tesla Model Y Long Range',
    vehicleType: 'Electric SUV',
    thumbnail:
      'https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=400&q=80',
    rentalDates: 'Sep 15 - Sep 18, 2026',
    pickupLocation: 'SFO Terminal 2',
    totalAmount: 460,
    bookingStatus: 'Completed',
    paymentStatus: 'Paid',
  },
];

export const PAYMENTS_DATA = [
  {
    id: 'TXN-98421',
    bookingId: 'RN-1042',
    vehicleName: 'Porsche Taycan 4S',
    date: 'Oct 10, 2026',
    method: 'Visa •••• 4242',
    amount: 740,
    status: 'Paid' as PaymentStatus,
  },
  {
    id: 'TXN-98455',
    bookingId: 'RN-1048',
    vehicleName: 'BMW R 1250 GS Adventure',
    date: 'Oct 18, 2026',
    method: 'SSLCommerz',
    amount: 375,
    status: 'Paid' as PaymentStatus,
  },
  {
    id: 'TXN-97210',
    bookingId: 'RN-1029',
    vehicleName: 'Tesla Model Y Long Range',
    date: 'Sep 12, 2026',
    method: 'PayPal',
    amount: 460,
    status: 'Paid' as PaymentStatus,
  },
];