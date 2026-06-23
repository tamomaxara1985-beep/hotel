'use client';
import { useState } from 'react';

import { CreateBookingType } from '@/features/booking/validations/booking.validation';
import { http } from '@/shared/lib/http';

export const useCreateBooking = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createBooking = async (data: CreateBookingType) => {
    setLoading(true);
    setError(null);
    try {
      const res = await http.post<{ url: string }>('/booking', data);
      window.location.href = res.url;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Booking failed';
      setError(
        message === 'UNAVAILABLE'
          ? 'Those dates are not available. Please choose different dates.'
          : message === 'GUESTS_EXCEEDED'
            ? 'Too many guests for this stay.'
            : 'Could not start your booking. Please try again.'
      );
      setLoading(false);
    }
  };

  return { createBooking, loading, error };
};
