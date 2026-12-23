export type VehicleCategory = 'cars' | 'motorcycles';
export type Transmission = 'Automatic' | 'Manual';
export type FuelType = 'Petrol' | 'Hybrid' | 'Electric';
export type SeatingOption = 2 | 4 | 5 | 7;

export interface Vehicle {
  id: number;
  name: string;
  category: VehicleCategory;
  brand: string;
  modelType: string;
  pricePerDay: number;
  transmission: Transmission;
  fuelType: FuelType;
  seats: SeatingOption;
  rating: number;
  reviews: number;
  availableNow: boolean;
  location: string;
  image: string;
  description: string;
  engine: string;
  fuelEconomy: string;
  drive: string;
  doors: string;
  gallery: string[];
  features: string[];
  owner: {
    name: string;
    role: string;
    rating: string;
    trips: number;
    avatar: string;
  };
}

export const VEHICLES: Vehicle[] = [
  {
    id: 1,
    name: 'Toyota Corolla 2022',
    category: 'cars',
    brand: 'Toyota',
    modelType: 'Sedan',
    pricePerDay: 55,
    transmission: 'Automatic',
    fuelType: 'Hybrid',
    seats: 5,
    rating: 4.8,
    reviews: 124,
    availableNow: true,
    location: 'San Francisco, CA',
    image:
      'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1200&q=80',
    description:
      'Clean, reliable, and fuel-efficient Toyota Corolla in pristine condition. Perfect for city driving, airport pickups, or comfortable weekend road trips.',
    engine: '1.8L Hybrid 4-Cyl',
    fuelEconomy: '52 MPG',
    drive: 'FWD',
    doors: '4',
    gallery: [
      'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=800&q=80',
    ],
    features: ['Apple CarPlay', 'Backup Camera', 'Keyless Entry', 'Bluetooth', 'USB Ports', 'Cruise Control', 'Lane Assist'],
    owner: {
      name: 'Elena K.',
      role: 'Superhost',
      rating: '4.9',
      trips: 118,
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=160&q=80',
    },
  },
  {
    id: 2,
    name: 'Honda Civic 2023',
    category: 'cars',
    brand: 'Honda',
    modelType: 'Sedan',
    pricePerDay: 68,
    transmission: 'Automatic',
    fuelType: 'Petrol',
    seats: 5,
    rating: 4.9,
    reviews: 98,
    availableNow: true,
    location: 'San Francisco, CA',
    image:
      'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?auto=format&fit=crop&w=1200&q=80',
    description:
      'Sporty and sleek Honda Civic 2023 with responsive handling, spacious interior, and modern driver-assist technology.',
    engine: '1.5L Turbo 4-Cyl',
    fuelEconomy: '36 MPG',
    drive: 'FWD',
    doors: '4',
    gallery: [
      'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=800&q=80',
    ],
    features: ['Apple CarPlay', 'Sunroof', 'Backup Camera', 'Bluetooth', 'Heated Seats', 'Adaptive Cruise'],
    owner: {
      name: 'Marcus T.',
      role: 'Superhost',
      rating: '4.9',
      trips: 84,
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=160&q=80',
    },
  },
  {
    id: 3,
    name: 'Toyota Axio 2020',
    category: 'cars',
    brand: 'Toyota',
    modelType: 'Compact',
    pricePerDay: 45,
    transmission: 'Automatic',
    fuelType: 'Hybrid',
    seats: 5,
    rating: 4.7,
    reviews: 76,
    availableNow: true,
    location: 'San Francisco, CA',
    image:
      'https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=1200&q=80',
    description:
      'Budget-friendly and ultra-economical compact hybrid sedan. Ideal for daily commutes and city errands.',
    engine: '1.5L Hybrid',
    fuelEconomy: '50 MPG',
    drive: 'FWD',
    doors: '4',
    gallery: [
      'https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=800&q=80',
    ],
    features: ['Backup Camera', 'Bluetooth', 'USB Ports', 'Keyless Entry', 'Eco Mode'],
    owner: {
      name: 'David S.',
      role: 'Verified Host',
      rating: '4.8',
      trips: 52,
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&q=80',
    },
  },
  {
    id: 4,
    name: 'Honda Vezel 2021',
    category: 'cars',
    brand: 'Honda',
    modelType: 'Crossover SUV',
    pricePerDay: 65,
    transmission: 'Automatic',
    fuelType: 'Hybrid',
    seats: 5,
    rating: 4.8,
    reviews: 64,
    availableNow: true,
    location: 'San Francisco, CA',
    image:
      'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1200&q=80',
    description:
      'Spacious crossover SUV with generous cargo room, smooth hybrid powertrain, and comfortable seating for five.',
    engine: '1.5L e:HEV Hybrid',
    fuelEconomy: '44 MPG',
    drive: 'AWD',
    doors: '5',
    gallery: [
      'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=800&q=80',
    ],
    features: ['Apple CarPlay', 'Backup Camera', 'Panoramic Roof', 'Bluetooth', 'Lane Assist', 'Heated Seats'],
    owner: {
      name: 'Elena K.',
      role: 'Superhost',
      rating: '4.9',
      trips: 118,
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=160&q=80',
    },
  },
  {
    id: 5,
    name: 'Yamaha R7 2023',
    category: 'motorcycles',
    brand: 'Yamaha',
    modelType: 'Sport Bike',
    pricePerDay: 85,
    transmission: 'Manual',
    fuelType: 'Petrol',
    seats: 2,
    rating: 4.9,
    reviews: 53,
    availableNow: true,
    location: 'San Francisco, CA',
    image:
      'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1200&q=80',
    description:
      'Agile middleweight supersport motorcycle built for thrilling weekend canyon rides and smooth highway cruising.',
    engine: '689cc Twin',
    fuelEconomy: '58 MPG',
    drive: 'Chain',
    doors: 'N/A',
    gallery: [
      'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=800&q=80',
    ],
    features: ['ABS Brakes', 'LED Lighting', 'Digital Dash', 'Slipper Clutch', 'Helmet Included'],
    owner: {
      name: 'Marcus T.',
      role: 'Superhost',
      rating: '5.0',
      trips: 91,
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=160&q=80',
    },
  },
  {
    id: 6,
    name: 'Ducati Monster 937',
    category: 'motorcycles',
    brand: 'Ducati',
    modelType: 'Naked Sport',
    pricePerDay: 110,
    transmission: 'Manual',
    fuelType: 'Petrol',
    seats: 2,
    rating: 4.9,
    reviews: 41,
    availableNow: false,
    location: 'San Francisco, CA',
    image:
      'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=1200&q=80',
    description:
      'Lightweight Italian naked sportbike delivering exhilarating torque, sharp handling, and unmistakable style.',
    engine: '937cc Testastretta',
    fuelEconomy: '45 MPG',
    drive: 'Chain',
    doors: 'N/A',
    gallery: [
      'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=800&q=80',
    ],
    features: ['Cornering ABS', 'Traction Control', 'Quick Shifter', 'Riding Modes', 'Helmet Included'],
    owner: {
      name: 'David S.',
      role: 'Superhost',
      rating: '4.9',
      trips: 67,
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&q=80',
    },
  },
];

export function getVehicleById(id: string | number): Vehicle | undefined {
  return VEHICLES.find((v) => v.id === Number(id));
}