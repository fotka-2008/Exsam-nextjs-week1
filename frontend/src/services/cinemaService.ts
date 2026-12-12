import { apiFetch } from './api';
import type {
  AdminDashboardData,
  AdminUserRecord,
  Booking,
  Cinema,
  Hall,
  Movie,
  Session,
  SessionSeatsSnapshot
} from '@/types/cinema';

export interface MovieFilters {
  search?: string;
  genre?: string;
  category?: string;
  status?: string;
  format?: string;
  popular?: boolean;
  isNew?: boolean;
  sort?: string;
}

export interface SessionFilters {
  movieId?: string;
  cinemaId?: string;
  hallId?: string;
  date?: string;
  format?: string;
  timeFrom?: string;
  timeTo?: string;
}

function toQueryString(entries: Array<[string, string | boolean | undefined]>): string {
  const params = new URLSearchParams();
  entries.forEach(([key, val]) => {
    const hasVal = val !== undefined && val !== '' && val !== false;
    hasVal && params.set(key, String(val));
  });
  const str = params.toString();
  return str ? `?${str}` : '';
}

export function fetchMovies(filters: MovieFilters = {}, isClient = false): Promise<Movie[]> {
  const qs = toQueryString([
    ['search', filters.search],
    ['genre', filters.genre],
    ['category', filters.category],
    ['status', filters.status],
    ['format', filters.format],
    ['popular', filters.popular ? 'true' : undefined],
    ['isNew', filters.isNew ? 'true' : undefined],
    ['sort', filters.sort]
  ]);
  return apiFetch<Movie[]>(`/api/movies${qs}`, { isClient, cache: 'no-store' });
}

export function fetchMovieById(id: string, isClient = false): Promise<Movie> {
  return apiFetch<Movie>(`/api/movies/${encodeURIComponent(id)}`, { isClient, cache: 'no-store' });
}

export function fetchCinemas(isClient = false): Promise<Cinema[]> {
  return apiFetch<Cinema[]>('/api/cinemas', { isClient, cache: 'no-store' });
}

export function fetchCinemaById(id: string, isClient = false): Promise<Cinema> {
  return apiFetch<Cinema>(`/api/cinemas/${encodeURIComponent(id)}`, { isClient, cache: 'no-store' });
}

export function fetchHalls(cinemaId = '', isClient = false): Promise<Hall[]> {
  const qs = cinemaId ? `?cinemaId=${encodeURIComponent(cinemaId)}` : '';
  return apiFetch<Hall[]>(`/api/halls${qs}`, { isClient, cache: 'no-store' });
}

export function fetchSessions(filters: SessionFilters = {}, isClient = false): Promise<Session[]> {
  const qs = toQueryString([
    ['movieId', filters.movieId],
    ['cinemaId', filters.cinemaId],
    ['hallId', filters.hallId],
    ['date', filters.date],
    ['format', filters.format],
    ['timeFrom', filters.timeFrom],
    ['timeTo', filters.timeTo]
  ]);
  return apiFetch<Session[]>(`/api/sessions${qs}`, { isClient, cache: 'no-store' });
}

export function fetchSessionById(id: string, isClient = false): Promise<Session> {
  return apiFetch<Session>(`/api/sessions/${encodeURIComponent(id)}`, { isClient, cache: 'no-store' });
}

export function fetchSessionSeats(id: string, isClient = true): Promise<SessionSeatsSnapshot> {
  return apiFetch<SessionSeatsSnapshot>(`/api/sessions/${encodeURIComponent(id)}/seats`, {
    isClient,
    cache: 'no-store'
  });
}

export function fetchBookingById(id: string, token = ''): Promise<Booking> {
  return apiFetch<Booking>(`/api/bookings/${encodeURIComponent(id)}`, {
    token,
    cache: 'no-store'
  });
}

export function fetchMyBookings(token: string): Promise<Booking[]> {
  return apiFetch<Booking[]>('/api/bookings/my', {
    token,
    cache: 'no-store'
  });
}

export function fetchAdminBookings(token: string, search = '', status = ''): Promise<Booking[]> {
  const qs = toQueryString([
    ['search', search],
    ['status', status]
  ]);
  return apiFetch<Booking[]>(`/api/bookings${qs}`, {
    token,
    cache: 'no-store'
  });
}

export function fetchAdminUsers(token: string, search = ''): Promise<AdminUserRecord[]> {
  const qs = search ? `?search=${encodeURIComponent(search)}` : '';
  return apiFetch<AdminUserRecord[]>(`/api/users${qs}`, {
    token,
    cache: 'no-store'
  });
}

export function fetchAdminDashboard(token: string): Promise<AdminDashboardData> {
  return apiFetch<AdminDashboardData>('/api/admin/dashboard', {
    token,
    cache: 'no-store'
  });
}
