export type UserRole = 'user' | 'admin';
export type UserStatus = 'active' | 'blocked';
export type MovieStatus = 'now_showing' | 'coming_soon' | 'archived';
export type BookingStatus = 'confirmed' | 'pending' | 'cancelled' | 'completed';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  status: UserStatus;
  avatar: string;
  createdAt: string;
}

export interface AdminUserRecord extends User {
  bookingsCount: number;
  totalSpent: number;
  bookings: Array<{
    id: string;
    bookingCode: string;
    date: string;
    time: string;
    totalPrice: number;
    status: BookingStatus;
    seatsCount: number;
    movieTitle: string;
  }>;
}

export interface Cinema {
  id: string;
  name: string;
  city: string;
  address: string;
  phone: string;
  workingHours: string;
  description: string;
  amenities: string[];
  imageUrl: string;
  createdAt: string;
  halls?: Hall[];
  hallsCount?: number;
  sessionsCount?: number;
}

export interface Hall {
  id: string;
  cinemaId: string;
  name: string;
  format: string;
  rows: number;
  seatsPerRow: number;
  vipRows: number[];
  aisleAfterSeats: number[];
  createdAt: string;
  totalSeats?: number;
  cinema?: Cinema | null;
}

export interface Movie {
  id: string;
  title: string;
  originalTitle: string;
  slug: string;
  posterUrl: string;
  backdropUrl: string;
  description: string;
  genres: string[];
  category: string;
  durationMinutes: number;
  ageRating: string;
  rating: number;
  country: string;
  year: number;
  director: string;
  cast: string[];
  trailerUrl: string;
  releaseDate: string;
  status: MovieStatus;
  isPopular: boolean;
  isNew: boolean;
  formats: string[];
  language: string;
  createdAt: string;
  ticketsSold?: number;
  sessionsCount?: number;
  sessions?: Session[];
}

export interface Session {
  id: string;
  movieId: string;
  cinemaId: string;
  hallId: string;
  date: string;
  time: string;
  format: string;
  price: number;
  vipPrice: number;
  language: string;
  createdAt: string;
  movie?: Movie | null;
  cinema?: Cinema | null;
  hall?: Hall | null;
  occupiedSeats?: string[];
  availableSeatsCount?: number;
  totalSeats?: number;
}

export interface SelectedSeat {
  seatId: string;
  row: number;
  seat: number;
  type: 'standard' | 'vip';
  price: number;
}

export interface SessionSeatsSnapshot {
  sessionId: string;
  hall: Hall | null;
  price: number;
  vipPrice: number;
  occupiedSeats: string[];
  checkedAt: string;
}

export interface Booking {
  id: string;
  bookingCode: string;
  userId: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  sessionId: string;
  movieId: string;
  cinemaId: string;
  hallId: string;
  date: string;
  time: string;
  seats: SelectedSeat[];
  totalPrice: number;
  status: BookingStatus;
  createdAt: string;
  cancelledAt?: string;
  movie?: Movie | null;
  cinema?: Cinema | null;
  hall?: Hall | null;
  session?: Session | null;
}

export interface AdminDashboardData {
  counts: {
    movies: number;
    cinemas: number;
    halls: number;
    sessions: number;
    bookings: number;
    users: number;
  };
  totalRevenue: number;
  totalTickets: number;
  statusStats: {
    confirmed: number;
    pending: number;
    completed: number;
    cancelled: number;
  };
  dailyStats: Array<{
    date: string;
    bookings: number;
    revenue: number;
    tickets: number;
  }>;
  popularMovies: Array<{
    id: string;
    title: string;
    posterUrl: string;
    rating: number;
    status: MovieStatus;
    tickets: number;
    revenue: number;
    bookings: number;
  }>;
  recentBookings: Array<Booking & {
    movieTitle: string;
    cinemaName: string;
    hallName: string;
  }>;
}

export interface ActionResult<T = unknown> {
  ok: boolean;
  data?: T;
  error?: string;
  conflictingSeats?: string[];
}
