'use client';

import { create } from 'zustand';
import type { SelectedSeat } from '@/types/cinema';

interface BookingState {
  activeSessionId: string;
  selectedSeats: SelectedSeat[];
  selectedCinemaId: string;
  selectedDate: string;
  setActiveSession: (sessionId: string) => void;
  toggleSeat: (seat: SelectedSeat) => void;
  removeSeatsByIds: (seatIds: string[]) => void;
  clearSeats: () => void;
  setSelectedCinemaId: (cinemaId: string) => void;
  setSelectedDate: (date: string) => void;
}

export const useBookingStore = create<BookingState>((set) => ({
  activeSessionId: '',
  selectedSeats: [],
  selectedCinemaId: '',
  selectedDate: '',
  setActiveSession: (sessionId) =>
    set((state) => (
      state.activeSessionId === sessionId
        ? state
        : { activeSessionId: sessionId, selectedSeats: [] }
    )),
  toggleSeat: (seat) =>
    set((state) => {
      const exists = state.selectedSeats.some((s) => s.seatId === seat.seatId);
      const limitReached = !exists && state.selectedSeats.length >= 10;
      return limitReached
        ? state
        : {
            selectedSeats: exists
              ? state.selectedSeats.filter((s) => s.seatId !== seat.seatId)
              : [...state.selectedSeats, seat]
          };
    }),
  removeSeatsByIds: (seatIds) =>
    set((state) => ({
      selectedSeats: state.selectedSeats.filter((s) => !seatIds.includes(s.seatId))
    })),
  clearSeats: () => set({ selectedSeats: [] }),
  setSelectedCinemaId: (cinemaId) => set({ selectedCinemaId: cinemaId }),
  setSelectedDate: (date) => set({ selectedDate: date })
}));
